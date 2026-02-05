from decimal import Decimal

from pydantic import BaseModel, Field


class PlanningCreate(BaseModel):
    name: str = Field(..., min_length=1, max_length=255, description="Nome do planejamento")
    target_amount: Decimal = Field(..., gt=0, description="Valor que deseja atingir (R$)")
    months_goal: int | None = Field(None, ge=1, le=600, description="Em quantos meses deseja atingir; opcional")


class PlanningUpdate(BaseModel):
    name: str | None = Field(None, min_length=1, max_length=255)
    target_amount: Decimal | None = Field(None, gt=0)
    months_goal: int | None = Field(None, ge=1, le=600)
    notify_when_has_amount: bool | None = None


class PlanningResponse(BaseModel):
    id: int
    name: str
    target_amount: Decimal
    months_goal: int | None
    notify_when_has_amount: bool

    class Config:
        from_attributes = True
