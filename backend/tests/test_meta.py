import pytest

from errors import AppError
from meta import Column, build_record, check_value, is_required, label_expr


def col(name, type_="character varying", nullable=True, default=None, max_length=None, ref=None):
    return Column(name, type_, nullable, default, max_length, ref)


COLUMNS = [
    col("id", "integer", nullable=False, default="nextval(...)"),
    col("номер", nullable=False, max_length=5),
    col("сумма", "numeric"),
    col("дата", "date"),
    col("статус", nullable=False, default="'новая'"),
    col("password_hash", "text"),
]


def error_of(body):
    with pytest.raises(AppError) as e:
        build_record(COLUMNS, body)
    return e.value.field, e.value.message


def test_record_ok():
    rec = build_record(COLUMNS, {"id": 99, "номер": "A1", "сумма": 10.5, "дата": "2026-01-31", "password_hash": "x"})
    assert rec == {"номер": "A1", "сумма": "10.5", "дата": "2026-01-31"}


def test_empty_optional_becomes_null():
    assert build_record(COLUMNS, {"номер": "A1", "сумма": ""}) == {"номер": "A1", "сумма": None}


def test_errors():
    assert error_of({"номер": ""}) == ("номер", "Обязательное поле")
    assert error_of({"номер": "123456"}) == ("номер", "Не длиннее 5 символов")
    assert error_of({"сумма": "abc"}) == ("сумма", "Ожидается число")
    assert error_of({"дата": "31.01.2026"}) == ("дата", "Дата в формате ГГГГ-ММ-ДД")
    assert error_of({"хак": 1}) == ("хак", "Неизвестное поле")
    assert error_of({"номер": [1]}) == ("номер", "Неверное значение")
    assert error_of({}) == (None, "Нет данных для сохранения")


def test_required_and_check_value():
    assert is_required(COLUMNS[1]) and not is_required(COLUMNS[0]) and not is_required(COLUMNS[4])
    assert check_value(col("x", "integer"), "-12") is None
    assert check_value(col("x", "integer"), "1e5") == "Ожидается число"
    assert check_value(col("x", "date"), "2026-02-30") == "Дата в формате ГГГГ-ММ-ДД"


def test_label_expr():
    assert label_expr("города", [col("id", "integer"), col("название_города")]) == 'r."название_города"'
    assert label_expr("сотрудники", []) == "r.фамилия || ' ' || r.имя"
    assert label_expr("x", [col("id", "integer"), col("n", "integer")]) == "r.id::text"
