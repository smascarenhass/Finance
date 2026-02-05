from decimal import Decimal

from sqlalchemy import Boolean, Column, DateTime, ForeignKey, Integer, Numeric, String, Text
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func

from app.database import Base


# Chaves de categorias válidas (entrada e saída)
TRANSACTION_TYPE_INCOME = "income"
TRANSACTION_TYPE_EXPENSE = "expense"

CATEGORIES_INCOME = ["salary", "bonus", "other_income"]
CATEGORIES_EXPENSE = ["card", "purchase", "fixed", "internet", "subscription", "other_expense"]

CATEGORY_LABELS = {
    "salary": "Salário",
    "bonus": "Bônus",
    "other_income": "Outras entradas",
    "card": "Cartão",
    "purchase": "Compra",
    "fixed": "Fixo",
    "internet": "Internet",
    "subscription": "Assinaturas",
    "other_expense": "Outras saídas",
}


class Transaction(Base):
    __tablename__ = "transactions"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    bank_id = Column(Integer, ForeignKey("banks.id"), nullable=True, index=True)  # conta em que entrou/saiu
    card_id = Column(Integer, ForeignKey("cards.id"), nullable=True, index=True)  # se saída no cartão, pode somar à fatura
    add_to_invoice = Column(Boolean, nullable=False, server_default="true")  # se True, soma amount na fatura do cartão; se False, só registra (valor já na fatura)
    type = Column(String(20), nullable=False)  # income | expense
    category = Column(String(50), nullable=False)
    amount = Column(Numeric(14, 2), nullable=False)
    title = Column(String(200), nullable=True)  # título da saída/entrada
    description = Column(Text, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)

    user = relationship("User", backref="transactions")
    bank = relationship("Bank", backref="transactions")
    card = relationship("Card", backref="transactions")