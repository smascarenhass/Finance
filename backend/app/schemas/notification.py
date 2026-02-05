import json
from datetime import datetime
from typing import Any

from pydantic import BaseModel, Field, field_validator


class NotificationResponse(BaseModel):
    id: int
    user_id: int
    title: str
    message: str | None
    read: bool
    created_at: datetime
    notification_type: str | None = None
    payload: dict[str, Any] | None = None  # planning_reminder: planning_id, planning_name, missing_amount, suggested_deposits

    class Config:
        from_attributes = True

    @field_validator("payload", mode="before")
    @classmethod
    def parse_payload(cls, v: Any) -> dict[str, Any] | None:
        if v is None or isinstance(v, dict):
            return v
        if isinstance(v, str):
            try:
                return json.loads(v)
            except (json.JSONDecodeError, TypeError):
                return None
        return None


class NotificationMarkRead(BaseModel):
    read: bool = True


# Admin: enviar notificação para um usuário por id ou email (conta)
class NotificationSend(BaseModel):
    user_id: int | None = Field(None, description="ID do usuário (prioridade se informado)")
    email: str | None = Field(None, description="E-mail da conta (usado se user_id não for informado)")
    title: str = Field(..., min_length=1, max_length=200)
    message: str | None = Field(None, max_length=2000)
