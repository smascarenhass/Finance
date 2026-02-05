from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.models.bank import Bank
from app.models.card import Card
from app.models.fixed_expense import FixedExpense
from app.models.transaction import Transaction
from app.models.user import User
from app.schemas.admin import AdminUserUpdate


def list_users(db: Session, limit: int = 50, offset: int = 0) -> list[User]:
    """Lista usuários com paginação."""
    return db.query(User).order_by(User.id).offset(offset).limit(limit).all()


def count_users(db: Session, pending_only: bool = False) -> int:
    """Total de usuários (para paginação). pending_only=True: só inativos."""
    q = db.query(User)
    if pending_only:
        q = q.filter(User.is_active.is_(False))
    return q.count()


def get_user_by_id(db: Session, user_id: int) -> User | None:
    """Retorna usuário por id ou None."""
    return db.query(User).filter(User.id == user_id).first()


def update_user_by_admin(db: Session, user_id: int, data: AdminUserUpdate) -> User:
    """Atualiza nome/email de um usuário (admin)."""
    user = get_user_by_id(db, user_id)
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Usuário não encontrado")
    if data.name is not None:
        user.name = data.name.strip()
    if data.email is not None:
        if data.email != user.email and db.query(User).filter(User.email == data.email).first():
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Email já cadastrado",
            )
        user.email = data.email
    db.commit()
    db.refresh(user)
    return user


def delete_user_by_admin(db: Session, user_id: int) -> None:
    """Remove usuário e todos os dados relacionados (admin). Ordem: transactions, fixed_expenses, cards, banks, user."""
    user = get_user_by_id(db, user_id)
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Usuário não encontrado")

    db.query(Transaction).filter(Transaction.user_id == user_id).delete()
    db.query(FixedExpense).filter(FixedExpense.user_id == user_id).delete()
    db.query(Card).filter(Card.user_id == user_id).delete()
    db.query(Bank).filter(Bank.user_id == user_id).delete()
    db.delete(user)
    db.commit()
