-- запускать под postgres после 01 и 02
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'app_backend') THEN
        CREATE ROLE app_backend LOGIN;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'app_reports') THEN
        CREATE ROLE app_reports LOGIN;
    END IF;
END $$;
ALTER ROLE app_backend PASSWORD 'app_backend_pass';
ALTER ROLE app_reports PASSWORD 'app_reports_pass';

GRANT CONNECT ON DATABASE transport_company TO app_backend, app_reports;
GRANT USAGE ON SCHEMA public TO app_backend, app_reports;

GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO app_backend;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO app_backend;

GRANT SELECT ON ALL TABLES IN SCHEMA public TO app_reports;
GRANT EXECUTE ON FUNCTION категория_расхода(NUMERIC) TO app_reports;

DO $$
DECLARE t text;
BEGIN
    FOR t IN SELECT tablename FROM pg_tables
             WHERE schemaname = 'public' AND tablename LIKE 'app\_%'
    LOOP
        EXECUTE format('REVOKE ALL ON %I FROM app_reports', t);
    END LOOP;
END $$;
