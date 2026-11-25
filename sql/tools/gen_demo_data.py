import math
import random
from datetime import date, datetime, timedelta

rnd = random.Random(2026)
TODAY = date(2026, 11, 24)
out = []


def sql_value(v):
    if v is None:
        return "NULL"
    if isinstance(v, bool):
        return "TRUE" if v else "FALSE"
    if isinstance(v, (int, float)):
        return str(v)
    if isinstance(v, datetime):
        return f"'{v:%Y-%m-%d %H:%M}'"
    if isinstance(v, date):
        return f"'{v.isoformat()}'"
    return "'" + str(v).replace("'", "''") + "'"


def insert(table, columns, rows):
    out.append(f"\n-- {table}: {len(rows)} строк")
    out.append(f'INSERT INTO "{table}" ({", ".join(columns)}) VALUES')
    out.append(",\n".join("    (" + ", ".join(sql_value(v) for v in r) + ")" for r in rows) + ";")


CITIES = [
    ("Новосибирск", 55.03, 82.92), ("Барнаул", 53.35, 83.78), ("Кемерово", 55.35, 86.09), ("Томск", 56.48, 84.95),
    ("Омск", 54.99, 73.37), ("Красноярск", 56.01, 92.87), ("Тюмень", 57.15, 65.53), ("Екатеринбург", 56.84, 60.61),
    ("Иркутск", 52.29, 104.28), ("Новокузнецк", 53.76, 87.11), ("Бийск", 52.54, 85.21), ("Бердск", 54.76, 83.11),
    ("Искитим", 54.64, 83.31), ("Куйбышев", 55.45, 78.31), ("Татарск", 55.21, 75.97), ("Карасук", 53.73, 78.04),
    ("Рубцовск", 51.50, 81.21), ("Камень-на-Оби", 53.79, 81.35), ("Славгород", 52.99, 78.65), ("Горно-Алтайск", 51.96, 85.96),
    ("Юрга", 55.71, 84.89), ("Анжеро-Судженск", 56.08, 86.04), ("Мариинск", 56.21, 87.75), ("Белово", 54.42, 86.30),
    ("Ленинск-Кузнецкий", 54.66, 86.17), ("Прокопьевск", 53.89, 86.75), ("Междуреченск", 53.69, 88.06), ("Северск", 56.60, 84.88),
    ("Асино", 56.99, 86.15), ("Колпашево", 58.31, 82.90), ("Ачинск", 56.27, 90.50), ("Канск", 56.21, 95.72),
    ("Абакан", 53.72, 91.44), ("Минусинск", 53.71, 91.69), ("Кызыл", 51.72, 94.45), ("Тайшет", 55.94, 98.00),
    ("Братск", 56.15, 101.63), ("Ангарск", 52.54, 103.89), ("Улан-Удэ", 51.83, 107.58), ("Чита", 52.03, 113.50),
    ("Тобольск", 58.20, 68.25), ("Ишим", 56.11, 69.49), ("Курган", 55.44, 65.34), ("Челябинск", 55.16, 61.40),
    ("Тара", 56.90, 74.37), ("Исилькуль", 54.91, 71.27), ("Сургут", 61.25, 73.40), ("Нижневартовск", 60.94, 76.57),
    ("Ханты-Мансийск", 61.00, 69.02), ("Пермь", 58.01, 56.23),
]
STREETS = [
    "проспект Карла Маркса", "улица Ленина", "Красный проспект", "улица Немировича-Данченко", "улица Советская",
    "улица Гагарина", "улица Кирова", "Комсомольский проспект", "улица Мира", "улица Заводская",
    "улица Пушкина", "улица Лермонтова", "улица Чехова", "улица Горького", "улица Мичурина",
    "улица Фрунзе", "улица Дзержинского", "улица Свердлова", "улица Калинина", "улица Космонавтов",
    "улица Победы", "улица Молодёжная", "улица Садовая", "улица Лесная", "улица Октябрьская",
    "улица Первомайская", "улица Строителей", "улица Северная", "улица Южная", "улица Школьная",
    "улица Набережная", "улица Шевченко", "улица Некрасова", "улица Гоголя", "улица Есенина",
    "улица Титова", "улица Королёва", "улица Жуковского", "улица Менделеева", "улица Ломоносова",
    "проспект Дзержинского", "проспект Строителей", "проспект Ленина", "Октябрьский проспект", "Ленинградская улица",
    "Новосибирская улица", "Сибирская улица", "Алтайская улица", "Кузнецкий проспект", "Вокзальная магистраль",
]
DEPARTMENTS = ["Администрация", "Отдел кадров", "Диспетчерская служба", "Автоколонна №1", "Автоколонна №2",
               "Ремонтная мастерская", "Бухгалтерия", "Склад", "Служба безопасности", "Медпункт",
               "Автоколонна №3", "Отдел продаж", "Отдел логистики", "Служба технического контроля"]
POSITIONS = [("21262", "Генеральный директор"), ("24060", "Менеджер по продажам"), ("20063", "Диспетчер автомобильного транспорта"),
             ("11442", "Водитель автомобиля"), ("18511", "Слесарь по ремонту автомобилей"), ("26541", "Специалист по кадрам"),
             ("10130", "Бухгалтер"), ("23178", "Механик гаража"), ("20463", "Врач-терапевт"), ("19857", "Экспедитор")]
PROFESSIONS = ["Водитель", "Автомеханик", "Диспетчер", "Менеджер", "Бухгалтер", "Кадровик", "Экспедитор", "Слесарь", "Врач", "Охранник"]
QUALIFICATIONS = ["Водитель 1 класса", "Водитель 2 класса", "Водитель 3 класса", "Слесарь 4 разряда", "Слесарь 5 разряда",
                  "Слесарь 6 разряда", "Диспетчер 1 категории", "Бухгалтер-ревизор", "Механик 2 класса", "Экспедитор 1 категории"]
