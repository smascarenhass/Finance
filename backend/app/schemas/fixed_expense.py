from decimal import Decimal

from pydantic import BaseModel, Field


class FixedExpenseCreate(BaseModel):
    name: str = Field(..., min_length=1, max_length=255)
    amount: Decimal = Field(..., ge=0, description="Valor mensal em R$")


class FixedExpenseUpdate(BaseModel):
    name: str | None = Field(None, min_length=1, max_length=255)
    amount: Decimal | None = Field(None, ge=0)


class FixedExpenseResponse(BaseModel):
    id: int
    name: str
    amount: Decimal

    class Config:
        from_attributes = True
