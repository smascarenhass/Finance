from decimal import Decimal

from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.models.card import Card
from app.schemas.card import CardCreate, CardUpdate


def list_cards(db: Session, user_id: int) -> list[Card]:
    return db.query(Card).filter(Card.user_id == user_id).order_by(Card.id).all()


def get_card_by_id(db: Session, card_id: int, user_id: int) -> Card | None:
    return db.query(Card).filter(Card.id == card_id, Card.user_id == user_id).first()


def create_card(db: Session, user_id: int, data: CardCreate) -> Card:
    card = Card(
        user_id=user_id,
        name=data.name,
        due_day=data.due_day,
        closing_day=data.closing_day,
        limit=data.limit,
        invoice_amount=data.invoice_amount,
    )
    db.add(card)
    db.commit()
    db.refresh(card)
    return card


def update_card(db: Session, card_id: int, user_id: int, data: CardUpdate) -> Card:
    card = get_card_by_id(db, card_id, user_id)
    if not card:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Cartão não encontrado")
    if data.name is not None:
        card.name = data.name
    if data.due_day is not None:
        card.due_day = data.due_day
    if data.closing_day is not None:
        card.closing_day = data.closing_day
    if data.limit is not None:
        card.limit = data.limit
    if data.invoice_amount is not None:
        card.invoice_amount = data.invoice_amount
    db.commit()
    db.refresh(card)
    return card


def delete_card(db: Session, card_id: int, user_id: int) -> None:
    card = get_card_by_id(db, card_id, user_id)
    if not card:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Cartão não encontrado")
    db.delete(card)
    db.commit()
