from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.models.bank import Bank
from app.models.planning import Planning
from app.models.planning_deposit import PlanningDeposit
from app.schemas.planning_deposit import PlanningDepositCreate, PlanningDepositResponse


def _get_planning_and_bank(
    db: Session, planning_id: int, bank_id: int, user_id: int
) -> tuple[Planning, Bank]:
    planning = db.query(Planning).filter(Planning.id == planning_id, Planning.user_id == user_id).first()
    if not planning:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Planejamento não encontrado")
    bank = db.query(Bank).filter(Bank.id == bank_id, Bank.user_id == user_id).first()
    if not bank:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Banco não encontrado")
    return planning, bank


def list_deposits_by_planning(db: Session, planning_id: int, user_id: int) -> list[PlanningDepositResponse]:
    planning = db.query(Planning).filter(Planning.id == planning_id, Planning.user_id == user_id).first()
    if not planning:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Planejamento não encontrado")
    rows = (
        db.query(PlanningDeposit, Bank.name)
        .join(Bank, PlanningDeposit.bank_id == Bank.id)
        .filter(PlanningDeposit.planning_id == planning_id)
        .order_by(PlanningDeposit.created_at.desc())
        .all()
    )
    return [
        PlanningDepositResponse(
            id=d.id,
            planning_id=d.planning_id,
            bank_id=d.bank_id,
            amount=d.amount,
            created_at=d.created_at,
            bank_name=bank_name,
        )
        for d, bank_name in rows
    ]


def create_deposit(db: Session, planning_id: int, user_id: int, data: PlanningDepositCreate) -> PlanningDeposit:
    _get_planning_and_bank(db, planning_id, data.bank_id, user_id)
    deposit = PlanningDeposit(
        planning_id=planning_id,
        bank_id=data.bank_id,
        amount=data.amount,
    )
    db.add(deposit)
    db.commit()
    db.refresh(deposit)
    return deposit


def delete_deposit(db: Session, planning_id: int, deposit_id: int, user_id: int) -> None:
    planning = db.query(Planning).filter(Planning.id == planning_id, Planning.user_id == user_id).first()
    if not planning:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Planejamento não encontrado")
    deposit = db.query(PlanningDeposit).filter(
        PlanningDeposit.id == deposit_id,
        PlanningDeposit.planning_id == planning_id,
    ).first()
    if not deposit:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Depósito não encontrado")
    db.delete(deposit)
    db.commit()
