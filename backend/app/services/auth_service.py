from decimal import Decimal

from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.auth import create_access_token, hash_password, verify_password
from app.models.user import User
from app.schemas.auth import Token, UserLogin, UserRegister, UserResponse, UserUpdate


def register_user(db: Session, data: UserRegister) -> User:
    if db.query(User).filter(User.email == data.email).first():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email já cadastrado",
        )
    user = User(
        name=data.name,
        email=data.email,
        hashed_password=hash_password(data.password),
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return user


def login_user(db: Session, data: UserLogin) -> Token:
    user = db.query(User).filter(User.email == data.email).first()
    if not user or not verify_password(data.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Email ou senha incorretos",
        )
    token = create_access_token(data={"sub": str(user.id)})
    return Token(access_token=token)


def get_user_response(user: User, total_balance: Decimal | None = None) -> UserResponse:
    data = UserResponse.model_validate(user).model_dump()
    if total_balance is not None:
        data["balance"] = total_balance
    return UserResponse(**data)


def update_user(db: Session, user: User, data: UserUpdate) -> User:
    if data.name is not None:
        user.name = data.name
    if data.email is not None:
        if data.email != user.email and db.query(User).filter(User.email == data.email).first():
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Email já cadastrado",
            )
        user.email = data.email
    # Atualiza apenas os campos enviados (permite limpar com null)
    sent = data.model_dump(exclude_unset=True)
    if "salary_amount" in sent:
        user.salary_amount = data.salary_amount
    if "salary_day" in sent:
        user.salary_day = data.salary_day
    db.commit()
    db.refresh(user)
    return user
