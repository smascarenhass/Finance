import json
from datetime import datetime, timedelta, timezone
from decimal import Decimal

from fastapi import HTTPException, status
from sqlalchemy import func
from sqlalchemy.orm import Session

from app.models.bank import Bank
from app.models.notification import Notification
from app.models.planning import Planning
from app.models.planning_deposit import PlanningDeposit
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


def delete_notification(db: Session, notification_id: int, user_id: int) -> None:
    notification = get_by_id(db, notification_id, user_id)
    if not notification:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Notificação não encontrada")
    db.delete(notification)
    db.commit()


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


PLANNING_REMINDER_TYPE = "planning_reminder"


def _decimal_to_float(v: Decimal | float | str) -> float:
    if isinstance(v, Decimal):
        return float(v)
    if isinstance(v, str):
        return float(v)
    return v


def check_planning_reminders(db: Session, user_id: int) -> list[Notification]:
    """Cria notificações do tipo planning_reminder quando o usuário tem saldo para completar a reserva."""
    plannings = (
        db.query(Planning)
        .filter(Planning.user_id == user_id, Planning.notify_when_has_amount.is_(True))
        .all()
    )
    if not plannings:
        return []
    banks = db.query(Bank).filter(Bank.user_id == user_id).order_by(Bank.balance.desc()).all()
    if not banks:
        return []
    planning_ids = [p.id for p in plannings]
    reserved_rows = (
        db.query(PlanningDeposit.planning_id, func.coalesce(func.sum(PlanningDeposit.amount), 0).label("total"))
        .filter(PlanningDeposit.planning_id.in_(planning_ids))
        .group_by(PlanningDeposit.planning_id)
        .all()
    )
    reserved_map = {r.planning_id: _decimal_to_float(r.total) for r in reserved_rows}
    since = datetime.now(timezone.utc) - timedelta(hours=24)
    recent = (
        db.query(Notification)
        .filter(
            Notification.user_id == user_id,
            Notification.notification_type == PLANNING_REMINDER_TYPE,
            Notification.created_at >= since,
        )
        .all()
    )
    sent_planning_ids: set[int] = set()
    for n in recent:
        if n.payload:
            try:
                data = json.loads(n.payload) if isinstance(n.payload, str) else n.payload
                pid = data.get("planning_id")
                if pid is not None:
                    sent_planning_ids.add(int(pid))
            except (TypeError, ValueError, json.JSONDecodeError):
                pass
    created: list[Notification] = []
    total_balance = sum(_decimal_to_float(b.balance) for b in banks)
    for planning in plannings:
        target = _decimal_to_float(planning.target_amount)
        reserved = reserved_map.get(planning.id, 0.0)
        missing = target - reserved
        if missing <= 0 or total_balance < missing or planning.id in sent_planning_ids:
            continue
        remaining = missing
        suggested_deposits: list[dict] = []
        for bank in banks:
            if remaining <= 0:
                break
            bal = _decimal_to_float(bank.balance)
            take = min(bal, remaining)
            if take > 0:
                suggested_deposits.append({"bank_id": bank.id, "bank_name": bank.name, "amount": round(take, 2)})
                remaining -= take
        if remaining > 0:
            continue
        payload = {
            "planning_id": planning.id,
            "planning_name": planning.name,
            "missing_amount": round(missing, 2),
            "suggested_deposits": suggested_deposits,
        }
        lines = [f"Você tem R$ {missing:.2f} para guardar no planejamento \"{planning.name}\"."]
        if len(suggested_deposits) == 1:
            lines.append(f"Valor em: {suggested_deposits[0]['bank_name']} (R$ {suggested_deposits[0]['amount']:.2f}).")
        else:
            lines.append("Valor nas contas:")
            for d in suggested_deposits:
                lines.append(f"  • {d['bank_name']}: R$ {d['amount']:.2f}")
        message = "\n".join(lines)
        notification = Notification(
            user_id=user_id,
            title="Valor disponível para a reserva",
            message=message,
            notification_type=PLANNING_REMINDER_TYPE,
            payload=json.dumps(payload),
        )
        db.add(notification)
        created.append(notification)
        sent_planning_ids.add(planning.id)
    if created:
        db.commit()
        for n in created:
            db.refresh(n)
    return created


def apply_planning_from_notification(db: Session, notification_id: int, user_id: int) -> Notification:
    """Cria os depósitos sugeridos no planejamento e marca a notificação como lida."""
    notification = get_by_id(db, notification_id, user_id)
    if not notification:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Notificação não encontrada")
    if notification.notification_type != PLANNING_REMINDER_TYPE or not notification.payload:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Esta notificação não é um lembrete de planejamento",
        )
    payload = json.loads(notification.payload) if isinstance(notification.payload, str) else notification.payload
    planning_id = payload.get("planning_id")
    suggested_deposits = payload.get("suggested_deposits") or []
    if not planning_id or not suggested_deposits:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Payload inválido")
    planning = db.query(Planning).filter(Planning.id == planning_id, Planning.user_id == user_id).first()
    if not planning:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Planejamento não encontrado")
    for d in suggested_deposits:
        bank_id = d.get("bank_id")
        amount = d.get("amount")
        if bank_id is None or amount is None or amount <= 0:
            continue
        bank = db.query(Bank).filter(Bank.id == bank_id, Bank.user_id == user_id).first()
        if not bank:
            continue
        deposit = PlanningDeposit(
            planning_id=planning_id,
            bank_id=bank_id,
            amount=Decimal(str(amount)),
        )
        db.add(deposit)
    notification.read = True
    db.commit()
    db.refresh(notification)
    return notification
