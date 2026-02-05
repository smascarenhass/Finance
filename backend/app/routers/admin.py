"""Endpoints admin: listar/deletar usuários e enviar notificações por conta (id ou email)."""
from fastapi import APIRouter, Depends, HTTPException, Query, status
from pydantic import BaseModel
from sqlalchemy.orm import Session

from app.auth import get_current_admin_user
from app.database import get_db
from app.models.bank import Bank
from app.models.card import Card
from app.models.fixed_expense import FixedExpense
from app.models.transaction import Transaction
from app.models.user import User
from app.schemas.notification import NotificationResponse, NotificationSend
from app.services.notification_service import send_to_user

router = APIRouter(prefix="/admin", tags=["admin"])


class UserListItem(BaseModel):
    id: int
    name: str
    email: str

    class Config:
        from_attributes = True


class UserListResponse(BaseModel):
    total: int
    users: list[UserListItem]


@router.get("/users", response_model=UserListResponse)
def list_users(
    db: Session = Depends(get_db),
    limit: int = Query(100, ge=1, le=500),
    offset: int = Query(0, ge=0),
    _user: User = Depends(get_current_admin_user),
):
    """Lista usuários do app (apenas admin). Retorna total e lista (para paginação)."""
    total = db.query(User).count()
    users = db.query(User).order_by(User.id).offset(offset).limit(limit).all()
    return UserListResponse(total=total, users=users)


@router.delete("/users/{user_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_user(
    user_id: int,
    db: Session = Depends(get_db),
    _user: User = Depends(get_current_admin_user),
):
    """Remove um usuário e todos os dados dele (apenas admin)."""
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Usuário não encontrado")

    db.query(Transaction).filter(Transaction.user_id == user_id).delete()
    db.query(FixedExpense).filter(FixedExpense.user_id == user_id).delete()
    db.query(Card).filter(Card.user_id == user_id).delete()
    db.query(Bank).filter(Bank.user_id == user_id).delete()
    db.delete(user)
    db.commit()


@router.post("/notifications", response_model=NotificationResponse)
def send_notification(
    data: NotificationSend,
    db: Session = Depends(get_db),
    _user: User = Depends(get_current_admin_user),
):
    """Envia uma notificação para um usuário por id ou email (conta). Apenas admin."""
    return send_to_user(db, data)