SPECIALIZATIONS = ["Междугородние грузоперевозки", "Ремонт ходовой части", "Кадровое делопроизводство", "Перевозка опасных грузов",
                   "Рефрижераторные перевозки", "Диагностика двигателей", "Складская логистика", "Налоговый учёт",
                   "Предрейсовые осмотры", "Городские перевозки"]
VEHICLE_TYPES = ["Седельный тягач", "Бортовой грузовик", "Фургон", "Рефрижератор", "Самосвал", "Цистерна", "Автовоз",
                 "Тентованный грузовик", "Контейнеровоз", "Эвакуатор"]
CARGO_TYPES = ["Продукты питания", "Стройматериалы", "Оборудование", "Опасные грузы", "Скоропортящиеся продукты", "Автозапчасти",
               "Мебель", "Металлопрокат", "Сыпучие грузы", "Бытовая техника", "Зерно", "Лесоматериалы", "Химическая продукция",
               "Бумага и картон", "Текстиль"]
LICENSE_CATEGORIES = ["A", "B", "BE", "C", "C1", "CE", "C1E", "D", "D1", "DE", "M", "A1", "B1", "D1E", "Tm", "Tb"]
BRANDS = ["КАМАЗ", "ГАЗ", "MAN", "Volvo", "Scania", "МАЗ", "Mercedes-Benz", "DAF", "Isuzu", "Hyundai",
          "Iveco", "Shacman", "Sitrak", "Урал", "Howo"]
MODELS = [
    ("КАМАЗ-5490", "КАМАЗ", 600, 20000, 32.5, "tractor"), ("ГАЗель NEXT", "ГАЗ", 64, 1500, 13.0, "light"),
    ("MAN TGS 18.400", "MAN", 400, 18000, 30.0, "tractor"), ("Volvo FH 460", "Volvo", 700, 24000, 31.0, "tractor"),
    ("Scania R450", "Scania", 650, 25000, 29.5, "tractor"), ("МАЗ-6430", "МАЗ", 500, 20000, 28.0, "tractor"),
    ("Actros 1845", "Mercedes-Benz", 540, 24000, 27.5, "tractor"), ("DAF XF 480", "DAF", 600, 25000, 28.5, "tractor"),
    ("Isuzu NQR 75", "Isuzu", 100, 4500, 14.5, "light"), ("Hyundai HD78", "Hyundai", 100, 4000, 15.0, "light"),
    ("КАМАЗ-65115", "КАМАЗ", 350, 15000, 34.0, "dump"), ("КАМАЗ-43118", "КАМАЗ", 350, 10000, 30.0, "truck"),
    ("КАМАЗ-4308", "КАМАЗ", 210, 5500, 22.0, "truck"), ("КАМАЗ-65207", "КАМАЗ", 500, 20000, 33.0, "tractor"),
    ("КАМАЗ-6520", "КАМАЗ", 350, 20000, 38.0, "dump"), ("ГАЗон NEXT", "ГАЗ", 125, 5000, 19.0, "truck"),
    ("ГАЗель Бизнес", "ГАЗ", 64, 1500, 14.0, "light"), ("Садко NEXT", "ГАЗ", 105, 2500, 18.0, "truck"),
    ("MAN TGX 18.510", "MAN", 600, 24000, 29.0, "tractor"), ("MAN TGL 12.250", "MAN", 150, 6500, 20.0, "truck"),
    ("MAN TGM 18.290", "MAN", 250, 10000, 24.0, "truck"), ("Volvo FM 420", "Volvo", 500, 20000, 30.5, "tractor"),
    ("Volvo FMX 500", "Volvo", 400, 25000, 36.0, "dump"), ("Volvo FL 280", "Volvo", 200, 9000, 22.0, "truck"),
    ("Scania S500", "Scania", 700, 25000, 28.5, "tractor"), ("Scania P360", "Scania", 400, 12000, 26.0, "truck"),
    ("Scania G410", "Scania", 600, 22000, 30.0, "tractor"), ("МАЗ-5440", "МАЗ", 500, 18000, 29.0, "tractor"),
    ("МАЗ-6501", "МАЗ", 350, 20000, 37.0, "dump"), ("МАЗ-4371", "МАЗ", 130, 5000, 18.5, "truck"),
    ("Arocs 3342", "Mercedes-Benz", 400, 20000, 35.0, "dump"), ("Atego 1224", "Mercedes-Benz", 200, 6500, 19.5, "truck"),
    ("Axor 1840", "Mercedes-Benz", 500, 20000, 29.0, "tractor"), ("DAF CF 85", "DAF", 500, 20000, 30.0, "tractor"),
    ("DAF LF 55", "DAF", 200, 8000, 21.0, "truck"), ("Isuzu ELF 3.5", "Isuzu", 75, 1800, 12.0, "light"),
    ("Isuzu NPR 75", "Isuzu", 100, 3500, 14.0, "light"), ("Isuzu FVR 34", "Isuzu", 200, 9000, 22.5, "truck"),
    ("Hyundai HD120", "Hyundai", 200, 7000, 20.0, "truck"), ("Hyundai Xcient", "Hyundai", 500, 22000, 31.5, "tractor"),
    ("Iveco S-Way", "Iveco", 600, 24000, 29.0, "tractor"), ("Iveco Eurocargo", "Iveco", 200, 8000, 20.5, "truck"),
    ("Shacman X3000", "Shacman", 500, 25000, 35.0, "dump"), ("Shacman X6000", "Shacman", 700, 25000, 31.0, "tractor"),
    ("Sitrak C7H", "Sitrak", 600, 25000, 30.5, "tractor"), ("Урал-4320", "Урал", 300, 7000, 33.0, "truck"),
    ("Урал NEXT", "Урал", 300, 10000, 31.0, "dump"), ("Howo T5G", "Howo", 400, 12000, 27.0, "truck"),
    ("Howo TX", "Howo", 500, 25000, 34.0, "dump"), ("КАМАЗ-54901", "КАМАЗ", 600, 20000, 31.5, "tractor"),
]
TYPES_BY_CLASS = {
    "tractor": ["Седельный тягач", "Рефрижератор", "Цистерна", "Автовоз", "Контейнеровоз", "Тентованный грузовик"],
    "truck": ["Бортовой грузовик", "Фургон", "Тентованный грузовик", "Рефрижератор", "Эвакуатор"],
    "light": ["Фургон", "Бортовой грузовик", "Рефрижератор"],
    "dump": ["Самосвал"],
}
CARGO_BY_TYPE = {
    "Седельный тягач": ["Стройматериалы", "Оборудование", "Металлопрокат", "Мебель", "Бытовая техника", "Продукты питания", "Лесоматериалы"],
    "Бортовой грузовик": ["Стройматериалы", "Металлопрокат", "Оборудование", "Лесоматериалы"],
    "Фургон": ["Продукты питания", "Мебель", "Бытовая техника", "Автозапчасти", "Текстиль"],
    "Рефрижератор": ["Продукты питания", "Скоропортящиеся продукты"],
    "Самосвал": ["Сыпучие грузы", "Стройматериалы", "Зерно"],
    "Цистерна": ["Опасные грузы", "Химическая продукция"],
    "Автовоз": ["Оборудование"],
    "Тентованный грузовик": ["Продукты питания", "Мебель", "Бытовая техника", "Автозапчасти", "Бумага и картон", "Текстиль", "Оборудование"],
    "Контейнеровоз": ["Оборудование", "Бытовая техника", "Мебель", "Бумага и картон"],
    "Эвакуатор": ["Оборудование"],
}
CARGO_NAMES = {
    "Продукты питания": ["Мука пшеничная в мешках", "Крупа гречневая", "Сахар-песок", "Макаронные изделия", "Консервы овощные", "Подсолнечное масло"],
    "Стройматериалы": ["Цемент М500 в мешках", "Кирпич облицовочный", "Гипсокартон", "Сухие смеси", "Утеплитель минеральный"],
    "Оборудование": ["Станок токарный", "Генератор дизельный", "Насосное оборудование", "Компрессор винтовой", "Электрощитовое оборудование"],
    "Опасные грузы": ["Дизельное топливо", "Газ сжиженный", "Растворитель"],
    "Скоропортящиеся продукты": ["Молочная продукция", "Мясо охлаждённое", "Рыба мороженая", "Овощи свежие", "Фрукты"],
    "Автозапчасти": ["Шины грузовые", "Аккумуляторы", "Фильтры и расходники", "Тормозные колодки"],
    "Мебель": ["Офисная мебель", "Кухонные гарнитуры", "Мягкая мебель", "Шкафы-купе"],
    "Металлопрокат": ["Арматура А500", "Труба профильная", "Лист стальной", "Швеллер"],
    "Сыпучие грузы": ["Песок строительный", "Щебень гранитный", "Уголь каменный"],
    "Бытовая техника": ["Холодильники", "Стиральные машины", "Телевизоры", "Кондиционеры"],
    "Зерно": ["Пшеница продовольственная", "Ячмень фуражный", "Овёс"],
    "Лесоматериалы": ["Брус обрезной", "Доска сосновая", "Фанера"],
    "Химическая продукция": ["Удобрения жидкие", "Кислота серная техническая"],
    "Бумага и картон": ["Картон гофрированный", "Бумага офисная", "Бумага газетная в рулонах"],
    "Текстиль": ["Ткани хлопковые", "Спецодежда", "Постельное бельё"],
}
COLORS = ["Белый", "Синий", "Красный", "Оранжевый", "Серебристый", "Серый", "Зелёный", "Жёлтый", "Чёрный", "Голубой"]


