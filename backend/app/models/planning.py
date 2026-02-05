from decimal import Decimal

from sqlalchemy import Boolean, Column, ForeignKey, Integer, Numeric, String
from sqlalchemy.orm import relationship

from app.database import Base


class Planning(Base):
    """Planejamento financeiro: meta (valor) e prazo opcional (em quantos meses atingir)."""

    __tablename__ = "plannings"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    name = Column(String(255), nullable=False)  # ex: Viagem, Reserva de emergência
    target_amount = Column(Numeric(14, 2), nullable=False)  # valor que quer atingir (R$)
    months_goal = Column(Integer, nullable=True)  # em quantos meses quer atingir; null = só mostrar projeção
    notify_when_has_amount = Column(Boolean, nullable=False, default=False)  # notificar quando tiver valor em conta

    user = relationship("User", backref="plannings")
