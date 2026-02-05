from datetime import datetime
from decimal import Decimal

from pydantic import BaseModel, Field


class PlanningDepositCreate(BaseModel):
    amount: Decimal = Field(..., gt=0, description="Valor alocado para o planejamento (R$)")
    bank_id: int = Field(..., gt=0, description="ID do banco onde está o dinheiro")


class PlanningDepositResponse(BaseModel):
    id: int
    planning_id: int
    bank_id: int
    amount: Decimal
    created_at: datetime
    bank_name: str | None = None  # preenchido pelo service para exibição

    class Config:
        from_attributes = True