MALE_SURNAMES = ["Иванов", "Кузнецов", "Сидоров", "Морозов", "Волков", "Петренко", "Громов", "Лебедев", "Орлов", "Новиков",
                 "Фёдоров", "Белов", "Смирнов", "Попов", "Соколов", "Михайлов", "Васильев", "Зайцев", "Павлов", "Семёнов",
                 "Голубев", "Виноградов", "Богданов", "Воробьёв", "Тарасов", "Белоусов", "Комаров", "Киселёв", "Макаров", "Андреев",
                 "Ковалёв", "Ильин", "Гусев", "Титов", "Кузьмин", "Кудрявцев", "Баранов", "Куликов", "Алексеев", "Степанов",
                 "Яковлев", "Сорокин", "Сергеев", "Романов", "Захаров", "Борисов", "Королёв", "Герасимов", "Пономарёв", "Григорьев"]
MALE_NAMES = ["Сергей", "Алексей", "Дмитрий", "Николай", "Виктор", "Артём", "Игорь", "Максим", "Павел", "Роман",
              "Станислав", "Андрей", "Владимир", "Евгений", "Михаил", "Олег", "Юрий", "Константин", "Денис", "Иван"]
FEMALE_NAMES = ["Анна", "Ольга", "Елена", "Татьяна", "Наталья", "Ирина", "Светлана", "Марина", "Юлия", "Екатерина"]
FATHERS = ["Петр", "Иван", "Николай", "Андрей", "Сергей", "Александр", "Олег", "Юрий", "Дмитрий", "Евгений", "Виктор", "Михаил"]


def patronymic(father, female):
    stem = {"Петр": "Петров", "Иван": "Иванов", "Николай": "Николаев", "Андрей": "Андреев", "Сергей": "Сергеев",
            "Александр": "Александров", "Олег": "Олегов", "Юрий": "Юрьев", "Дмитрий": "Дмитриев", "Евгений": "Евгеньев",
            "Виктор": "Викторов", "Михаил": "Михайлов"}[father]
    return stem + ("на" if female else "ич")


def female_surname(s):
    return s + "а" if s.endswith(("ов", "ев", "ёв", "ин")) else s


