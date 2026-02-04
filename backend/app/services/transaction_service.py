from decimal import Decimal

from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.models.transaction import Transaction
from app.models.user import User
from app.schemas.transaction import TransactionCreate


def create_transaction(db: Session, user: User, data: TransactionCreate) -> Transaction:
    amount = data.amount
    if data.type == "expense":
        current = user.balance or Decimal("0")
        if current < amount:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Saldo insuficiente",
            )
        user.balance = current - amount
    else:
        user.balance = (user.balance or Decimal("0")) + amount

    transaction = Transaction(
        user_id=user.id,
        type=data.type,
        category=data.category,
        amount=amount,
        description=data.description,
    )
    db.add(transaction)
    db.commit()
    db.refresh(transaction)
    db.refresh(user)
    return transaction


def list_transactions(db: Session, user_id: int, limit: int = 100, offset: int = 0) -> list[Transaction]:
    return (
        db.query(Transaction)
        .filter(Transaction.user_id == user_id)
        .order_by(Transaction.created_at.desc())
        .limit(limit)
        .offset(offset)
        .all()
    )
