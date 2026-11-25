import re
from pathlib import Path

import db
from i18n import EN, lang_of, tr

ROOT = Path(__file__).resolve().parents[1]
CALL = re.compile(r'(?:bad_input|not_found|conflict|unauthorized|error_response\(request,)\(?\s*f?"([^"]+)"')


def messages_in_code():
    found = set()
    for path in list(ROOT.glob("*.py")) + list(ROOT.glob("routers/*.py")):
        if path.name == "i18n.py":
            continue
        text = path.read_text(encoding="utf-8")
        found.update(re.sub(r"\{[^}]*\}", "x", m.group(1)) for m in CALL.finditer(text))
        found.update(re.findall(r'return "([А-Я][^"]+)"', text))
    found.update(db.CHECK_MESSAGES.values())
    found.update(["Требуется вход", "Недостаточно прав"])
    return found


def test_every_message_translated():
    missing = [m for m in messages_in_code() if tr(m, "en") == m and m != "Ошибка запроса: "]
    assert missing == []


def test_patterns():
    assert tr("Не длиннее 100 символов", "en") == "No longer than 100 characters"
    assert tr("Нельзя удалить: на запись ссылаются другие таблицы (маршруты)", "en") == \
        "Cannot delete: the record is referenced by other tables (маршруты)"
    assert tr("Недостаточно прав", "ru") == "Недостаточно прав"


def test_lang_header():
    assert lang_of("en") == "en"
    assert lang_of("en-US,en;q=0.9") == "en"
    assert lang_of("ru") == "ru"
    assert lang_of(None) == "ru"
    assert len(EN) > 40
