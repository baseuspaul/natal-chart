"""Сборка офлайн-базы городов РФ/СНГ из дампа GeoNames cities5000.txt.
Вход: scripts/cities5000.txt (зеркало на jsDelivr, т.к. download.geonames.org недоступен).
Выход: app/public/data/cities.json
Запись: [название RU, страна (для не-РФ), lat, lng, таймзона IANA, население, admin1, латинское имя].
"""
import json
import re
from pathlib import Path

CIS = {"RU", "BY", "UA", "KZ", "UZ", "KG", "TJ", "TM", "AM", "AZ", "GE", "MD", "EE", "LV", "LT"}

COUNTRY_RU = {
    "RU": "Россия", "BY": "Беларусь", "UA": "Украина", "KZ": "Казахстан",
    "UZ": "Узбекистан", "KG": "Кыргызстан", "TJ": "Таджикистан", "TM": "Туркменистан",
    "AM": "Армения", "AZ": "Азербайджан", "GE": "Грузия", "MD": "Молдова",
    "EE": "Эстония", "LV": "Латвия", "LT": "Литва",
}

CYRILLIC = re.compile(r"[А-Яа-яЁё]")
# Только русский алфавит (отсекаем украинское і/ї/є, белорусское ў, дореволюционное и пр.)
RU_NAME = re.compile(r"^[А-ЯЁ][А-Яа-яЁё \-]+$")

TRANSLIT = {
    "а": "a", "б": "b", "в": "v", "г": "g", "д": "d", "е": "e", "ё": "e",
    "ж": "zh", "з": "z", "и": "i", "й": "y", "к": "k", "л": "l", "м": "m",
    "н": "n", "о": "o", "п": "p", "р": "r", "с": "s", "т": "t", "у": "u",
    "ф": "f", "х": "h", "ц": "ts", "ч": "ch", "ш": "sh", "щ": "sch",
    "ъ": "", "ы": "y", "ь": "", "э": "e", "ю": "yu", "я": "ya",
}


def norm(s: str) -> str:
    return re.sub(r"[\s\-']", "", s.lower())


def to_latin(ru: str) -> str:
    return "".join(TRANSLIT.get(ch, "") for ch in norm(ru))


def levenshtein(a: str, b: str) -> int:
    if len(a) < len(b):
        a, b = b, a
    prev = list(range(len(b) + 1))
    for i, ca in enumerate(a, 1):
        cur = [i]
        for j, cb in enumerate(b, 1):
            cur.append(min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (ca != cb)))
        prev = cur
    return prev[-1]


def pick_russian_name(name: str, asciiname: str, alternates: list[str]) -> str:
    if CYRILLIC.search(name):
        return name
    candidates = [a for a in alternates if RU_NAME.match(a)]
    if not candidates:
        return name
    target = norm(asciiname)
    latin_forms = {norm(name), norm(asciiname)}
    latin_forms.update(norm(a) for a in alternates if not CYRILLIC.search(a))

    def score(ru: str) -> tuple[int, int, int]:
        lat = to_latin(ru)
        # ye/yu в начале английского имени ≈ е/ю в русском
        dist = min(levenshtein(lat, target), levenshtein(lat, target.lstrip("y")))
        rank = 2 if lat in latin_forms else 1
        return (dist, -rank, len(ru))

    return min(candidates, key=score)

HERE = Path(__file__).resolve().parent
src = HERE / "cities5000.txt"
# Официальные русские названия из Wikidata — приоритет над эвристикой.
wd_path = HERE / "wikidata_ru.json"
wd_names = json.loads(wd_path.read_text(encoding="utf-8")) if wd_path.exists() else {}
rows = []
for line in src.read_text(encoding="utf-8").splitlines():
    p = line.split("\t")
    if len(p) < 18:
        continue
    country = p[8]
    if country not in CIS:
        continue
    name = p[1]
    asciiname = p[2]
    alternates = p[3].split(",") if p[3] else []
    # Приоритет — русское название из Wikidata; иначе эвристика по альтернативным именам.
    display = wd_names.get(p[0]) or pick_russian_name(name, asciiname, alternates)
    lat, lng = float(p[4]), float(p[5])
    admin1 = p[10]
    population = int(p[14] or 0)
    tz = p[17]
    if not tz:
        continue
    region = COUNTRY_RU[country] if country != "RU" else ""
    # Поисковые алиасы: латинские имена + альтернативный кириллический вариант (Алматы для Алма-Ата).
    heuristic = pick_russian_name(name, asciiname, alternates)
    aliases = sorted({a for a in (asciiname, name, heuristic) if a and a != display})
    rows.append([display, region, round(lat, 4), round(lng, 4), tz, population, admin1, "|".join(aliases)])

best = {}
for r in rows:
    key = (r[0].lower(), r[1], r[6])
    if key not in best or r[5] > best[key][5]:
        best[key] = r
rows = sorted(best.values(), key=lambda r: -r[5])
print("Городов РФ/СНГ:", len(rows))

out = HERE.parent / "app" / "public" / "data" / "cities.json"
out.parent.mkdir(parents=True, exist_ok=True)
out.write_text(json.dumps(rows, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
print("Записано:", out, out.stat().st_size, "байт")
for probe in ("Москва", "Yekaterinburg", "Минск", "Алматы"):
    hit = next((r for r in rows if r[7] == probe or r[0] == probe), None)
    print("Проверка:", probe, "->", hit)
