from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.auth import get_current_user
from app.database import get_db
from app.models.user import User
from app.schemas.planning import PlanningCreate, PlanningResponse, PlanningUpdate
from app.services.planning_service import (
    create_planning,
    delete_planning,
    list_plannings,
    update_planning,
)

router = APIRouter(prefix="/plannings", tags=["plannings"])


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
