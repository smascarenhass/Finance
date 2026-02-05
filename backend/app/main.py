import logging
from contextlib import asynccontextmanager
from starlette.middleware.base import BaseHTTPMiddleware

from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse
from sqlalchemy import text

from app.database import Base, engine
from app.routers import admin, auth, balance, banks, cards, fixed_expenses, notifications, plannings, transactions

logger = logging.getLogger("finance")


# CORS: aceitar tudo (qualquer origem, métodos e headers).
CORS_HEADERS = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "*",
    "Access-Control-Allow-Headers": "*",
    "Access-Control-Expose-Headers": "*",
    "Access-Control-Max-Age": "86400",
}


class CorsAllowAllMiddleware(BaseHTTPMiddleware):
    """Libera CORS para qualquer origem. Responde OPTIONS (preflight) na hora."""

    async def dispatch(self, request: Request, call_next):
        if request.method == "OPTIONS":
            return JSONResponse(content={}, status_code=200, headers=CORS_HEADERS)
        response = await call_next(request)
        for key, value in CORS_HEADERS.items():
            response.headers[key] = value
        return response


def _ensure_balance_column():
    """Adiciona a coluna balance na tabela users se não existir (migração em banco já existente)."""
    with engine.connect() as conn:
        r = conn.execute(text(
            "SELECT 1 FROM information_schema.columns "
            "WHERE table_name = 'users' AND column_name = 'balance'"
        ))
        if r.fetchone() is None:
            conn.execute(text(
                "ALTER TABLE users ADD COLUMN balance NUMERIC(14,2) NOT NULL DEFAULT 0"
            ))
            conn.commit()
            logger.info("Coluna users.balance criada.")


def _ensure_salary_columns():
    """Adiciona colunas salary_amount e salary_day na tabela users se não existirem."""
    with engine.connect() as conn:
        for col, defn in [
            ("salary_amount", "ALTER TABLE users ADD COLUMN salary_amount NUMERIC(14,2) NULL"),
            ("salary_day", "ALTER TABLE users ADD COLUMN salary_day INTEGER NULL"),
        ]:
            r = conn.execute(text(
                "SELECT 1 FROM information_schema.columns "
                f"WHERE table_name = 'users' AND column_name = '{col}'"
            ))
            if r.fetchone() is None:
                conn.execute(text(defn))
                conn.commit()
                logger.info("Coluna users.%s criada.", col)


def _ensure_banks_and_transaction_bank_id():
    """Adiciona bank_id em transactions; migra usuários existentes para uma conta 'Conta principal'."""
    with engine.connect() as conn:
        r = conn.execute(text(
            "SELECT 1 FROM information_schema.columns "
            "WHERE table_name = 'transactions' AND column_name = 'bank_id'"
        ))
        if r.fetchone() is None:
            conn.execute(text(
                "ALTER TABLE transactions ADD COLUMN bank_id INTEGER NULL REFERENCES banks(id)"
            ))
            conn.commit()
            logger.info("Coluna transactions.bank_id criada.")
        # Usuários que ainda não têm nenhuma conta: criar "Conta principal" com saldo atual
        res = conn.execute(text(
            "SELECT u.id, COALESCE(u.balance, 0) FROM users u "
            "WHERE NOT EXISTS (SELECT 1 FROM banks b WHERE b.user_id = u.id)"
        ))
        for row in res.fetchall():
            user_id, user_balance = row[0], row[1]
            conn.execute(text(
                "INSERT INTO banks (user_id, name, balance) VALUES (:uid, 'Conta principal', :bal)"
            ), {"uid": user_id, "bal": user_balance})
            conn.commit()
            r2 = conn.execute(text(
                "SELECT id FROM banks WHERE user_id = :uid ORDER BY id DESC LIMIT 1"
            ), {"uid": user_id})
            bank_row = r2.fetchone()
            if bank_row:
                conn.execute(text(
                    "UPDATE transactions SET bank_id = :bid WHERE user_id = :uid AND bank_id IS NULL"
                ), {"bid": bank_row[0], "uid": user_id})
                conn.commit()
            logger.info("Migração: user %s -> Conta principal criada.", user_id)


def _ensure_cards_invoice_amount():
    """Adiciona a coluna invoice_amount na tabela cards se não existir."""
    with engine.connect() as conn:
        r = conn.execute(text(
            "SELECT 1 FROM information_schema.columns "
            "WHERE table_name = 'cards' AND column_name = 'invoice_amount'"
        ))
        if r.fetchone() is None:
            conn.execute(text(
                "ALTER TABLE cards ADD COLUMN invoice_amount NUMERIC(14,2) NOT NULL DEFAULT 0"
            ))
            conn.commit()
            logger.info("Coluna cards.invoice_amount criada.")


