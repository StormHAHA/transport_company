import re

import psycopg
from fastapi import APIRouter, Depends
from pydantic import BaseModel

import db
from access import audit, require
from errors import bad_input, not_found
from security import User, current_user, hash_password

router = APIRouter(prefix="/users", tags=["Пользователи"])

MODULES = ["users"]
ACTION = "app_users"


class UserIn(BaseModel):
    login: str = ""
    full_name: str = ""
    role_id: int | None = None
    is_active: bool = True
    password: str = ""  # при изменении пустой пароль оставляет прежний


@router.get("", summary="Список пользователей и ролей")
def list_users(user: User = Depends(current_user)):
    perm = require(user, MODULES, ACTION, "read")
    users = db.fetch_all(
        """SELECT u.id, u.login, u.full_name, u.role_id, r.name AS role, u.is_active
           FROM app_users u JOIN app_roles r ON r.id = u.role_id
           ORDER BY u.id"""
    )
    roles = db.fetch_all("SELECT id, name FROM app_roles ORDER BY id")
    return {"users": users, "roles": roles, "perm": perm}


@router.post("", status_code=201, summary="Добавить пользователя")
def create_user(body: UserIn, user: User = Depends(current_user)):
    require(user, MODULES, ACTION, "create")
    login = validate(body, password_required=True)
    row = write(
        """INSERT INTO app_users (login, full_name, role_id, is_active, password_hash)
           VALUES (%s, %s, %s, %s, %s) RETURNING id""",
        (login, body.full_name.strip() or None, body.role_id, body.is_active, hash_password(body.password)),
    )
    audit(user.login, "create", "app_users", f"login={login}")
    return {"id": row["id"]}


@router.put("/{user_id}", summary="Изменить пользователя (пароль — по желанию)")
def update_user(user_id: int, body: UserIn, user: User = Depends(current_user)):
    require(user, MODULES, ACTION, "update")
    login = validate(body, password_required=False)
    if user_id == user.id and not body.is_active:
        raise bad_input("Нельзя заблокировать самого себя", "is_active")

    row = write(
        """UPDATE app_users SET login = %s, full_name = %s, role_id = %s, is_active = %s
           WHERE id = %s RETURNING id""",
        (login, body.full_name.strip() or None, body.role_id, body.is_active, user_id),
    )
    if row is None:
        raise not_found("Пользователь не найден")
    if body.password:
        db.execute("UPDATE app_users SET password_hash = %s WHERE id = %s", (hash_password(body.password), user_id))
    audit(user.login, "update", "app_users", f"id={user_id}" + (", новый пароль" if body.password else ""))
    return {"ok": True}


@router.delete("/{user_id}", summary="Удалить пользователя")
def delete_user(user_id: int, user: User = Depends(current_user)):
    require(user, MODULES, ACTION, "delete")
    if user_id == user.id:
        raise bad_input("Нельзя удалить самого себя")
    if db.execute("DELETE FROM app_users WHERE id = %s", (user_id,)) == 0:
        raise not_found("Пользователь не найден")
    audit(user.login, "delete", "app_users", f"id={user_id}")
    return {"ok": True}


def validate(body: UserIn, password_required: bool) -> str:
    login = body.login.strip()
    if not login:
        raise bad_input("Обязательное поле", "login")
    if not re.fullmatch(r"[A-Za-z0-9_.-]{3,50}", login):
        raise bad_input("Логин: 3–50 латинских букв, цифр или знаков _ . -", "login")
    if len(body.full_name) > 100:
        raise bad_input("Не длиннее 100 символов", "full_name")
    if body.role_id is None:
        raise bad_input("Обязательное поле", "role_id")
    if password_required and not body.password:
        raise bad_input("Обязательное поле", "password")
    if body.password and len(body.password) < 6:
        raise bad_input("Пароль — не короче 6 символов", "password")
    return login


def write(query: str, params: tuple) -> dict | None:
    try:
        return db.fetch_one(query, params)
    except psycopg.Error as e:
        raise db.translate_error(e)
