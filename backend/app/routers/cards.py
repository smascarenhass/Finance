from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.auth import get_current_user
from app.database import get_db
from app.models.user import User
from app.schemas.card import CardCreate, CardResponse, CardUpdate
from app.services.card_service import (
    create_card,
    delete_card,
    list_cards,
    update_card,
)

router = APIRouter(prefix="/cards", tags=["cards"])


@router.get("", response_model=list[CardResponse])
def list_user_cards(
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return list_cards(db, user.id)


@router.post("", response_model=CardResponse)
def create_user_card(
    data: CardCreate,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return create_card(db, user.id, data)


@router.patch("/{card_id}", response_model=CardResponse)
def update_user_card(
    card_id: int,
    data: CardUpdate,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return update_card(db, card_id, user.id, data)


@router.delete("/{card_id}", status_code=204)
def delete_user_card(
    card_id: int,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    delete_card(db, card_id, user.id)