def snils(n):
    digits = f"{n:09d}"
    total = sum(int(d) * (9 - i) for i, d in enumerate(digits))
    if total > 101:
        total %= 101
    check = 0 if total in (100, 101) else total
    return f"{digits[:3]}-{digits[3:6]}-{digits[6:]} {check:02d}"


def inn10(region):
    body = region + "".join(str(rnd.randint(0, 9)) for _ in range(7))
    weights = [2, 4, 10, 3, 5, 9, 4, 6, 8]
    check = sum(int(d) * w for d, w in zip(body, weights)) % 11 % 10
    return body + str(check)


def inn12(region):
    body = region + "".join(str(rnd.randint(0, 9)) for _ in range(8))
    w1 = [7, 2, 4, 10, 3, 5, 9, 4, 6, 8]
    c1 = sum(int(d) * w for d, w in zip(body, w1)) % 11 % 10
    body += str(c1)
    w2 = [3, 7, 2, 4, 10, 3, 5, 9, 4, 6, 8]
    c2 = sum(int(d) * w for d, w in zip(body, w2)) % 11 % 10
    return body + str(c2)


def distance_km(a, b):
    (_, la1, lo1), (_, la2, lo2) = CITIES[a], CITIES[b]
    p1, p2 = math.radians(la1), math.radians(la2)
    dp, dl = p2 - p1, math.radians(lo2 - lo1)
    h = math.sin(dp / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(dl / 2) ** 2
    km = 2 * 6371 * math.asin(math.sqrt(h)) * 1.25
    return max(5, round(km / 5) * 5)


out.append("-- Демонстрационные данные, файл создан sql/tools/gen_demo_data.py")
out.append("BEGIN;")
out.append("TRUNCATE контроль_путевых_листов, путевые_листы, грузы, заявки, промежуточные_пункты, маршруты, договоры, заказчики,"
           " категории_прав_водителя, водительские_права, записи_трудовой_книжки, сотрудники, назначение_автомобилей, автомобили,"
           " модели_автомобилей, марки, типы_тс, типы_грузов, категории_водительских_прав, организация, специализации, квалификации,"
           " профессии, должности, подразделения, улицы, города RESTART IDENTITY CASCADE;")

idx = lambda lst: {v: i + 1 for i, v in enumerate(lst)}

insert("города", ["id", "название_города"], [(i + 1, c[0]) for i, c in enumerate(CITIES)])
insert("улицы", ["id", "название_улицы"], [(i + 1, s) for i, s in enumerate(STREETS)])
insert("подразделения", ["id", "название_подразделения"], [(i + 1, s) for i, s in enumerate(DEPARTMENTS)])
insert("должности", ["id", "код_окпдтр", "наименование_должности"], [(i + 1, c, n) for i, (c, n) in enumerate(POSITIONS)])
insert("профессии", ["id", "название_профессии"], [(i + 1, s) for i, s in enumerate(PROFESSIONS)])
insert("квалификации", ["id", "название_квалификации"], [(i + 1, s) for i, s in enumerate(QUALIFICATIONS)])
insert("специализации", ["id", "название_специализации"], [(i + 1, s) for i, s in enumerate(SPECIALIZATIONS)])
insert("типы_тс", ["id", "название_типа_тс"], [(i + 1, s) for i, s in enumerate(VEHICLE_TYPES)])
insert("типы_грузов", ["id", "название_типа_груза"], [(i + 1, s) for i, s in enumerate(CARGO_TYPES)])
insert("категории_водительских_прав", ["id", "название_категории"], [(i + 1, s) for i, s in enumerate(LICENSE_CATEGORIES)])
insert("марки", ["id", "название_марки"], [(i + 1, s) for i, s in enumerate(BRANDS)])
insert("модели_автомобилей", ["id", "наименование_модели", "емкость_бака_л", "грузоподъемность_кг", "средний_расход_л_100км"],
       [(i + 1, m[0], m[2], m[3], m[4]) for i, m in enumerate(MODELS)])
insert("организация", ["id", "наименование", "инн", "огрн"], [
    (1, "ООО «СибТрансЛогистик»", "5401123456", "1025401234567"), (2, "ООО «СибТрансЛогистик-Юг»", "5401123457", "1025401234568"),
    (3, "АО «Алтайавтотранс»", "2223334445", "1022201234569"), (4, "ООО «КузбассГруз»", "4205334466", "1024200123456"),
    (5, "ООО «ТомичТранс»", "7017445577", "1027000123457"), (6, "АО «Омскавтогруз»", "5503556688", "1025500123458"),
    (7, "ООО «Енисей-Транс»", "2463667799", "1022400123459"), (8, "ООО «Урал-Карго»", "6671778800", "1026600123460"),
    (9, "ООО «Байкал-Логистик»", "3811889911", "1023800123461"), (10, "ИП Громов Олег Викторович", "540123456789", "304540123400012"),
])
CITY, CARGO, VTYPE, BRAND, CAT = idx([c[0] for c in CITIES]), idx(CARGO_TYPES), idx(VEHICLE_TYPES), idx(BRANDS), idx(LICENSE_CATEGORIES)

JOBS = [
    ("director",   ["Администрация"], 1, 4, [None], [None], 1, 0.0),
    ("manager",    ["Отдел продаж"], 2, 4, [None], [7], 6, 0.6),
    ("dispatcher", ["Диспетчерская служба"], 3, 3, [7], [1, 10], 6, 0.5),
    ("driver",     ["Автоколонна №1", "Автоколонна №2", "Автоколонна №3"], 4, 1, [1, 2, 3], [1, 4, 5, 10], 42, 0.0),
    ("mechanic",   ["Ремонтная мастерская", "Служба технического контроля"], 5, 8, [4, 5, 6], [2, 6], 6, 0.0),
    ("garage",     ["Ремонтная мастерская"], 8, 2, [9], [6], 2, 0.0),
    ("hr",         ["Отдел кадров"], 6, 6, [None], [3], 2, 1.0),
    ("accountant", ["Бухгалтерия"], 7, 5, [8, None], [8], 3, 0.7),
    ("doctor",     ["Медпункт"], 9, 9, [None], [9], 2, 0.5),
    ("forwarder",  ["Склад", "Отдел логистики"], 10, 7, [10], [7], 3, 0.0),
]
DEP = idx(DEPARTMENTS)
employees, records, staff_by_job = [], [], {}
surnames = rnd.sample(MALE_SURNAMES, len(MALE_SURNAMES)) * 2
snils_used = set()
emp_id = 0
for job, deps, pos, prof, quals, specs, count, female_share in JOBS:
    for _ in range(count):
        emp_id += 1
        female = rnd.random() < female_share
        surname = surnames[emp_id - 1]
        if female:
            surname, first = female_surname(surname), rnd.choice(FEMALE_NAMES)
        else:
            first = rnd.choice(MALE_NAMES)
        birth = date(rnd.randint(1965, 2000), rnd.randint(1, 12), rnd.randint(1, 28))
        age = (TODAY - birth).days // 365
        stazh = max(1, min(age - 19, rnd.randint(2, 35)))
        while (n := rnd.randint(100_000_000, 999_999_999)) in snils_used:
            pass
        snils_used.add(n)
        city = 1 if rnd.random() < 0.75 else rnd.choice([12, 13, 2, 3, 4])
        house = str(rnd.randint(1, 150)) + ("" if rnd.random() < 0.85 else rnd.choice(["а", "б", "/2"]))
        employees.append((emp_id, surname, first, patronymic(rnd.choice(FATHERS), female), "Ж" if female else "М", birth,
                          city, rnd.randint(1, len(STREETS)), house, snils(n), stazh))
        staff_by_job.setdefault(job, []).append(emp_id)

        hired = date(rnd.randint(2015, 2024), rnd.randint(1, 12), rnd.randint(1, 28))
        dep = DEP[rnd.choice(deps)]
        q = rnd.choice(quals)
        spec = rnd.choice(specs)
        order_no = len(records) + 1
        records.append([emp_id, dep, pos, prof, q, spec, "прием", hired, "Приказ о приёме (Т-1)", f"{order_no}-к",
                        hired - timedelta(days=rnd.randint(0, 5)), None])
        if job == "driver" and rnd.random() < 0.35:
            moved = hired + timedelta(days=rnd.randint(200, 900))
            if moved < TODAY:
                q2 = max(1, (q or 3) - 1)
                records.append([emp_id, DEP[rnd.choice(deps)], pos, prof, q2, spec, "перевод", moved,
                                "Приказ о переводе (Т-5)", f"{len(records) + 1}-к", moved - timedelta(days=rnd.randint(0, 3)), None])
insert("сотрудники", ["id", "фамилия", "имя", "отчество", "пол", "дата_рождения", "id_город", "id_улица", "номер_дома", "снилс",
                      "общий_трудовой_стаж"], employees)

fired = {}
for emp in rnd.sample(staff_by_job["driver"][-12:], 4):
    when = date(2026, rnd.randint(3, 9), rnd.randint(1, 28))
    fired[emp] = when
    last = max((r for r in records if r[0] == emp), key=lambda r: r[7])
    when = max(when, last[7] + timedelta(days=30))
    records.append([emp, last[1], last[2], last[3], last[4], last[5], "увольнение", when,
                    "Приказ о прекращении трудового договора (Т-8)", f"{len(records) + 1}-у",
                    when - timedelta(days=rnd.randint(0, 3)), rnd.choice(["По собственному желанию (п. 3 ч. 1 ст. 77 ТК РФ)",
                                                                           "По соглашению сторон (п. 1 ч. 1 ст. 77 ТК РФ)"])])
records.sort(key=lambda r: (r[7], r[0]))
insert("записи_трудовой_книжки", ["id", "id_сотрудник", "id_подразделение", "id_должность", "id_профессия", "id_квалификация",
                                  "id_специализация", "вид_мероприятия", "дата_мероприятия", "вид_документа_основания",
                                  "номер_документа_основания", "дата_документа_основания", "причина_увольнения"],
       [(i + 1, *r) for i, r in enumerate(records)])

licenses, license_cats, license_of = [], [], {}
for emp in staff_by_job["driver"] + staff_by_job["mechanic"][:2] + staff_by_job["forwarder"][:1]:
    lid = len(licenses) + 1
    birth = employees[emp - 1][5]
    issued = date(rnd.randint(max(birth.year + 19, 2015), 2025), rnd.randint(1, 12), rnd.randint(1, 28))
    licenses.append((lid, emp, f"{rnd.randint(5400, 5499):04d}", f"{rnd.randint(100000, 999999):06d}", issued))
    license_of[emp] = lid
    cats = ["B", "C"] + (["CE"] if emp in staff_by_job["driver"] and rnd.random() < 0.8 else []) + \
           (["C1", "C1E"] if rnd.random() < 0.3 else []) + (["D"] if rnd.random() < 0.1 else [])
    license_cats += [(lid, CAT[c]) for c in cats]
insert("водительские_права", ["id", "id_сотрудник", "серия", "номер", "дата_выдачи"], licenses)
insert("категории_прав_водителя", ["id", "id_водительские_права", "id_категория"],
       [(i + 1, *c) for i, c in enumerate(license_cats)])
has_ce = {lid for lid, cat in license_cats if cat == CAT["CE"]}

REGIONS = ["154", "54", "54", "154", "42", "22", "70", "55", "124", "72"]
LETTERS = "АВЕКМНОРСТУХ"
cars, car_cargo, plates = [], [], set()
first = ("А123ВС154", 1, "Седельный тягач", "Оранжевый", date(2021, 5, 20))
for cid in range(1, 56):
    if cid == 1:
        plate, model_id, vtype, color, released = first
    else:
        model_id = rnd.randint(1, len(MODELS))
        vtype = rnd.choice(TYPES_BY_CLASS[MODELS[model_id - 1][5]])
        color = rnd.choice(COLORS)
        released = date(rnd.randint(2012, 2025), rnd.randint(1, 12), rnd.randint(1, 28))
        while (plate := rnd.choice(LETTERS) + f"{rnd.randint(1, 999):03d}" + rnd.choice(LETTERS) + rnd.choice(LETTERS)
               + rnd.choice(REGIONS)) in plates:
            pass
    plates.add(plate)
    model = MODELS[model_id - 1]
    overhaul = None
    if released.year <= 2019 and rnd.random() < 0.6:
        overhaul = date(rnd.randint(released.year + 4, 2026), rnd.randint(1, 10), rnd.randint(1, 28))
        overhaul = max(overhaul, released + timedelta(days=365))
    state = "исправен" if cid == 1 else rnd.choices(["исправен", "в ремонте", "неисправен", "списан"], [85, 7, 4, 4])[0]
    years = (TODAY - released).days / 365
    base_mileage = int(years * rnd.randint(60000, 110000) * (0.5 if model[5] == "light" else 1))
    vin = f"X{rnd.choice(['TC', '89', 'MA', 'LV', 'YS'])}{rnd.randint(10_000_000, 99_999_999)}{rnd.randint(1000, 9999)}"
    body = None if model[5] in ("tractor", "dump") else f"{rnd.randint(1_000_000, 9_999_999)}"
    cars.append([cid, BRAND[model[1]], model_id, VTYPE[vtype], color, f"{rnd.randint(100, 999)}.{rnd.randint(100, 999)}-{rnd.randint(1000000, 9999999)}",
                 plate, body, vin, released, base_mileage, f"ИНВ-{cid:04d}", overhaul, state])
    allowed = CARGO_BY_TYPE[vtype]
    chosen = allowed if len(allowed) <= 3 else rnd.sample(allowed, rnd.randint(2, 4))
    if cid == 1:
        chosen = ["Продукты питания", "Стройматериалы", "Оборудование"]
    car_cargo += [(cid, CARGO[c]) for c in chosen]

routes, route_ids = [], {}
pairs = [(0, 5)]
hub_targets = [1, 2, 3, 4, 6, 7, 8, 9, 10, 11, 12, 13, 14, 16, 19, 20, 23, 25, 27, 30, 32, 42, 43]
pairs += [(0, t) for t in hub_targets]
pairs += [(t, 0) for t in [1, 2, 3, 4, 5, 9]]
pairs += [(2, 9), (5, 8), (4, 6), (6, 7), (9, 26), (5, 32), (8, 38), (1, 16), (3, 23), (4, 44), (7, 43), (5, 30), (2, 25),
          (8, 36), (6, 40), (1, 19), (5, 31), (4, 45), (9, 24), (3, 21), (7, 49), (6, 46)]
for a, b in pairs:
    rid = len(routes) + 1
    routes.append((rid, a + 1, b + 1, distance_km(a, b)))
    route_ids[(a, b)] = rid
insert("маршруты", ["id", "id_город_начала", "id_город_конца", "расстояние_км"], routes)

stops = []
for rid, a, b, d in routes:
    if d < 250:
        continue
    cand = [c for c in range(len(CITIES)) if c not in (a - 1, b - 1)
            and distance_km(a - 1, c) + distance_km(c, b - 1) <= d * 1.08]
    cand.sort(key=lambda c: distance_km(a - 1, c))
    for c in cand[:3]:
        stops.append((rid, c + 1))
insert("промежуточные_пункты", ["id", "id_маршрут", "id_город"], [(i + 1, *s) for i, s in enumerate(stops)])

COMPANIES = [
    ("ООО «Сибирская мука»", "sibmuka.ru", "54"), ("АО «Кузбасстрой»", "kuzstroy.ru", "42"), ("ООО «ТомскСтройСнаб»", "tomskstroy.ru", "70"),
    ("АО «Омский картон»", "omkarton.ru", "55"), ("ООО «Красноярский металл»", "krasmetall.ru", "24"), ("ООО «Тюменьнефтесервис»", "tyumenneft.ru", "72"),
    ("АО «УралМебель»", "uralmebel.ru", "66"), ("ООО «Байкал-Агро»", "baikal-agro.ru", "38"), ("ООО «Алтайские сыры»", "altaicheese.ru", "22"),
    ("ООО «НовосибХлеб»", "nskhleb.ru", "54"), ("АО «Сибирский цемент»", "sibcement.ru", "42"), ("ООО «БетонСиб»", "betonsib.ru", "54"),
    ("ООО «ЭлектроСнаб Сибирь»", "elsnab-sib.ru", "54"), ("ООО «ТехноСтрой»", "technostroy.ru", "54"), ("АО «Сибагро»", "sibagro.ru", "54"),
    ("ООО «Мебельная фабрика Лагуна»", "laguna-mebel.ru", "54"), ("ООО «Енисейская рыба»", "enisey-fish.ru", "24"),
    ("ООО «Омский бекон»", "omskbacon.ru", "55"), ("АО «Кемеровохиммаш»", "kemhimmash.ru", "42"), ("ООО «Томская бумага»", "tomskpaper.ru", "70"),
    ("ООО «ЗапСибЛес»", "zapsibles.ru", "72"), ("ООО «Барнаульский пивзавод»", "barnaulpivo.ru", "22"), ("АО «СибШина»", "sibshina.ru", "54"),
    ("ООО «Автодеталь-Сибирь»", "avtodetal-sib.ru", "54"), ("ООО «Холод-Трейд»", "holodtrade.ru", "54"), ("ООО «ИркутскСтрой»", "irkstroy.ru", "38"),
    ("ООО «СибТекстиль»", "sibtextile.ru", "54"), ("АО «Новосибирский металлургический завод»", "nmz-nsk.ru", "54"),
    ("ООО «Кузбасс-Уголь-Сбыт»", "kuzugol.ru", "42"), ("ООО «Алтайзерно»", "altaizerno.ru", "22"), ("ООО «Уральская химия»", "uralchem-s.ru", "66"),
    ("ООО «Техника для дома»", "tdd-sib.ru", "54"), ("ООО «Агрохолдинг Обской»", "obskoy-agro.ru", "54"), ("АО «Красноярсклесстрой»", "kraslesstroy.ru", "24"),
    ("ООО «СибирьОйл»", "siboil.ru", "72"), ("ООО «ЕвроОкна Сибирь»", "evrookna-sib.ru", "54"), ("ООО «Горно-Алтайский мёд»", "galtmed.ru", "22"),
    ("ООО «Северный стройдвор»", "sevstroydvor.ru", "54"), ("ООО «Омск-Полимер»", "omskpolymer.ru", "55"), ("АО «Тюменский аккумуляторный завод»", "tyumen-akb.ru", "72"),
]
PEOPLE = ["Петров Иван Сергеевич", "Смирнова Ольга Павловна", "Лукин Артём Валерьевич", "Захарова Нина Александровна",
          "Тихонов Сергей Львович", "Абрамов Денис Игоревич", "Крылова Татьяна Андреевна", "Носов Виктор Петрович"]
customers = []
for i, (name, domain, region) in enumerate(COMPANIES):
    code = rnd.choice(["383", "384", "382", "381", "391", "345", "343", "395", "385"])
    contact = PEOPLE[i] if i < len(PEOPLE) else \
        f"{rnd.choice(MALE_SURNAMES)} {rnd.choice(MALE_NAMES)} {patronymic(rnd.choice(FATHERS), False)}"
    customers.append((i + 1, name, inn10(region), contact, f"+7 ({code}) {rnd.randint(200, 399)}-{rnd.randint(10, 99)}-{rnd.randint(10, 99)}",
                      rnd.choice(["zakaz", "logistics", "snab", "sales", "order", "info", "dostavka"]) + "@" + domain))
SOLE = [("Ковалев", "Андрей", "Петрович", False), ("Сидорова", "Мария", "Олеговна", True), ("Белоусов", "Игорь", "Николаевич", False),
        ("Кравченко", "Светлана", "Юрьевна", True), ("Медведев", "Олег", "Андреевич", False), ("Фролова", "Екатерина", "Сергеевна", True),
        ("Широков", "Павел", "Викторович", False), ("Гордеев", "Максим", "Дмитриевич", False), ("Лаптева", "Ирина", "Михайловна", True),
        ("Ершов", "Константин", "Евгеньевич", False), ("Мельников", "Роман", "Иванович", False), ("Соловьёва", "Анна", "Петровна", True)]
TRANSLIT = str.maketrans({"а": "a", "б": "b", "в": "v", "г": "g", "д": "d", "е": "e", "ё": "e", "ж": "zh", "з": "z", "и": "i",
                          "й": "y", "к": "k", "л": "l", "м": "m", "н": "n", "о": "o", "п": "p", "р": "r", "с": "s", "т": "t",
                          "у": "u", "ф": "f", "х": "h", "ц": "ts", "ч": "ch", "ш": "sh", "щ": "sch", "ы": "y", "ь": "", "ъ": "",
                          "э": "e", "ю": "yu", "я": "ya"})
for s, n, p, _ in SOLE:
    cid = len(customers) + 1
    email = None if cid % 6 == 0 else f"{s.lower().translate(TRANSLIT)}.{n[0].lower().translate(TRANSLIT)}@mail.ru"
    customers.append((cid, f"ИП {s} {n} {p}", inn12(rnd.choice(["54", "22", "42"])), f"{s} {n} {p}",
                      f"+7 9{rnd.randint(13, 99)} {rnd.randint(100, 999)}-{rnd.randint(10, 99)}-{rnd.randint(10, 99)}", email))
insert("заказчики", ["id", "наименование", "инн", "контактное_лицо", "телефон", "электронная_почта"], customers)

contracts = []
for cust in range(1, len(customers) + 1):
    n_contracts = 2 if cust <= 18 else 1
    for k in range(n_contracts):
        if cust == 1 and k == 0:
            start = date(2026, 1, 15)
        else:
            start = date(rnd.choice([2025, 2025, 2026]), rnd.randint(1, 12), rnd.randint(1, 28))
            if start > date(2026, 10, 15):
                start = date(2026, rnd.randint(1, 9), rnd.randint(1, 28))
        end = start + timedelta(days=rnd.choice([182, 274, 365, 365, 548]))
        contracts.append([len(contracts) + 1, cust, rnd.choice(staff_by_job["manager"]), None, start,
                          round(rnd.randint(30, 600) * 10000, 2), end])
contracts.sort(key=lambda c: c[4])
for i, c in enumerate(contracts):
    c[0] = i + 1
    c[3] = f"Д-{c[4].year}/{i + 1:03d}"
insert("договоры", ["id", "id_заказчик", "id_сотрудник", "номер_договора", "дата_заключения", "сумма", "дата_окончания"],
       [tuple(c) for c in contracts])

requests, cargos, waybills, controls = [], [], [], []
car_odometer = {c[0]: c[10] for c in cars}
car_busy_until = {c[0]: datetime(2000, 1, 1) for c in cars}
working_cars = [c for c in cars if c[13] != "списан"]
FUEL_PRICE = {2025: (58.0, 63.0), 2026: (62.0, 68.0)}
waybill_no = 100
day = date(2025, 1, 9)
while day < TODAY:
    if day.weekday() < 5:
        per_day = rnd.choices([0, 1, 2], [45, 45, 10] if day.month in (1, 2, 12) else [30, 50, 20])[0]
        for _ in range(per_day):
            valid = [c for c in contracts if c[4] <= day <= c[6]]
            if not valid:
                continue
            contract = rnd.choice(valid)
            rid = rnd.choice(routes)[0]
            if day >= date(2026, 11, 16):
                status = rnd.choice(["новая", "новая", "в работе"])
            elif day >= date(2026, 11, 9):
                status = rnd.choice(["в работе", "выполнена", "выполнена"])
            else:
                status = rnd.choices(["выполнена", "отменена"], [93, 7])[0]
            req_id = len(requests) + 1
            requests.append((req_id, contract[0], rid, day, status))

            car = rnd.choice(working_cars)
            allowed = [ct for cid, ct in car_cargo if cid == car[0]]
            cargo_type = rnd.choice(allowed)
            capacity = MODELS[car[2] - 1][3]
            total = capacity * rnd.uniform(0.35, 0.95)
            parts = rnd.choice([1, 1, 2, 3])
            for p in range(parts):
                name = rnd.choice(CARGO_NAMES[CARGO_TYPES[cargo_type - 1]])
                cargos.append((req_id, cargo_type, name, round(total / parts, 1)))

            if status == "новая" or car[13] != "исправен":
                continue
            route = routes[rid - 1]
            depart = datetime.combine(day + timedelta(days=rnd.randint(1, 3)), datetime.min.time()) + timedelta(hours=rnd.choice([6, 7, 8]),
                                                                                                                minutes=rnd.choice([0, 15, 30]))
            if depart <= car_busy_until[car[0]]:
                depart = car_busy_until[car[0]] + timedelta(hours=10)
            if depart.date() > TODAY:
                depart = datetime.combine(TODAY, datetime.min.time()) + timedelta(hours=7)
            drivers = [e for e in staff_by_job["driver"] if e not in fired or fired[e] > depart.date()]
            need_ce = MODELS[car[2] - 1][5] == "tractor"
            drivers = [e for e in drivers if not need_ce or license_of[e] in has_ce]
            driver = rnd.choice(drivers)
            distance = route[3]
            hours = distance / rnd.uniform(55, 65) + (distance // 500) * 9
            back = depart + timedelta(hours=hours, minutes=rnd.randint(0, 59))
            consumption = MODELS[car[2] - 1][4] * rnd.uniform(0.93, 1.1)
            fuel = round(distance * consumption / 100, 2)
            price = rnd.uniform(*FUEL_PRICE[depart.year])
            odo_out = car_odometer[car[0]]
            odo_back = odo_out + int(distance + rnd.randint(0, 25))
            if status == "отменена":
                wb_status, back_val, odo_back_val = "аннулирован", None, None
            elif status == "в работе" or back.date() > TODAY:
                wb_status, back_val, odo_back_val = "открыт", None, None
                requests[-1] = (req_id, contract[0], rid, day, "в работе")
            else:
                wb_status, back_val, odo_back_val = "закрыт", back, odo_back
                car_odometer[car[0]] = odo_back
            if status == "отменена" and rnd.random() < 0.5:
                continue
            car_busy_until[car[0]] = back
            waybill_no += 1
            wid = len(waybills) + 1
            check_time = depart - timedelta(minutes=rnd.choice([20, 30, 40]))
            org = 1 if rnd.random() < 0.8 else rnd.randint(2, 9)
            waybills.append((wid, req_id, car[0], license_of[driver], org, f"ПЛ-{waybill_no:06d}", depart.date() - timedelta(days=rnd.randint(0, 1)),
                             "Коммерческая перевозка грузов", "междугородное" if distance > 50 else "пригородное",
                             depart, back_val, odo_out, odo_back_val, True, check_time, True, check_time + timedelta(minutes=10),
                             float(distance), fuel, round(fuel * price, 2), wb_status))
            controls.append((wid, rnd.choice(staff_by_job["dispatcher"])))
            controls.append((wid, rnd.choice(staff_by_job["mechanic"])))
            if rnd.random() < 0.4:
                controls.append((wid, rnd.choice(staff_by_job["doctor"])))
    day += timedelta(days=1)

for c in cars:
    c[10] = car_odometer[c[0]] + rnd.randint(0, 300)
insert("автомобили", ["id", "id_марка", "id_модель", "id_тип_тс", "цвет", "номер_двигателя", "номер_гос_регистрации", "номер_кузова",
                      "номер_шасси", "дата_выпуска", "пробег_км", "инвентарный_номер", "дата_последнего_капремонта", "состояние"],
       [tuple(c) for c in cars])
insert("назначение_автомобилей", ["id", "id_автомобиль", "id_тип_груза"], [(i + 1, *x) for i, x in enumerate(car_cargo)])
insert("заявки", ["id", "id_договор", "id_маршрут", "дата_заявки", "статус"], requests)
insert("грузы", ["id", "id_заявка", "id_тип_груза", "наименование_груза", "вес_кг"], [(i + 1, *x) for i, x in enumerate(cargos)])
insert("путевые_листы", ["id", "id_заявка", "id_автомобиль", "id_водительские_права", "id_организация", "номер", "дата_документа",
                         "вид_перевозки", "вид_сообщения", "дата_и_время_выезда", "дата_и_время_возврата", "одометр_при_выезде",
                         "одометр_при_возврате", "отметка_техосмотра", "дата_и_время_техосмотра", "отметка_медосмотра",
                         "дата_и_время_медосмотра", "расстояние_км", "расход_топлива_л", "стоимость_топлива", "статус"], waybills)
insert("контроль_путевых_листов", ["id", "id_путевой_лист", "id_сотрудник"], [(i + 1, *x) for i, x in enumerate(controls)])

out.append("")
for t in ["города", "улицы", "подразделения", "должности", "профессии", "квалификации", "специализации", "типы_тс", "типы_грузов",
          "категории_водительских_прав", "марки", "модели_автомобилей", "организация", "сотрудники", "записи_трудовой_книжки",
          "водительские_права", "категории_прав_водителя", "автомобили", "назначение_автомобилей", "маршруты", "промежуточные_пункты",
          "заказчики", "договоры", "заявки", "грузы", "путевые_листы", "контроль_путевых_листов"]:
    out.append(f"SELECT setval(pg_get_serial_sequence('\"{t}\"', 'id'), (SELECT max(id) FROM \"{t}\"));")
out.append("COMMIT;")
print("\n".join(out))
