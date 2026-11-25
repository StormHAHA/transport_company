import psycopg
from fastapi import APIRouter, Body, Depends

import db
from access import TABLE_MODULES, audit, require
from errors import AppError, bad_input, not_found
from meta import build_record, columns_json, fk_label_sql, get_columns, label_expr
from security import User, current_user

router = APIRouter(prefix="/tables", tags=["Таблицы"])


@router.get("/{table}/meta", summary="Структура таблицы и права роли на неё")
def get_meta(table: str, user: User = Depends(current_user)):
    perm = require(user, TABLE_MODULES, table, "read")
    return {"meta": {"name": table, "columns": columns_json(get_columns(table))}, "perm": perm}


@router.get("/{table}", summary="Строки таблицы (q — поиск по всем полям)")
def list_rows(table: str, q: str = "", user: User = Depends(current_user)):
    require(user, TABLE_MODULES, table, "read")
    columns = get_columns(table)

    fields = ["t.*"]
    search_parts = ["t::text"]
    for c in columns:
        if c.ref:
            label = fk_label_sql(c)
            fields.append(f"{label} AS {db.ident(c.name + '__label')}")
            search_parts.append(label)

    query = f"SELECT {', '.join(fields)} FROM {db.ident(table)} t"
    params = []
    if q.strip():
        # текст поиска передается параметром
        query += f" WHERE concat_ws(' ', {', '.join(search_parts)}) ILIKE %s"
        params.append("%" + q.strip() + "%")
    query += f" ORDER BY t.id LIMIT {db.ROW_LIMIT}"

    rows = db.fetch_all(query, params)
    return {"rows": [{k: db.to_json(v) for k, v in row.items()} for row in rows]}


@router.get("/{table}/lookup/{column}", summary="Варианты выпадающего списка для внешнего ключа")
def lookup(table: str, column: str, user: User = Depends(current_user)):
    require(user, TABLE_MODULES, table, "read")
    col = next((c for c in get_columns(table) if c.name == column), None)
    if col is None or not col.ref:
        raise bad_input("Столбец не является внешним ключом")
    label = label_expr(col.ref, get_columns(col.ref))
    return db.fetch_all(
        f"SELECT r.id, {label} AS label FROM {db.ident(col.ref)} r ORDER BY label LIMIT {db.ROW_LIMIT}"
    )


@router.post("/{table}", status_code=201, summary="Добавить запись")
def create_row(table: str, body: dict = Body(...), user: User = Depends(current_user)):
    require(user, TABLE_MODULES, table, "create")
    columns = get_columns(table)
    record = build_record(columns, body)

    types = {c.name: c.type for c in columns}
    names = ", ".join(db.ident(name) for name in record)
    values = ", ".join(f"%s::text::{types[name]}" for name in record)
    query = f"INSERT INTO {db.ident(table)} ({names}) VALUES ({values}) RETURNING id"

    row = run_write(user, table, query, list(record.values()))
    audit(user.login, "create", table, f"id={row['id']}")
    return {"id": row["id"]}


@router.put("/{table}/{row_id}", summary="Изменить запись")
def update_row(table: str, row_id: int, body: dict = Body(...), user: User = Depends(current_user)):
    require(user, TABLE_MODULES, table, "update")
    columns = get_columns(table)
    record = build_record(columns, body)

    types = {c.name: c.type for c in columns}
    assignments = ", ".join(f"{db.ident(name)} = %s::text::{types[name]}" for name in record)
    query = f"UPDATE {db.ident(table)} SET {assignments} WHERE id = %s RETURNING id"

    if run_write(user, table, query, [*record.values(), row_id]) is None:
        raise not_found("Запись не найдена")
    audit(user.login, "update", table, f"id={row_id}")
    return {"ok": True}


@router.delete("/{table}/{row_id}", summary="Удалить запись")
def delete_row(table: str, row_id: int, user: User = Depends(current_user)):
    require(user, TABLE_MODULES, table, "delete")
    query = f"DELETE FROM {db.ident(table)} WHERE id = %s RETURNING id"
    if run_write(user, table, query, [row_id], deleting=True) is None:
        raise not_found("Запись не найдена")
    audit(user.login, "delete", table, f"id={row_id}")
    return {"ok": True}


def run_write(user: User, table: str, query: str, params: list, deleting: bool = False) -> dict | None:
    try:
        return db.fetch_one(query, params)
    except psycopg.Error as e:
        err = db.translate_error(e, deleting)
        if not isinstance(err, AppError):
            audit(user.login, "error", table, str(e))
        raise err
