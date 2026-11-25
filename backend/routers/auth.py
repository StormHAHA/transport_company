from fastapi import APIRouter, Depends
from pydantic import BaseModel

import db
from access import audit
from errors import bad_input, unauthorized
from security import User, check_password, current_user, hash_password, issue_token

router = APIRouter(tags=["Вход"])


class LoginIn(BaseModel):
    login: str = ""
    password: str = ""


class PasswordIn(BaseModel):
    old_password: str = ""
    new_password: str = ""


@router.post("/login", summary="Вход по логину и паролю, выдача токена")
def login(body: LoginIn):
    login_name = body.login.strip()
    if not login_name or not body.password:
        raise bad_input("Введите логин и пароль")

    user = db.fetch_one(
        """SELECT u.id, u.login, u.password_hash, COALESCE(u.full_name, u.login) AS full_name,
                  u.role_id, r.name AS role
           FROM app_users u JOIN app_roles r ON r.id = u.role_id
           WHERE u.login = %s AND u.is_active""",
        (login_name,),
    )
    # одинаковый ответ, чтобы нельзя было подобрать логин
    if user is None or not check_password(body.password, user["password_hash"]):
        audit(login_name, "login_fail")
        raise unauthorized("Неверный логин или пароль")

    audit(login_name, "login_ok")
    return {
        "token": issue_token(user["id"], user["login"], user["role_id"]),
        "user": {"login": user["login"], "full_name": user["full_name"], "role": user["role"]},
    }


@router.post("/password", summary="Смена пароля с проверкой старого")
def change_password(body: PasswordIn, user: User = Depends(current_user)):
    if not body.old_password or not body.new_password:
        raise bad_input("Заполните все поля")

    row = db.fetch_one("SELECT password_hash FROM app_users WHERE id = %s", (user.id,))
    if row is None or not check_password(body.old_password, row["password_hash"]):
        raise bad_input("Старый пароль неверен")
    if len(body.new_password) < 6:
        raise bad_input("Новый пароль — не короче 6 символов")
    if body.new_password == body.old_password:
        raise bad_input("Новый пароль совпадает со старым")

    db.execute("UPDATE app_users SET password_hash = %s WHERE id = %s", (hash_password(body.new_password), user.id))
    audit(user.login, "password_change", "app_users")
    return {"ok": True}
