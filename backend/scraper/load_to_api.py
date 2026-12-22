"""Read listings.csv and send it to the FastAPI bulk insert endpoint.

Usage:  python load_to_api.py            (API must be running on port 8000)
"""
import csv

import requests

API_URL = "http://127.0.0.1:8000/listings/bulk"
CSV_FILE = "listings.csv"
BATCH = 200


def main():
    with open(CSV_FILE, newline="", encoding="utf-8") as f:
        rows = list(csv.DictReader(f))
    inserted = skipped = 0
    for i in range(0, len(rows), BATCH):
        resp = requests.post(API_URL, json=rows[i:i + BATCH], timeout=60)
        resp.raise_for_status()
        data = resp.json()
        inserted += data["inserted"]
        skipped += data["skipped_duplicates"]
    print(f"Done. Inserted {inserted}, skipped {skipped} duplicates (total in file: {len(rows)})")


if __name__ == "__main__":
    main()
