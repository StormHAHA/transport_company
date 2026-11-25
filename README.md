# ИС Транспортное предприятие

Веб-приложение к базе данных transport_company. Backend на Python (FastAPI), frontend на React (Vite), база PostgreSQL.

## Запуск

1. База transport_company уже создана и заполнена. Служебные таблицы и логины выполняются под postgres:

```bash
psql -h localhost -U postgres -d transport_company -f sql/01_app_tables.sql
psql -h localhost -U postgres -d transport_company -f sql/02_app_seed.sql
psql -h localhost -U postgres -d transport_company -f sql/03_app_logins.sql
psql -h localhost -U postgres -d transport_company -f sql/06_app_i18n.sql
```

Демонстрационные данные при необходимости: `sql/05_demo_data.sql`.

2. Настройки: `cp .env.example .env`, в JWT_SECRET задать случайную строку.

3. Сборка и запуск:

```bash
cd frontend && npm install && npm run build
cd ../backend && python3 -m venv .venv && .venv/bin/pip install -r requirements.txt
.venv/bin/python main.py
```

Приложение: http://localhost:8080, Swagger: http://localhost:8080/swagger

## Пользователи

| Логин | Пароль |
|---|---|
| director_ivanov | Lab5_director |
| dispatcher_kuznetsova | Lab5_dispatcher |
| mechanic_lebedev | Lab5_mechanic |
| manager_orlova | Lab5_manager |
| hr_smirnova | Lab7_hr |

## Тесты

```bash
cd backend && .venv/bin/pytest
cd frontend && npm test
```
