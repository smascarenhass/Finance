from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.models.planning import Planning
from app.schemas.planning import PlanningCreate, PlanningUpdate


def list_plannings(db: Session, user_id: int) -> list[Planning]:
    return db.query(Planning).filter(Planning.user_id == user_id).order_by(Planning.name).all()


def get_planning_by_id(db: Session, planning_id: int, user_id: int) -> Planning | None:
    return db.query(Planning).filter(Planning.id == planning_id, Planning.user_id == user_id).first()


def create_planning(db: Session, user_id: int, data: PlanningCreate) -> Planning:
    planning = Planning(
        user_id=user_id,
        name=data.name.strip(),
        target_amount=data.target_amount,
        months_goal=data.months_goal,
    )
    db.add(planning)
    db.commit()
    db.refresh(planning)
    return planning


def update_planning(db: Session, planning_id: int, user_id: int, data: PlanningUpdate) -> Planning:
    planning = get_planning_by_id(db, planning_id, user_id)
    if not planning:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Planejamento não encontrado")
    if data.name is not None:
        planning.name = data.name.strip()
    if data.target_amount is not None:
        planning.target_amount = data.target_amount
    if data.months_goal is not None:
        planning.months_goal = data.months_goal
    if data.notify_when_has_amount is not None:
        planning.notify_when_has_amount = data.notify_when_has_amount
    db.commit()
    db.refresh(planning)
    return planning


def delete_planning(db: Session, planning_id: int, user_id: int) -> None:
    planning = get_planning_by_id(db, planning_id, user_id)
    if not planning:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Planejamento não encontrado")
    db.delete(planning)
    db.commit()
