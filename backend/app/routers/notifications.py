from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.auth import get_current_user
from app.database import get_db
from app.models.user import User
from app.schemas.notification import NotificationMarkRead, NotificationResponse
from app.services.notification_service import (
    apply_planning_from_notification,
    delete_notification as svc_delete_notification,
    list_by_user,
    mark_read as svc_mark_read,
)

router = APIRouter(prefix="/notifications", tags=["notifications"])


@router.get("", response_model=list[NotificationResponse])
def list_my_notifications(
    unread_only: bool = Query(False, description="Apenas não lidas"),
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return list_by_user(db, user.id, unread_only=unread_only)


@router.patch("/{notification_id}/read", response_model=NotificationResponse)
def mark_notification_read(
    notification_id: int,
    data: NotificationMarkRead | None = None,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return svc_mark_read(db, notification_id, user.id, read=(data.read if data else True))


@router.post("/{notification_id}/apply-planning", response_model=NotificationResponse)
def apply_planning_notification(
    notification_id: int,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Aplica os depósitos sugeridos ao planejamento e marca a notificação como lida."""
    return apply_planning_from_notification(db, notification_id, user.id)


@router.delete("/{notification_id}", status_code=204)
def delete_notification(
    notification_id: int,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Apaga a notificação."""
    svc_delete_notification(db, notification_id, user.id)
