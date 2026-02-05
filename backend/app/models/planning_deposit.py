from decimal import Decimal

from sqlalchemy import Column, DateTime, ForeignKey, Integer, Numeric
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func

from app.database import Base


class PlanningDeposit(Base):
    """Reserva de planejamento: valor alocado para um planejamento e em qual banco está."""

    __tablename__ = "planning_deposits"

    id = Column(Integer, primary_key=True, index=True)
    planning_id = Column(Integer, ForeignKey("plannings.id", ondelete="CASCADE"), nullable=False, index=True)
    bank_id = Column(Integer, ForeignKey("banks.id", ondelete="CASCADE"), nullable=False, index=True)
    amount = Column(Numeric(14, 2), nullable=False)
    created_at = Column(DateTime(timezone=True), nullable=False, server_default=func.now())

    planning = relationship("Planning", backref="deposits")
    bank = relationship("Bank", backref="planning_deposits")
