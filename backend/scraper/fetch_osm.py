"""Collect business listings from OpenStreetMap using the Overpass API.

OpenStreetMap is open data (ODbL licence) and the Overpass API is meant for
programmatic use, so this avoids breaking the terms of Google Maps / Justdial.

Usage:  python fetch_osm.py            -> writes listings.csv
"""
import csv
import time

import requests

ENDPOINTS = [
    "https://overpass-api.de/api/interpreter",
    "https://overpass.kumi.systems/api/interpreter",
]
CITIES = ["Delhi", "Mumbai", "Bengaluru", "Hyderabad", "Pune", "Chennai", "Kolkata", "Jaipur"]
PER_CITY = 150  # max rows requested per city
SOURCE = "OpenStreetMap"
OUT_FILE = "listings.csv"

QUERY = """
[out:json][timeout:90];
area["ISO3166-1"="IN"][admin_level=2]->.country;
area["name"="{city}"]["boundary"="administrative"](area.country)->.city;
(
  node["name"]["shop"](area.city);
  node["name"]["amenity"~"^(restaurant|cafe|bank|pharmacy|hospital|clinic|school|fast_food|dentist)$"](area.city);
);
out tags {limit};
"""


def fetch_city(city: str) -> list[dict]:
    query = QUERY.format(city=city, limit=PER_CITY)
    for url in ENDPOINTS:
        try:
            resp = requests.post(url, data={"data": query}, timeout=120,
                                 headers={"User-Agent": "listings-dashboard-assignment/1.0"})
            resp.raise_for_status()
            return resp.json().get("elements", [])
        except (requests.RequestException, ValueError) as exc:
            print(f"  ! {url} failed for {city}: {exc}")
            time.sleep(5)
    return []


def to_row(tags: dict, city: str) -> dict | None:
    name = (tags.get("name") or "").strip()
    if not name:
        return None
    raw_cat = tags.get("shop") or tags.get("amenity") or "other"
    category = raw_cat.replace("_", " ").title()
    parts = [
        " ".join(p for p in [tags.get("addr:housenumber"), tags.get("addr:street")] if p),
        tags.get("addr:suburb") or tags.get("addr:neighbourhood"),
        tags.get("addr:city") or city,
        tags.get("addr:postcode"),
    ]
    address = ", ".join(p for p in parts if p)
    phone = tags.get("phone") or tags.get("contact:phone") or ""
    return {
        "business_name": name,
        "category": category,
        "city": city,
        "address": address,
        "phone": phone.split(";")[0].strip(),
        "source": SOURCE,
    }


def main():
    seen, rows = set(), []
    for city in CITIES:
        print(f"Fetching {city} ...")
        elements = fetch_city(city)
        added = 0
        for el in elements:
            row = to_row(el.get("tags", {}), city)
            if not row:
                continue
            key = (row["business_name"].lower(), row["city"], row["address"].lower())
            if key in seen:
                continue
            seen.add(key)
            rows.append(row)
            added += 1
        print(f"  {added} listings")
        time.sleep(3)  # be polite to the public API

    fields = ["business_name", "category", "city", "address", "phone", "source"]
    with open(OUT_FILE, "w", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(f, fieldnames=fields)
        writer.writeheader()
        writer.writerows(rows)
    print(f"\nSaved {len(rows)} listings to {OUT_FILE}")
    if len(rows) < 500:
        print("Fewer than 500 rows - raise PER_CITY or add more cities in CITIES and run again.")


if __name__ == "__main__":
    main()
