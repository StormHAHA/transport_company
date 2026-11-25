from datetime import date
from decimal import Decimal

from fastapi import APIRouter, Depends

import db
from access import require
from errors import bad_input
from security import User, current_user

router = APIRouter(tags=["Аналитика"])

QUERIES = {
    "kpi": """
        SELECT (SELECT count(*) FROM заявки WHERE дата_заявки BETWEEN %(date_from)s AND %(date_to)s) AS requests,
               (SELECT count(*) FROM заявки WHERE статус = 'выполнена'
                   AND дата_заявки BETWEEN %(date_from)s AND %(date_to)s)                       AS requests_done,
               (SELECT count(*) FROM путевые_листы
                   WHERE дата_документа BETWEEN %(date_from)s AND %(date_to)s)                  AS waybills,
               (SELECT COALESCE(sum(расстояние_км), 0) FROM путевые_листы
                   WHERE дата_документа BETWEEN %(date_from)s AND %(date_to)s)                  AS distance_km,
               (SELECT COALESCE(sum(стоимость_топлива), 0) FROM путевые_листы
                   WHERE дата_документа BETWEEN %(date_from)s AND %(date_to)s)                  AS fuel_cost,
               (SELECT COALESCE(sum(сумма), 0) FROM договоры
                   WHERE дата_заключения BETWEEN %(date_from)s AND %(date_to)s)                 AS contracts_sum""",
    "requests_by_month": """
        SELECT to_char(дата_заявки, 'YYYY-MM') AS label, count(*) AS value
        FROM заявки
        WHERE дата_заявки BETWEEN %(date_from)s AND %(date_to)s
        GROUP BY 1 ORDER BY 1""",
    "requests_by_status": """
        SELECT статус AS label, count(*) AS value
        FROM заявки
        WHERE дата_заявки BETWEEN %(date_from)s AND %(date_to)s
        GROUP BY 1 ORDER BY 2 DESC""",
    "trips_by_car": """
        SELECT а.номер_гос_регистрации AS label,
               COALESCE(sum(пл.расстояние_км), 0)    AS distance,
               COALESCE(sum(пл.расход_топлива_л), 0) AS fuel,
               round(sum(пл.расход_топлива_л) / NULLIF(sum(пл.расстояние_км), 0) * 100, 1) AS fuel_per_100
        FROM путевые_листы пл
        JOIN автомобили а ON а.id = пл.id_автомобиль
        WHERE пл.дата_документа BETWEEN %(date_from)s AND %(date_to)s
        GROUP BY а.номер_гос_регистрации ORDER BY 2 DESC""",
    "contracts_by_customer": """
        SELECT з.наименование AS label, sum(д.сумма) AS value
        FROM договоры д
        JOIN заказчики з ON з.id = д.id_заказчик
        WHERE д.дата_заключения BETWEEN %(date_from)s AND %(date_to)s
        GROUP BY з.наименование ORDER BY 2 DESC LIMIT 10""",
    "fleet_state": """
        SELECT состояние AS label, count(*) AS value
        FROM автомобили
        GROUP BY 1 ORDER BY 2 DESC""",
}


def parse_date(value: str | None, default: date, field: str) -> date:
    if not value:
        return default
    try:
        return date.fromisoformat(value)
    except ValueError:
        raise bad_input("Дата в формате ГГГГ-ММ-ДД", field)


@router.get("/analytics", summary="Данные для графиков дашборда")
def get_analytics(date_from: str | None = None, date_to: str | None = None, user: User = Depends(current_user)):
    require(user, ["analytics"], "dashboard", "read")
    params = {
        "date_from": parse_date(date_from, date(1900, 1, 1), "date_from"),
        "date_to": parse_date(date_to, date(2999, 12, 31), "date_to"),
    }
    if params["date_from"] > params["date_to"]:
        raise bad_input("Начало периода позже конца", "date_from")

    result = {}
    for key, query in QUERIES.items():
        rows = db.fetch_all(query, params)
        result[key] = [{k: float(v) if isinstance(v, Decimal) else v for k, v in row.items()} for row in rows]
    result["kpi"] = result["kpi"][0]
    return result
