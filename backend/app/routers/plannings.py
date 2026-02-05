from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.auth import get_current_user
from app.database import get_db
from app.models.bank import Bank
from app.models.user import User
from app.schemas.planning import PlanningCreate, PlanningResponse, PlanningUpdate
from app.schemas.planning_deposit import PlanningDepositCreate, PlanningDepositResponse
from app.services.planning_deposit_service import (
    create_deposit,
    delete_deposit,
    list_deposits_by_planning,
)
from app.services.notification_service import check_planning_reminders
from app.services.planning_service import (
    create_planning,
    delete_planning,
    list_plannings,
    update_planning,
)

router = APIRouter(prefix="/plannings", tags=["plannings"])


@router.post("/check-reminders")
def run_check_planning_reminders(
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Verifica se o usuário tem valor em conta para algum planejamento com notificação ativa e cria notificações."""
    created = check_planning_reminders(db, user.id)
    return {"created": len(created)}


@router.get("", response_model=list[PlanningResponse])
def list_user_plannings(
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return list_plannings(db, user.id)


@router.post("", response_model=PlanningResponse)
def create_user_planning(
    data: PlanningCreate,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return create_planning(db, user.id, data)


@router.patch("/{planning_id}", response_model=PlanningResponse)
def update_user_planning(
    planning_id: int,
    data: PlanningUpdate,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return update_planning(db, planning_id, user.id, data)


@router.delete("/{planning_id}", status_code=204)
def delete_user_planning(
    planning_id: int,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    delete_planning(db, planning_id, user.id)


# Depósitos (reservas) do planejamento
@router.get("/{planning_id}/deposits", response_model=list[PlanningDepositResponse])
def list_planning_deposits(
    planning_id: int,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return list_deposits_by_planning(db, planning_id, user.id)


@router.post("/{planning_id}/deposits", response_model=PlanningDepositResponse)
def add_planning_deposit(
    planning_id: int,
    data: PlanningDepositCreate,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    deposit = create_deposit(db, planning_id, user.id, data)
    bank = db.query(Bank).filter(Bank.id == deposit.bank_id).first()
    return PlanningDepositResponse(
        id=deposit.id,
        planning_id=deposit.planning_id,
        bank_id=deposit.bank_id,
        amount=deposit.amount,
        created_at=deposit.created_at,
        bank_name=bank.name if bank else None,
    )


@router.delete("/{planning_id}/deposits/{deposit_id}", status_code=204)
def remove_planning_deposit(
    planning_id: int,
    deposit_id: int,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    delete_deposit(db, planning_id, deposit_id, user.id)
