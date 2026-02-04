from decimal import Decimal

from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.models.user import User


def add_balance(db: Session, user: User, amount: Decimal) -> Decimal:
    user.balance = (user.balance or Decimal("0")) + amount
    db.commit()
    db.refresh(user)
    return user.balance


def subtract_balance(db: Session, user: User, amount: Decimal) -> Decimal:
    current = user.balance or Decimal("0")
    if current < amount:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Saldo insuficiente",
        )
    user.balance = current - amount
    db.commit()
    db.refresh(user)
    return user.balance


def get_balance(user: User) -> Decimal:
    return user.balance or Decimal("0")
