from datetime import datetime, timezone
from decimal import Decimal

from fastapi import HTTPException, status
from sqlalchemy import and_
from sqlalchemy.orm import Session

from app.models.bank import Bank
from app.models.card import Card
from app.models.transaction import Transaction
from app.models.user import User
from app.schemas.transaction import TransactionCreate


def create_transaction(db: Session, user: User, data: TransactionCreate) -> Transaction:
    bank = db.query(Bank).filter(Bank.id == data.bank_id, Bank.user_id == user.id).first()
    if not bank:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Conta não encontrada",
        )
    amount = data.amount
    card = None
    is_card_expense = data.type == "expense" and data.card_id is not None

    add_to_invoice = data.add_to_invoice if is_card_expense else True
    if is_card_expense:
        card = db.query(Card).filter(Card.id == data.card_id, Card.user_id == user.id).first()
        if not card:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Cartão não encontrado",
            )
        if add_to_invoice:
            new_invoice = (card.invoice_amount or Decimal("0")) + amount
            limit = card.limit or Decimal("0")
            if new_invoice > limit:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="Limite do cartão insuficiente. Fatura atual + valor excedem o limite do cartão.",
                )
            card.invoice_amount = new_invoice
    else:
        if data.type == "expense":
            current = bank.balance or Decimal("0")
            if current < amount:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="Saldo insuficiente nesta conta",
                )
            bank.balance = current - amount
        else:
            bank.balance = (bank.balance or Decimal("0")) + amount

    transaction = Transaction(
        user_id=user.id,
        bank_id=bank.id,
        card_id=data.card_id,
        add_to_invoice=add_to_invoice if is_card_expense else True,
        type=data.type,
        category=data.category,
        amount=amount,
        title=data.title,
        description=data.description,
    )
    db.add(transaction)
    db.commit()
    db.refresh(transaction)
    db.refresh(bank)
    if card is not None:
        db.refresh(card)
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


def _month_bounds(year: int, month: int) -> tuple[datetime, datetime]:
    start = datetime(year, month, 1, tzinfo=timezone.utc)
    if month == 12:
        end = datetime(year + 1, 1, 1, tzinfo=timezone.utc)
    else:
        end = datetime(year, month + 1, 1, tzinfo=timezone.utc)
    return start, end


def get_month_summary(
    db: Session, user_id: int, year: int, month: int
) -> tuple[Decimal, Decimal, int]:
    """Retorna (total_income, total_expense, count) do mês."""
    start, end = _month_bounds(year, month)
    q = db.query(Transaction).filter(
        and_(
            Transaction.user_id == user_id,
            Transaction.created_at >= start,
            Transaction.created_at < end,
        )
    )
    transactions = q.all()
    total_income = sum(t.amount for t in transactions if t.type == "income")
    total_expense = sum(t.amount for t in transactions if t.type == "expense")
    return (total_income, total_expense, len(transactions))


def delete_transaction(db: Session, user_id: int, transaction_id: int) -> None:
    """Remove a transação e reverte o saldo na conta e a fatura do cartão (se houver)."""
    transaction = db.query(Transaction).filter(
        Transaction.id == transaction_id,
        Transaction.user_id == user_id,
    ).first()
    if not transaction:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Transação não encontrada",
        )
    if transaction.type == "expense" and transaction.card_id and getattr(transaction, "add_to_invoice", True):
        card = db.query(Card).filter(
            Card.id == transaction.card_id,
            Card.user_id == user_id,
        ).first()
        if card:
            card.invoice_amount = max(Decimal("0"), (card.invoice_amount or Decimal("0")) - transaction.amount)
    # Reverter saldo da conta só se a saída não era no cartão (gasto no cartão não debitou a conta).
    expense_on_card = transaction.type == "expense" and transaction.card_id
    if transaction.bank_id and not expense_on_card:
        bank = db.query(Bank).filter(
            Bank.id == transaction.bank_id,
            Bank.user_id == user_id,
        ).first()
        if bank:
            current = bank.balance or Decimal("0")
            if transaction.type == "income":
                bank.balance = current - transaction.amount
            else:
                bank.balance = current + transaction.amount
            db.refresh(bank)
    elif transaction.bank_id is None and not expense_on_card:
        # Legado: transação sem bank_id (reverter no user.balance)
        user = db.query(User).filter(User.id == user_id).first()
        if user:
            current = user.balance or Decimal("0")
            if transaction.type == "income":
                user.balance = current - transaction.amount
            else:
                user.balance = current + transaction.amount
            db.refresh(user)
    db.delete(transaction)
    db.commit()
