from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.auth import get_current_user
from app.database import get_db
from app.models.user import User
from app.schemas.balance import BalanceResponse, BalanceUpdate
from app.services.balance_service import add_balance, get_balance, subtract_balance

router = APIRouter(prefix="/balance", tags=["balance"])


@router.get("", response_model=BalanceResponse)
def balance(user: User = Depends(get_current_user)):
    return BalanceResponse(balance=get_balance(user))


@router.post("/add", response_model=BalanceResponse)
def add_money(data: BalanceUpdate, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    new_balance = add_balance(db, user, data.amount)
    return BalanceResponse(balance=new_balance)


@router.post("/remove", response_model=BalanceResponse)
def remove_money(data: BalanceUpdate, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    new_balance = subtract_balance(db, user, data.amount)
    return BalanceResponse(balance=new_balance)
