"""Русские названия городов из Wikidata (по GeoNames ID), по одной стране за запрос."""
import json
import time
import urllib.parse
import urllib.request
from pathlib import Path

COUNTRIES = {
    "RU": "Q159", "BY": "Q184", "UA": "Q212", "KZ": "Q232", "UZ": "Q265",
    "KG": "Q813", "TJ": "Q863", "TM": "Q874", "AM": "Q399", "AZ": "Q227",
    "GE": "Q230", "MD": "Q217", "EE": "Q191", "LV": "Q211", "LT": "Q37",
}

QUERY = """SELECT ?geonamesId ?label WHERE {
  ?item wdt:P1566 ?geonamesId; wdt:P17 wd:%s; wdt:P1082 ?population.
  FILTER(?population > 5000)
  SERVICE wikibase:label { bd:serviceParam wikibase:language "ru". ?item rdfs:label ?label. }
}"""

HERE = Path(__file__).resolve().parent
out_path = HERE / "wikidata_ru.json"
out = json.loads(out_path.read_text(encoding="utf-8")) if out_path.exists() else {}

for code, qid in COUNTRIES.items():
    marker = f"country:{code}"
    if out.get(marker) == "done":
        continue
    q = QUERY % qid
    url = "https://query.wikidata.org/sparql?" + urllib.parse.urlencode({"format": "json", "query": q})
    for attempt in range(3):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": "NatalChartBot/1.0 (city names dataset)"})
            with urllib.request.urlopen(req, timeout=90) as r:
                text = r.read().decode("utf-8", errors="replace")
            if "SPARQL-QUERY" in text[:200000][-5000:] and '"bindings"' not in text[-2000:]:
                raise ValueError("обрезанный ответ")
            data = json.loads(text)
            n = 0
            for b in data["results"]["bindings"]:
                gid = b["geonamesId"]["value"]
                label = b["label"]["value"].strip()
                if gid not in out or len(label) < len(out[gid]):
                    out[gid] = label
                n += 1
            out[marker] = "done"
            print(code, "OK, записей:", n, flush=True)
            break
        except Exception as e:
            print(code, "попытка", attempt + 1, "ошибка:", e, flush=True)
            time.sleep(5)
    else:
        print(code, "НЕ УДАЛОСЬ", flush=True)
    out_path.write_text(json.dumps(out, ensure_ascii=False), encoding="utf-8")
    time.sleep(2)

print("Всего названий:", sum(1 for k in out if not k.startswith("country:")))
print("Москва:", out.get("524901"), "| Казань:", out.get("551487"), "| Киев:", out.get("189900"))
