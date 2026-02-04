from datetime import datetime
from decimal import Decimal

from pydantic import BaseModel, Field, model_validator

from app.models.transaction import (
    CATEGORIES_EXPENSE,
    CATEGORIES_INCOME,
    TRANSACTION_TYPE_EXPENSE,
    TRANSACTION_TYPE_INCOME,
)


class TransactionCreate(BaseModel):
    bank_id: int = Field(..., description="Conta (banco) em que a transação entra/sai")
    type: str = Field(..., pattern=f"^({TRANSACTION_TYPE_INCOME}|{TRANSACTION_TYPE_EXPENSE})$")
    category: str
    amount: Decimal = Field(..., gt=0, description="Valor positivo")
    description: str | None = None

    model_config = {"json_schema_extra": {"example": {"type": "income", "category": "salary", "amount": "1500.00"}}}

    @model_validator(mode="after")
    def category_matches_type(self):
        if self.type == TRANSACTION_TYPE_INCOME and self.category not in CATEGORIES_INCOME:
            raise ValueError(f"Para entrada use uma destas categorias: {CATEGORIES_INCOME}")
        if self.type == TRANSACTION_TYPE_EXPENSE and self.category not in CATEGORIES_EXPENSE:
            raise ValueError(f"Para saída use uma destas categorias: {CATEGORIES_EXPENSE}")
        return self


class TransactionResponse(BaseModel):
    id: int
    bank_id: int | None
    type: str
    category: str
    amount: Decimal
    description: str | None
    created_at: datetime

    class Config:
        from_attributes = True


class CategoryOption(BaseModel):
    value: str
    label: str


class MonthSummaryResponse(BaseModel):
    year: int
    month: int
    total_income: Decimal
    total_expense: Decimal
    balance_month: Decimal  # entradas - saídas do mês
    transactions_count: int