def _ensure_transaction_card_id():
    """Adiciona a coluna card_id na tabela transactions se não existir."""
    with engine.connect() as conn:
        r = conn.execute(text(
            "SELECT 1 FROM information_schema.columns "
            "WHERE table_name = 'transactions' AND column_name = 'card_id'"
        ))
        if r.fetchone() is None:
            conn.execute(text(
                "ALTER TABLE transactions ADD COLUMN card_id INTEGER NULL REFERENCES cards(id)"
            ))
            conn.commit()
            logger.info("Coluna transactions.card_id criada.")


def _ensure_transaction_add_to_invoice():
    """Adiciona a coluna add_to_invoice na tabela transactions se não existir."""
    with engine.connect() as conn:
        r = conn.execute(text(
            "SELECT 1 FROM information_schema.columns "
            "WHERE table_name = 'transactions' AND column_name = 'add_to_invoice'"
        ))
        if r.fetchone() is None:
            conn.execute(text(
                "ALTER TABLE transactions ADD COLUMN add_to_invoice BOOLEAN NOT NULL DEFAULT true"
            ))
            conn.commit()
            logger.info("Coluna transactions.add_to_invoice criada.")


def _ensure_transaction_title():
    """Adiciona a coluna title na tabela transactions se não existir."""
    with engine.connect() as conn:
        r = conn.execute(text(
            "SELECT 1 FROM information_schema.columns "
            "WHERE table_name = 'transactions' AND column_name = 'title'"
        ))
        if r.fetchone() is None:
            conn.execute(text(
                "ALTER TABLE transactions ADD COLUMN title VARCHAR(200) NULL"
            ))
            conn.commit()
            logger.info("Coluna transactions.title criada.")


def _ensure_planning_notify():
    """Adiciona notify_when_has_amount em plannings se não existir."""
    with engine.connect() as conn:
        r = conn.execute(text(
            "SELECT 1 FROM information_schema.columns "
            "WHERE table_name = 'plannings' AND column_name = 'notify_when_has_amount'"
        ))
        if r.fetchone() is None:
            conn.execute(text(
                "ALTER TABLE plannings ADD COLUMN notify_when_has_amount BOOLEAN NOT NULL DEFAULT false"
            ))
            conn.commit()
            logger.info("Coluna plannings.notify_when_has_amount criada.")


def _ensure_notification_type_payload():
    """Adiciona notification_type e payload em notifications se não existirem."""
    with engine.connect() as conn:
        for col, defn in [
            ("notification_type", "ALTER TABLE notifications ADD COLUMN notification_type VARCHAR(50) NULL"),
            ("payload", "ALTER TABLE notifications ADD COLUMN payload TEXT NULL"),
        ]:
            r = conn.execute(text(
                "SELECT 1 FROM information_schema.columns "
                f"WHERE table_name = 'notifications' AND column_name = '{col}'"
            ))
            if r.fetchone() is None:
                conn.execute(text(defn))
                conn.commit()
                logger.info("Coluna notifications.%s criada.", col)


@asynccontextmanager
async def lifespan(app: FastAPI):
    import app.models  # noqa: F401 - registra modelos
    Base.metadata.create_all(bind=engine)
    _ensure_balance_column()
    _ensure_salary_columns()
    _ensure_banks_and_transaction_bank_id()
    _ensure_cards_invoice_amount()
    _ensure_transaction_card_id()
    _ensure_transaction_add_to_invoice()
    _ensure_transaction_title()
    _ensure_planning_notify()
    _ensure_notification_type_payload()
    yield


app = FastAPI(title="Finance API", lifespan=lifespan)

# CORS liberado geral (qualquer origem).
app.add_middleware(CorsAllowAllMiddleware)


def _cors_headers(request: Request) -> dict:
    """Headers CORS em respostas de erro (ex.: 500)."""
    return CORS_HEADERS


@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    logger.exception("Erro não tratado: %s", exc)
    return JSONResponse(
        status_code=500,
        content={"detail": "Erro interno do servidor"},
        headers=_cors_headers(request),
    )

app.include_router(admin.router)
app.include_router(auth.router)
app.include_router(balance.router)
app.include_router(banks.router)
app.include_router(cards.router)
app.include_router(fixed_expenses.router)
app.include_router(notifications.router)
app.include_router(plannings.router)
app.include_router(transactions.router)


@app.get("/")
def root():
    return {"message": "Finance API"}


@app.get("/health")
def health():
    return {"status": "ok"}


@app.get("/db")
def check_db():
    try:
        with engine.connect() as conn:
            conn.execute(text("SELECT 1"))
        return {"database": "ok"}
    except Exception as e:
        return {"database": "error", "detail": str(e)}
