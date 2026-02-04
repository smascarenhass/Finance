import logging
from contextlib import asynccontextmanager
from starlette.middleware.base import BaseHTTPMiddleware

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from sqlalchemy import text

from app.config import settings
from app.database import Base, engine
from app.routers import auth, balance, transactions

logger = logging.getLogger("finance")


class CorsReflectOriginMiddleware(BaseHTTPMiddleware):
    """Garante CORS em todas as respostas (incl. 500) refletindo o Origin do request."""

    async def dispatch(self, request: Request, call_next):
        response = await call_next(request)
        origin = request.headers.get("origin")
        if origin:
            response.headers["Access-Control-Allow-Origin"] = origin
            response.headers["Access-Control-Allow-Credentials"] = "true"
            response.headers["Access-Control-Allow-Methods"] = "GET, POST, PUT, DELETE, OPTIONS"
            response.headers["Access-Control-Allow-Headers"] = "Content-Type, Authorization"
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


@asynccontextmanager
async def lifespan(app: FastAPI):
    import app.models  # noqa: F401 - registra modelos
    Base.metadata.create_all(bind=engine)
    _ensure_balance_column()
    _ensure_salary_columns()
    yield


app = FastAPI(title="Finance API", lifespan=lifespan)

# CORS: lista de origens ou "*". Middleware abaixo reflete Origin em toda resposta.
origins = settings.cors_origins_list
app.add_middleware(CorsReflectOriginMiddleware)
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=(origins != ["*"]),
    allow_methods=["*"],
    allow_headers=["*"],
    expose_headers=["*"],
)


def _cors_headers(request: Request) -> dict:
    """Headers CORS para incluir em respostas (incl. 500) e evitar erro no browser."""
    origin = request.headers.get("origin")
    if not origin:
        return {}
    return {
        "Access-Control-Allow-Origin": origin,
        "Access-Control-Allow-Credentials": "true",
        "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type, Authorization",
    }


@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    logger.exception("Erro não tratado: %s", exc)
    return JSONResponse(
        status_code=500,
        content={"detail": "Erro interno do servidor"},
        headers=_cors_headers(request),
    )

app.include_router(auth.router)
app.include_router(balance.router)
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
