from decimal import Decimal

from sqlalchemy import Column, ForeignKey, Integer, Numeric, String
from sqlalchemy.orm import relationship

from app.database import Base


class FixedExpense(Base):
    """Conta fixa mensal do usuário: energia, internet, streaming, etc."""

    __tablename__ = "fixed_expenses"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    name = Column(String(255), nullable=False)  # ex: Energia, Internet, Streaming
    amount = Column(Numeric(14, 2), nullable=False)  # valor mensal

    user = relationship("User", backref="fixed_expenses")
