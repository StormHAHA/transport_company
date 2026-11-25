ALTER TABLE app_menu      ADD COLUMN IF NOT EXISTS title_en       VARCHAR(100);
ALTER TABLE app_documents ADD COLUMN IF NOT EXISTS title_en       VARCHAR(200);
ALTER TABLE app_documents ADD COLUMN IF NOT EXISTS description_en TEXT;

UPDATE app_menu m SET title_en = v.t
FROM (VALUES
    (1, 'Reference data'), (2, 'Personnel'), (3, 'Transport'), (4, 'Fleet'), (5, 'Documents'),
    (6, 'Administration'), (7, 'Misc'), (8, 'Help'), (9, 'Analytics'),

    (101, 'Departments'), (102, 'Positions'), (103, 'Professions'), (104, 'Qualifications'),
    (105, 'Specializations'), (106, 'Cities'), (107, 'Streets'), (108, 'Cargo types'),
    (109, 'Vehicle types'), (110, 'Makes'), (111, 'Driving licence categories'), (112, 'Vehicle models'),
    (113, 'Organization'),

    (201, 'Employees'), (202, 'Employment record entries'), (203, 'Driving licences'),
    (204, 'Driver licence categories'),

    (301, 'Customers'), (302, 'Contracts'), (303, 'Routes'), (304, 'Intermediate stops'),
    (305, 'Requests'), (306, 'Cargo'), (307, 'Waybills'), (308, 'Waybill inspections'),

    (401, 'Vehicles'), (402, 'Vehicle cargo assignment'),

    (501, 'Waybill'), (502, 'Customer contracts'), (503, 'Fuel consumption report'),
    (504, 'Drivers and licence categories'), (505, 'Requests by status'), (506, 'Fleet report'),
    (507, 'Vehicle matching for a request'), (508, 'Trip estimate'),

    (601, 'Role permissions'), (602, 'Roles'), (603, 'Users'), (604, 'Audit log'),

    (701, 'Settings'), (702, 'Change password'), (703, 'Log out'),

    (801, 'User manual'), (802, 'About'),

    (901, 'Dashboard')
) AS v(id, t)
WHERE m.id = v.id;

UPDATE app_documents d SET title_en = v.t, description_en = v.descr
FROM (VALUES
    ('waybill', 'Waybill',
     'Waybill details by its number. Change the number in the WHERE clause.'),
    ('customer_contracts', 'Customer contracts',
     'Contracts of one customer for a period with the total amount. Change the customer id and dates.'),
    ('fuel_report', 'Fuel consumption report',
     'Mileage, fuel used and fuel cost per vehicle for a period (cancelled waybills excluded).'),
    ('drivers_categories', 'Drivers and licence categories',
     'Employees'' driving licences and the categories they cover.'),
    ('requests_by_status', 'Requests by status',
     'Requests with the selected status (новая, в работе, выполнена, отменена), their cargo and total weight.'),
    ('fleet', 'Fleet report',
     'Fleet list: make, model, type, condition, mileage and allowed cargo types.'),
    ('vehicle_match', 'Vehicle matching for a request',
     'Serviceable vehicles allowed to carry the customer''s cargo type with enough payload. Change the cargo type and weight in the WHERE clause.'),
    ('trip_estimate', 'Trip estimate',
     'Route distance, planned fuel use and fuel cost for the selected vehicle. Change the cities, plate number and fuel price (65.00).')
) AS v(code, t, descr)
WHERE d.code = v.code;
