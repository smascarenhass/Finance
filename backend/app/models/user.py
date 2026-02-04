from decimal import Decimal

from sqlalchemy import Column, Integer, Numeric, String

from app.database import Base


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(255), nullable=False)
    email = Column(String(255), unique=True, index=True, nullable=False)
    hashed_password = Column(String(255), nullable=False)
    balance = Column(Numeric(14, 2), nullable=False, default=Decimal("0"), server_default="0")
