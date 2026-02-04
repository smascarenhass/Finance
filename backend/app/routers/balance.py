from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.auth import get_current_user
from app.database import get_db
from app.models.user import User
from app.schemas.balance import BalanceResponse
from app.services.bank_service import get_total_balance

router = APIRouter(prefix="/balance", tags=["balance"])


@router.get("", response_model=BalanceResponse)
def balance(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    """Saldo total = soma dos saldos de todas as contas (bancos) do usuário."""
    return BalanceResponse(balance=get_total_balance(db, user.id))
