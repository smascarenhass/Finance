from decimal import Decimal

from sqlalchemy import Column, ForeignKey, Integer, Numeric, String
from sqlalchemy.orm import relationship

from app.database import Base


class Card(Base):
    """Cartão de crédito do usuário: nome, vencimento, fatura, limite e valor da fatura (para linkar gastos)."""

    __tablename__ = "cards"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    name = Column(String(255), nullable=False)
    due_day = Column(Integer, nullable=False)  # dia do vencimento (1-31)
    closing_day = Column(Integer, nullable=False)  # dia do fechamento da fatura (1-31)
    limit = Column(Numeric(14, 2), nullable=False, default=Decimal("0"), server_default="0")
    invoice_amount = Column(Numeric(14, 2), nullable=False, default=Decimal("0"), server_default="0")  # valor da fatura deste mês

    user = relationship("User", backref="cards")
