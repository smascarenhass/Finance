from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.models.notification import Notification
from app.models.user import User
from app.schemas.notification import NotificationSend


def list_by_user(db: Session, user_id: int, unread_only: bool = False) -> list[Notification]:
    q = db.query(Notification).filter(Notification.user_id == user_id).order_by(Notification.created_at.desc())
    if unread_only:
        q = q.filter(Notification.read.is_(False))
    return q.all()


def get_by_id(db: Session, notification_id: int, user_id: int) -> Notification | None:
    return db.query(Notification).filter(
        Notification.id == notification_id,
        Notification.user_id == user_id,
    ).first()


def mark_read(db: Session, notification_id: int, user_id: int, read: bool = True) -> Notification:
    notification = get_by_id(db, notification_id, user_id)
    if not notification:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Notificação não encontrada")
    notification.read = read
    db.commit()
    db.refresh(notification)
    return notification


def send_to_user(db: Session, data: NotificationSend) -> Notification:
    """Cria notificação para um usuário identificado por user_id ou email (conta). user_id tem prioridade."""
    if data.user_id is None and not (data.email and data.email.strip()):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Informe user_id ou email (conta) do destinatário.",
        )
    user: User | None = None
    if data.user_id is not None:
        user = db.query(User).filter(User.id == data.user_id).first()
    if user is None and data.email:
        user = db.query(User).filter(User.email == data.email.strip()).first()
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Usuário não encontrado. Informe user_id ou email (conta) válido.",
        )
    notification = Notification(
        user_id=user.id,
        title=data.title.strip(),
        message=data.message.strip() if data.message else None,
    )
    db.add(notification)
    db.commit()
    db.refresh(notification)
    return notification
