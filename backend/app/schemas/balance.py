from decimal import Decimal

from pydantic import BaseModel, Field


class BalanceUpdate(BaseModel):
    amount: Decimal = Field(..., gt=0, description="Valor positivo")


class BalanceResponse(BaseModel):
    balance: Decimal
