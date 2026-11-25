SELECT 'app_roles' AS таблица, count(*) FROM app_roles
UNION ALL SELECT 'app_users', count(*) FROM app_users
UNION ALL SELECT 'app_menu', count(*) FROM app_menu
UNION ALL SELECT 'app_role_permissions', count(*) FROM app_role_permissions
UNION ALL SELECT 'app_documents', count(*) FROM app_documents;

SELECT r.name AS роль, m.title AS пункт,
       CASE WHEN p.can_read   THEN 'R' ELSE '-' END ||
       CASE WHEN p.can_create THEN 'W' ELSE '-' END ||
       CASE WHEN p.can_update THEN 'E' ELSE '-' END ||
       CASE WHEN p.can_delete THEN 'D' ELSE '-' END AS права
FROM app_role_permissions p
JOIN app_roles r ON r.id = p.role_id
JOIN app_menu m  ON m.id = p.menu_id
WHERE m.module NOT IN ('misc', 'help')
ORDER BY r.id, m.id;

-- ожидается ошибка permission denied
SET ROLE app_reports;
SELECT count(*) FROM app_users;
RESET ROLE;
