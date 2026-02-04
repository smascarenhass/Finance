from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.auth import get_current_user
from app.database import get_db
from app.models.transaction import CATEGORIES_EXPENSE, CATEGORIES_INCOME, CATEGORY_LABELS
from app.models.user import User
from app.schemas.transaction import (
    CategoryOption,
    MonthSummaryResponse,
    TransactionCreate,
    TransactionResponse,
)
from app.services.transaction_service import (
    create_transaction,
    delete_transaction,
    get_month_summary,
    list_transactions,
)

router = APIRouter(prefix="/transactions", tags=["transactions"])


@router.get("/categories", response_model=dict)
def get_categories():
    """Retorna categorias agrupadas por tipo (entrada/saída)."""
    return {
        "income": [CategoryOption(value=c, label=CATEGORY_LABELS[c]) for c in CATEGORIES_INCOME],
        "expense": [CategoryOption(value=c, label=CATEGORY_LABELS[c]) for c in CATEGORIES_EXPENSE],
    }


@router.get("/summary", response_model=MonthSummaryResponse)
def get_summary(
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
    year: int = Query(..., ge=2000, le=2100),
    month: int = Query(..., ge=1, le=12),
):
    """Resumo do mês: entradas, saídas e saldo do mês."""
    total_income, total_expense, count = get_month_summary(db, user.id, year, month)
    return MonthSummaryResponse(
        year=year,
        month=month,
        total_income=total_income,
        total_expense=total_expense,
        balance_month=total_income - total_expense,
        transactions_count=count,
    )


@router.get("", response_model=list[TransactionResponse])
def list_user_transactions(
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
    limit: int = Query(100, le=200, ge=1),
    offset: int = Query(0, ge=0),
):
    return list_transactions(db, user.id, limit=limit, offset=offset)


@router.post("", response_model=TransactionResponse)
def create_user_transaction(
    data: TransactionCreate,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return create_transaction(db, user, data)


@router.delete("/{transaction_id}", status_code=204)
def delete_user_transaction(
    transaction_id: int,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    delete_transaction(db, user.id, transaction_id)
