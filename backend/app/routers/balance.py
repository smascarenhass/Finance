from fastapi import APIRouter, Depends

from app.auth import get_current_user
from app.models.user import User
from app.schemas.balance import BalanceResponse
from app.services.balance_service import get_balance

router = APIRouter(prefix="/balance", tags=["balance"])


@router.get("", response_model=BalanceResponse)
def balance(user: User = Depends(get_current_user)):
    return BalanceResponse(balance=get_balance(user))
