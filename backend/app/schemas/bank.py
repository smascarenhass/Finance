from decimal import Decimal

from pydantic import BaseModel, Field


class BankCreate(BaseModel):
    name: str = Field(..., min_length=1, max_length=255)
    initial_balance: Decimal = Field(Decimal("0"), description="Saldo inicial da conta")


class BankUpdate(BaseModel):
    name: str | None = Field(None, min_length=1, max_length=255)
    balance: Decimal | None = None


class BankResponse(BaseModel):
    id: int
    name: str
    balance: Decimal

    class Config:
        from_attributes = True
