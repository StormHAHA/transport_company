-- пересоздает таблицы app_*, журнал и измененные пароли сбрасываются
DROP TABLE IF EXISTS app_audit_log, app_documents, app_role_permissions, app_menu, app_users, app_roles CASCADE;

CREATE TABLE app_roles (
    id          SERIAL PRIMARY KEY,
    name        VARCHAR(50) NOT NULL UNIQUE CHECK (btrim(name) <> ''),
    description TEXT
);

CREATE TABLE app_users (
    id            SERIAL PRIMARY KEY,
    login         VARCHAR(50) NOT NULL UNIQUE CHECK (btrim(login) <> ''),
    password_hash TEXT        NOT NULL,
    role_id       INTEGER     NOT NULL REFERENCES app_roles (id),
    full_name     VARCHAR(100),
    is_active     BOOLEAN     NOT NULL DEFAULT TRUE
);

CREATE TABLE app_menu (
    id         SERIAL PRIMARY KEY,
    parent_id  INTEGER REFERENCES app_menu (id),
    title      VARCHAR(100) NOT NULL,
    module     VARCHAR(20),
    action     VARCHAR(100),
    sort_order INTEGER NOT NULL DEFAULT 0,
    CONSTRAINT chk_menu_module CHECK (module IN ('refs', 'data', 'docs', 'analytics', 'admin', 'users', 'misc', 'help')),
    CONSTRAINT chk_menu_leaf CHECK ((module IS NULL) = (action IS NULL))
);

CREATE TABLE app_role_permissions (
    id         SERIAL PRIMARY KEY,
    role_id    INTEGER NOT NULL REFERENCES app_roles (id) ON DELETE CASCADE,
    menu_id    INTEGER NOT NULL REFERENCES app_menu (id) ON DELETE CASCADE,
    can_read   BOOLEAN NOT NULL DEFAULT FALSE,
    can_create BOOLEAN NOT NULL DEFAULT FALSE,
    can_update BOOLEAN NOT NULL DEFAULT FALSE,
    can_delete BOOLEAN NOT NULL DEFAULT FALSE,
    CONSTRAINT uq_role_menu UNIQUE (role_id, menu_id)
);

CREATE TABLE app_documents (
    code        VARCHAR(50)  PRIMARY KEY,
    title       VARCHAR(150) NOT NULL,
    description TEXT,
    sql_text    TEXT         NOT NULL
);

CREATE TABLE app_audit_log (
    id         BIGSERIAL PRIMARY KEY,
    created_at TIMESTAMP   NOT NULL DEFAULT now(),
    login      VARCHAR(50),
    action     VARCHAR(30) NOT NULL,
    object     VARCHAR(100),
    details    TEXT
);

COMMENT ON TABLE app_roles            IS 'Роли пользователей приложения';
COMMENT ON TABLE app_users            IS 'Пользователи приложения (пароль — bcrypt-хеш)';
COMMENT ON TABLE app_menu             IS 'Структура меню приложения';
COMMENT ON TABLE app_role_permissions IS 'Права ролей на пункты меню (R/W/E/D)';
COMMENT ON TABLE app_documents        IS 'Выходные документы (готовые запросы)';
COMMENT ON TABLE app_audit_log        IS 'Журнал действий пользователей';
