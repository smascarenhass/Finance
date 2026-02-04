from decimal import Decimal

from sqlalchemy import Column, ForeignKey, Integer, Numeric, String
from sqlalchemy.orm import relationship

from app.database import Base


class Bank(Base):
    """Conta bancária do usuário: onde o dinheiro está e quanto tem em cada uma."""

    __tablename__ = "banks"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    name = Column(String(255), nullable=False)  # ex: Nubank, Conta corrente
    balance = Column(Numeric(14, 2), nullable=False, default=Decimal("0"), server_default="0")

    user = relationship("User", backref="banks")
