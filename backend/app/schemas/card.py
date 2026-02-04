from decimal import Decimal

from pydantic import BaseModel, Field


class CardCreate(BaseModel):
    name: str = Field(..., min_length=1, max_length=255)
    due_day: int = Field(..., ge=1, le=31, description="Dia do vencimento (1-31)")
    closing_day: int = Field(..., ge=1, le=31, description="Dia do fechamento da fatura (1-31)")
    limit: Decimal = Field(Decimal("0"), description="Limite do cartão (R$)")
    invoice_amount: Decimal = Field(Decimal("0"), description="Valor da fatura do mês (R$)")


class CardUpdate(BaseModel):
    name: str | None = Field(None, min_length=1, max_length=255)
    due_day: int | None = Field(None, ge=1, le=31)
    closing_day: int | None = Field(None, ge=1, le=31)
    limit: Decimal | None = None
    invoice_amount: Decimal | None = None


class CardResponse(BaseModel):
    id: int
    name: str
    due_day: int
    closing_day: int
    limit: Decimal
    invoice_amount: Decimal

    class Config:
        from_attributes = True
