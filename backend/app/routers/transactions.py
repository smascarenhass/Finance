from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.auth import get_current_user
from app.database import get_db
from app.models.transaction import CATEGORIES_EXPENSE, CATEGORIES_INCOME, CATEGORY_LABELS
from app.models.user import User
from app.schemas.transaction import CategoryOption, TransactionCreate, TransactionResponse
from app.services.transaction_service import create_transaction, list_transactions

router = APIRouter(prefix="/transactions", tags=["transactions"])


@router.get("/categories", response_model=dict)
def get_categories():
    """Retorna categorias agrupadas por tipo (entrada/saída)."""
    return {
        "income": [CategoryOption(value=c, label=CATEGORY_LABELS[c]) for c in CATEGORIES_INCOME],
        "expense": [CategoryOption(value=c, label=CATEGORY_LABELS[c]) for c in CATEGORIES_EXPENSE],
    }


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
