from dataclasses import dataclass
from datetime import datetime, timedelta, timezone

import bcrypt
import jwt
from fastapi import Header

import config
from errors import unauthorized


@dataclass
class User:
    id: int
    login: str
    role_id: int


def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode(), bcrypt.gensalt()).decode()


def check_password(password: str, password_hash: str) -> bool:
    return bcrypt.checkpw(password.encode(), password_hash.encode())


def issue_token(user_id: int, login: str, role_id: int) -> str:
    payload = {
        "uid": user_id,
        "login": login,
        "rid": role_id,
        "exp": datetime.now(timezone.utc) + timedelta(hours=config.TOKEN_HOURS),
    }
    return jwt.encode(payload, config.JWT_SECRET, algorithm="HS256")


def current_user(authorization: str | None = Header(default=None)) -> User:
    if not authorization or not authorization.startswith("Bearer "):
        raise unauthorized()
    try:
        payload = jwt.decode(
            authorization.removeprefix("Bearer "),
            config.JWT_SECRET,
            algorithms=["HS256"],
            options={"require": ["exp"]},
        )
    except jwt.PyJWTError:
        raise unauthorized()
    return User(id=payload["uid"], login=payload["login"], role_id=payload["rid"])
