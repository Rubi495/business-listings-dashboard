"""FALLBACK ONLY: generates clearly-labelled sample data (source = 'Sample Data')
if the live collection is blocked. The brief allows sample data if you explain it.

Usage:  python make_sample_data.py     -> writes listings.csv
"""
import csv
import random

random.seed(7)
CITIES = ["Delhi", "Mumbai", "Bengaluru", "Hyderabad", "Pune", "Chennai", "Kolkata", "Jaipur"]
CATEGORIES = ["Restaurant", "Cafe", "Pharmacy", "Bank", "Clinic", "School", "Supermarket",
              "Clothes", "Electronics", "Bakery", "Hairdresser", "Books"]
WORDS = ["Sunrise", "Royal", "Green", "City", "Metro", "Golden", "Blue", "Star", "Prime", "Urban"]

rows = []
for i in range(600):
    city, cat = random.choice(CITIES), random.choice(CATEGORIES)
    rows.append({
        "business_name": f"{random.choice(WORDS)} {cat} {i + 1}",
        "category": cat,
        "city": city,
        "address": f"{random.randint(1, 250)} Main Road, {city}",
        "phone": f"+91 9{random.randint(100000000, 999999999)}" if random.random() > 0.3 else "",
        "source": "Sample Data",
    })

with open("listings.csv", "w", newline="", encoding="utf-8") as f:
    w = csv.DictWriter(f, fieldnames=list(rows[0].keys()))
    w.writeheader()
    w.writerows(rows)
print(f"Saved {len(rows)} sample listings to listings.csv")
