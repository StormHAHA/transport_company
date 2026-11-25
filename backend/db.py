from datetime import date, datetime
from decimal import Decimal

import psycopg
from psycopg.rows import dict_row
from psycopg_pool import ConnectionPool

import config
from errors import bad_input, conflict

ROW_LIMIT = 1000

pool = ConnectionPool(config.DATABASE_URL, open=False, kwargs={"autocommit": True, "row_factory": dict_row})
reports_pool = ConnectionPool(config.REPORTS_DATABASE_URL, open=False)


def fetch_all(query: str, params=None) -> list[dict]:
    with pool.connection() as conn:
        return conn.execute(query, params).fetchall()


def fetch_one(query: str, params=None) -> dict | None:
    with pool.connection() as conn:
        return conn.execute(query, params).fetchone()


def execute(query: str, params=None) -> int:
    with pool.connection() as conn:
        return conn.execute(query, params).rowcount


# имена таблиц и столбцов попадают в SQL только через ident, значения только параметрами
def ident(name: str) -> str:
    return '"' + name.replace('"', '""') + '"'


def to_json(value):
    if isinstance(value, datetime):  # datetime проверяется раньше date, он его подкласс
        return value.strftime("%Y-%m-%dT%H:%M")
    if isinstance(value, date):
        return value.isoformat()
    if isinstance(value, Decimal):
        return str(value)
    return value


CHECK_MESSAGES = {
    "chk_авто_госномер": "Госномер в формате А123ВС54 (буквы А,В,Е,К,М,Н,О,Р,С,Т,У,Х)",
    "chk_заказчики_инн": "ИНН — 10 или 12 цифр",
    "chk_организация_инн": "ИНН — 10 или 12 цифр",
    "chk_организация_огрн": "ОГРН — 13 или 15 цифр",
    "chk_сотрудники_снилс": "СНИЛС в формате 123-456-789 01",
    "chk_сотрудники_пол": "Пол — М или Ж",
    "chk_договоры_даты": "Дата окончания не раньше даты заключения",
    "chk_договоры_сумма": "Сумма договора должна быть больше 0",
    "chk_заказчики_телефон": "Телефон в формате +7 913 000-00-00",
    "chk_заказчики_почта": "Электронная почта в формате name@domain.ru",
    "chk_маршруты_города": "Город начала и город конца маршрута должны различаться",
    "chk_должности_код": "Код ОКПДТР — ровно 5 цифр",
    "chk_права_серия": "Серия удостоверения — 4 цифры",
    "chk_права_номер": "Номер удостоверения — 6 цифр",
    "chk_авто_кузов_шасси": "Укажите номер кузова или номер шасси",
    "chk_пл_закрытие": "Закрытый путевой лист должен содержать время возврата и одометр при возврате",
    "chk_пл_техосмотр": "Дата техосмотра указывается вместе с отметкой и не позже выезда",
    "chk_пл_медосмотр": "Дата медосмотра указывается вместе с отметкой и не позже выезда",
    "chk_пл_время": "Время возврата должно быть позже времени выезда",
    "chk_пл_одометр": "Одометр при возврате не меньше одометра при выезде",
    "chk_тк_причина": "Причина увольнения указывается только (и обязательно) при увольнении",
}


def translate_error(err: psycopg.Error, deleting: bool = False) -> Exception:
    diag = err.diag
    code = err.sqlstate or ""
    if code == "23505":
        return conflict(f"Запись с таким значением уже существует ({diag.message_detail or diag.constraint_name})")
    if code == "23503":
        if deleting:
            return conflict(f"Нельзя удалить: на запись ссылаются другие таблицы ({diag.table_name})")
        return bad_input("Указана несуществующая связанная запись")
    if code == "23514":
        return bad_input(CHECK_MESSAGES.get(diag.constraint_name, f"Значение не прошло проверку {diag.constraint_name}"))
    if code == "23502":
        return bad_input(f"Не заполнено обязательное поле {diag.column_name}", diag.column_name)
    if code.startswith("22"):
        return bad_input(f"Неверный формат данных: {diag.message_primary}")
    return err
