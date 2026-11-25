import re
from dataclasses import asdict, dataclass
from datetime import datetime

import db
from errors import bad_input


@dataclass
class Column:
    name: str
    type: str
    nullable: bool
    default: str | None
    max_length: int | None
    ref: str | None


# pg_catalog вместо information_schema, иначе не видны DEFAULT и внешние ключи
META_SQL = """
SELECT a.attname AS name,
       CASE WHEN a.atttypid = 1042 THEN 'bpchar' ELSE format_type(a.atttypid, NULL) END AS type,
       NOT a.attnotnull AS nullable,
       pg_get_expr(d.adbin, d.adrelid) AS default,
       CASE WHEN a.atttypid IN (1042, 1043) AND a.atttypmod > 0 THEN a.atttypmod - 4 END AS max_length,
       (SELECT cf.relname FROM pg_constraint c
          JOIN pg_class cf ON cf.oid = c.confrelid
         WHERE c.contype = 'f' AND c.conrelid = t.oid AND c.conkey = ARRAY[a.attnum]) AS ref
FROM pg_attribute a
JOIN pg_class t     ON t.oid = a.attrelid
JOIN pg_namespace n ON n.oid = t.relnamespace
LEFT JOIN pg_attrdef d ON d.adrelid = a.attrelid AND d.adnum = a.attnum
WHERE n.nspname = 'public' AND t.relname = %s AND a.attnum > 0 AND NOT a.attisdropped
ORDER BY a.attnum"""


def get_columns(table: str) -> list[Column]:
    columns = [Column(**row) for row in db.fetch_all(META_SQL, (table,))]
    if not columns:
        raise RuntimeError(f"таблица {table} не найдена")
    return columns


def columns_json(columns: list[Column]) -> list[dict]:
    return [asdict(c) for c in columns]


# подписи внешних ключей, связанная таблица всегда под псевдонимом r
LABELS = {
    "сотрудники": "r.фамилия || ' ' || r.имя",
    "водительские_права": "r.серия || ' ' || r.номер",
    "маршруты": "(SELECT название_города FROM города WHERE id = r.id_город_начала) || ' — ' || "
                "(SELECT название_города FROM города WHERE id = r.id_город_конца)",
    "заявки": "'Заявка №' || r.id || ' от ' || to_char(r.дата_заявки, 'DD.MM.YYYY')",
    "путевые_листы": "r.номер",
    "автомобили": "r.номер_гос_регистрации",
    "договоры": "r.номер_договора",
    "app_menu": "r.title",
    "app_roles": "r.name",
}

TEXT_TYPES = ("character varying", "bpchar", "text")
NUMBER_TYPES = ("integer", "bigint", "smallint", "numeric", "real", "double precision")


def label_expr(ref_table: str, ref_columns: list[Column]) -> str:
    if ref_table in LABELS:
        return LABELS[ref_table]
    for c in ref_columns:
        if c.name != "id" and c.type in TEXT_TYPES:
            return "r." + db.ident(c.name)
    return "r.id::text"


def fk_label_sql(column: Column) -> str:
    label = label_expr(column.ref, get_columns(column.ref))
    return f"(SELECT {label} FROM {db.ident(column.ref)} r WHERE r.id = t.{db.ident(column.name)})"


def is_required(c: Column) -> bool:
    return not c.nullable and c.default is None and c.name != "id"


def check_value(c: Column, s: str) -> str | None:
    if c.type in TEXT_TYPES and c.max_length and len(s) > c.max_length:
        return f"Не длиннее {c.max_length} символов"
    if c.type in NUMBER_TYPES and not re.fullmatch(r"-?\d+(\.\d+)?", s):
        return "Ожидается число"
    if c.type == "date":
        try:
            datetime.strptime(s, "%Y-%m-%d")
        except ValueError:
            return "Дата в формате ГГГГ-ММ-ДД"
    return None


def to_text(value) -> str | None:
    if value is None:
        return None
    if isinstance(value, bool):  # bool раньше int, True в Python тоже число
        return "true" if value else "false"
    if isinstance(value, (str, int, float)):
        return str(value)
    raise ValueError("неподдерживаемое значение")


def build_record(columns: list[Column], body: dict) -> dict[str, str | None]:
    by_name = {c.name: c for c in columns}
    for key in body:
        if key not in by_name and key != "id":
            raise bad_input("Неизвестное поле", key)

    record = {}
    for c in columns:
        if c.name in ("id", "password_hash") or c.name not in body:
            continue
        try:
            s = to_text(body[c.name])
        except ValueError:
            raise bad_input("Неверное значение", c.name)
        if s is None or s == "":
            if is_required(c):
                raise bad_input("Обязательное поле", c.name)
            record[c.name] = None
            continue
        error = check_value(c, s)
        if error:
            raise bad_input(error, c.name)
        record[c.name] = s

    if not record:
        raise bad_input("Нет данных для сохранения")
    return record
