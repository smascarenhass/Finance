from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.models.fixed_expense import FixedExpense
from app.schemas.fixed_expense import FixedExpenseCreate, FixedExpenseUpdate


def list_fixed_expenses(db: Session, user_id: int) -> list[FixedExpense]:
    return db.query(FixedExpense).filter(FixedExpense.user_id == user_id).order_by(FixedExpense.name).all()


def get_fixed_expense_by_id(db: Session, expense_id: int, user_id: int) -> FixedExpense | None:
    return db.query(FixedExpense).filter(FixedExpense.id == expense_id, FixedExpense.user_id == user_id).first()


def create_fixed_expense(db: Session, user_id: int, data: FixedExpenseCreate) -> FixedExpense:
    expense = FixedExpense(
        user_id=user_id,
        name=data.name.strip(),
        amount=data.amount,
    )
    db.add(expense)
    db.commit()
    db.refresh(expense)
    return expense


def update_fixed_expense(db: Session, expense_id: int, user_id: int, data: FixedExpenseUpdate) -> FixedExpense:
    expense = get_fixed_expense_by_id(db, expense_id, user_id)
    if not expense:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Conta fixa não encontrada")
    if data.name is not None:
        expense.name = data.name.strip()
    if data.amount is not None:
        expense.amount = data.amount
    db.commit()
    db.refresh(expense)
    return expense


def delete_fixed_expense(db: Session, expense_id: int, user_id: int) -> None:
    expense = get_fixed_expense_by_id(db, expense_id, user_id)
    if not expense:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Conta fixa não encontrada")
    db.delete(expense)
    db.commit()
