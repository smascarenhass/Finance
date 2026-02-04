from decimal import Decimal

from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.models.bank import Bank
from app.models.user import User
from app.schemas.bank import BankCreate, BankUpdate


def list_banks(db: Session, user_id: int) -> list[Bank]:
    return db.query(Bank).filter(Bank.user_id == user_id).order_by(Bank.id).all()


def get_bank_by_id(db: Session, bank_id: int, user_id: int) -> Bank | None:
    return db.query(Bank).filter(Bank.id == bank_id, Bank.user_id == user_id).first()


def create_bank(db: Session, user_id: int, data: BankCreate) -> Bank:
    bank = Bank(
        user_id=user_id,
        name=data.name,
        balance=data.initial_balance,
    )
    db.add(bank)
    db.commit()
    db.refresh(bank)
    return bank


def update_bank(db: Session, bank_id: int, user_id: int, data: BankUpdate) -> Bank:
    bank = get_bank_by_id(db, bank_id, user_id)
    if not bank:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Conta não encontrada")
    if data.name is not None:
        bank.name = data.name
    if data.balance is not None:
        bank.balance = data.balance
    db.commit()
    db.refresh(bank)
    return bank


def delete_bank(db: Session, bank_id: int, user_id: int) -> None:
    bank = get_bank_by_id(db, bank_id, user_id)
    if not bank:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Conta não encontrada")
    if bank.balance != Decimal("0") and bank.balance is not None:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Só é possível excluir conta com saldo zero. Ajuste o saldo ou mova as transações.",
        )
    db.delete(bank)
    db.commit()


def get_total_balance(db: Session, user_id: int) -> Decimal:
    """Saldo total = soma dos saldos de todas as contas do usuário."""
    banks = list_banks(db, user_id)
    return sum(b.balance or Decimal("0") for b in banks)
