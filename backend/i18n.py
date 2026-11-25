import re

from fastapi import Header

LANGS = ("ru", "en")


def get_lang(accept_language: str | None = Header(default=None)) -> str:
    return lang_of(accept_language)


def lang_of(header: str | None) -> str:
    return "en" if header and header.strip().lower().startswith("en") else "ru"


EN = {
    "Требуется вход": "Please log in",
    "Неверный логин или пароль": "Invalid login or password",
    "Введите логин и пароль": "Enter login and password",
    "Недостаточно прав": "Insufficient permissions",
    "Заполните все поля": "Fill in all fields",
    "Старый пароль неверен": "Old password is incorrect",
    "Новый пароль — не короче 6 символов": "New password must be at least 6 characters",
    "Новый пароль совпадает со старым": "New password is the same as the old one",
    "Пароль — не короче 6 символов": "Password must be at least 6 characters",
    "Логин: 3–50 латинских букв, цифр или знаков _ . -": "Login: 3–50 Latin letters, digits or _ . -",
    "Нельзя удалить самого себя": "You cannot delete yourself",
    "Нельзя заблокировать самого себя": "You cannot block yourself",
    "Пользователь не найден": "User not found",
    "Обязательное поле": "Required field",
    "Неизвестное поле": "Unknown field",
    "Неверное значение": "Invalid value",
    "Нет данных для сохранения": "Nothing to save",
    "Ожидается число": "A number is expected",
    "Дата в формате ГГГГ-ММ-ДД": "Date must be YYYY-MM-DD",
    "Запись не найдена": "Record not found",
    "Столбец не является внешним ключом": "The column is not a foreign key",
    "Указана несуществующая связанная запись": "The referenced record does not exist",
    "Документ не найден": "Document not found",
    "Введите запрос": "Enter a query",
    "Запрос не возвращает данных": "The query returns no data",
    "Начало периода позже конца": "Period start is after period end",
    "Неверный формат запроса": "Invalid request format",
    "Ошибка сервера": "Server error",
    "Нет такого адреса API": "No such API endpoint",
    "Госномер в формате А123ВС54 (буквы А,В,Е,К,М,Н,О,Р,С,Т,У,Х)":
        "Plate number format А123ВС54 (Cyrillic letters А,В,Е,К,М,Н,О,Р,С,Т,У,Х)",
    "ИНН — 10 или 12 цифр": "INN must be 10 or 12 digits",
    "ОГРН — 13 или 15 цифр": "OGRN must be 13 or 15 digits",
    "СНИЛС в формате 123-456-789 01": "SNILS format 123-456-789 01",
    "Пол — М или Ж": "Sex must be М or Ж",
    "Дата окончания не раньше даты заключения": "End date must not be before the signing date",
    "Сумма договора должна быть больше 0": "Contract amount must be greater than 0",
    "Телефон в формате +7 913 000-00-00": "Phone format +7 913 000-00-00",
    "Электронная почта в формате name@domain.ru": "E-mail format name@domain.ru",
    "Город начала и город конца маршрута должны различаться": "Start and end cities of a route must differ",
    "Код ОКПДТР — ровно 5 цифр": "OKPDTR code must be exactly 5 digits",
    "Серия удостоверения — 4 цифры": "Licence series must be 4 digits",
    "Номер удостоверения — 6 цифр": "Licence number must be 6 digits",
    "Укажите номер кузова или номер шасси": "Enter the body number or the chassis number",
    "Закрытый путевой лист должен содержать время возврата и одометр при возврате":
        "A closed waybill must have the return time and return odometer",
    "Дата техосмотра указывается вместе с отметкой и не позже выезда":
        "Inspection time goes with the inspection mark and not after departure",
    "Дата медосмотра указывается вместе с отметкой и не позже выезда":
        "Medical check time goes with the check mark and not after departure",
    "Время возврата должно быть позже времени выезда": "Return time must be after departure time",
    "Одометр при возврате не меньше одометра при выезде": "Return odometer must not be less than departure odometer",
    "Причина увольнения указывается только (и обязательно) при увольнении":
        "Dismissal reason is required for dismissal and only for it",
}

EN_PATTERNS = [
    (r"Не длиннее (\d+) символов", "No longer than {0} characters"),
    (r"Запись с таким значением уже существует \((.*)\)", "A record with this value already exists ({0})"),
    (r"Нельзя удалить: на запись ссылаются другие таблицы \((.*)\)", "Cannot delete: the record is referenced by other tables ({0})"),
    (r"Значение не прошло проверку (.*)", "The value failed check {0}"),
    (r"Не заполнено обязательное поле (.*)", "Required field is empty: {0}"),
    (r"Неверный формат данных: (.*)", "Invalid data format: {0}"),
    (r"Ошибка запроса: (.*)", "Query error: {0}"),
]
EN_PATTERNS = [(re.compile("^" + p + "$", re.S), t) for p, t in EN_PATTERNS]


def tr(message: str, lang: str) -> str:
    if lang != "en" or not message:
        return message
    if message in EN:
        return EN[message]
    for rx, template in EN_PATTERNS:
        m = rx.match(message)
        if m:
            return template.format(*m.groups())
    return message
