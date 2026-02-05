from datetime import datetime

from pydantic import BaseModel, Field


class NotificationResponse(BaseModel):
    id: int
    user_id: int
    title: str
    message: str | None
    read: bool
    created_at: datetime

    class Config:
        from_attributes = True


class NotificationMarkRead(BaseModel):
    read: bool = True


# Admin: enviar notificação para um usuário por id ou email (conta)
class NotificationSend(BaseModel):
    user_id: int | None = Field(None, description="ID do usuário (prioridade se informado)")
    email: str | None = Field(None, description="E-mail da conta (usado se user_id não for informado)")
    title: str = Field(..., min_length=1, max_length=200)
    message: str | None = Field(None, max_length=2000)
