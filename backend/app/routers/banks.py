from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.auth import get_current_user
from app.database import get_db
from app.models.user import User
from app.schemas.bank import BankCreate, BankResponse, BankUpdate
from app.services.bank_service import (
    create_bank,
    delete_bank,
    list_banks,
    update_bank,
)

router = APIRouter(prefix="/banks", tags=["banks"])


@router.get("", response_model=list[BankResponse])
def list_user_banks(
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return list_banks(db, user.id)


@router.post("", response_model=BankResponse)
def create_user_bank(
    data: BankCreate,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return create_bank(db, user.id, data)


@router.patch("/{bank_id}", response_model=BankResponse)
def update_user_bank(
  bank_id: int,
  data: BankUpdate,
  user: User = Depends(get_current_user),
  db: Session = Depends(get_db),
):
    return update_bank(db, bank_id, user.id, data)


@router.delete("/{bank_id}", status_code=204)
def delete_user_bank(
    bank_id: int,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    delete_bank(db, bank_id, user.id)
