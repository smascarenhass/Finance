from pydantic_settings import BaseSettings


def _parse_cors_origins(v: str) -> list[str]:
    if not v or v.strip() == "*":
        return ["*"]
    return [o.strip() for o in v.split(",") if o.strip()]


class Settings(BaseSettings):
    database_url: str = "postgresql://postgres:postgres@db:5432/finance"
    secret_key: str = "change-me-in-production"
    # CORS: "*" ou lista separada por vírgula (ex.: http://100.78.66.72,http://100.78.66.72:80)
    cors_origins: str = "*"
    # E-mails de admin (separados por vírgula). Só eles podem usar GET/DELETE /admin/users
    admin_emails: str = ""

    class Config:
        env_file = ".env"

    @property
    def cors_origins_list(self) -> list[str]:
        return _parse_cors_origins(self.cors_origins)


settings = Settings()
