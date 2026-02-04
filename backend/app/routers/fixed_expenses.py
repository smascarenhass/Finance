from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.auth import get_current_user
from app.database import get_db
from app.models.user import User
from app.schemas.fixed_expense import FixedExpenseCreate, FixedExpenseResponse, FixedExpenseUpdate
from app.services.fixed_expense_service import (
    create_fixed_expense,
    delete_fixed_expense,
    list_fixed_expenses,
    update_fixed_expense,
)

router = APIRouter(prefix="/fixed-expenses", tags=["fixed-expenses"])


@router.get("", response_model=list[FixedExpenseResponse])
def list_user_fixed_expenses(
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return list_fixed_expenses(db, user.id)


@router.post("", response_model=FixedExpenseResponse)
def create_user_fixed_expense(
    data: FixedExpenseCreate,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return create_fixed_expense(db, user.id, data)


@router.patch("/{expense_id}", response_model=FixedExpenseResponse)
def update_user_fixed_expense(
    expense_id: int,
    data: FixedExpenseUpdate,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return update_fixed_expense(db, expense_id, user.id, data)


@router.delete("/{expense_id}", status_code=204)
def delete_user_fixed_expense(
    expense_id: int,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    delete_fixed_expense(db, expense_id, user.id)
