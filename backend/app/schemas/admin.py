from decimal import Decimal

from pydantic import BaseModel, EmailStr, Field


class AdminUserListItem(BaseModel):
    """Resposta resumida na listagem de usuários."""

    id: int
    name: str
    email: str
    balance: Decimal = Decimal("0")
    salary_amount: Decimal | None = None
    salary_day: int | None = None
    is_active: bool = True

    class Config:
        from_attributes = True


class AdminUserDetail(BaseModel):
    """Resposta detalhada de um usuário (GET por id)."""

    id: int
    name: str
    email: str
    balance: Decimal = Decimal("0")
    salary_amount: Decimal | None = None
    salary_day: int | None = None
    is_active: bool = True

    class Config:
        from_attributes = True


class AdminUserUpdate(BaseModel):
    """Payload para atualizar usuário (admin)."""

    name: str | None = Field(None, min_length=1, max_length=255)
    email: EmailStr | None = None
    is_active: bool | None = None
