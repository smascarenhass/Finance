from contextlib import asynccontextmanager

from fastapi import FastAPI
from sqlalchemy import text

from app.database import engine, get_db
from app.config import settings


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup: criar tabelas se não existirem
    from app.database import Base
    Base.metadata.create_all(bind=engine)
    yield
    # Shutdown
    pass


app = FastAPI(title="Finance API", lifespan=lifespan)


@app.get("/")
def root():
    return {"message": "Finance API"}


@app.get("/health")
def health():
    return {"status": "ok"}


@app.get("/db")
def check_db():
    try:
        with engine.connect() as conn:
            conn.execute(text("SELECT 1"))
        return {"database": "ok"}
    except Exception as e:
        return {"database": "error", "detail": str(e)}
