from fastapi import Depends, FastAPI, Query
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from . import models, schemas
from .database import Base, engine, get_db

Base.metadata.create_all(bind=engine)

app = FastAPI(title="Business Listings API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)

L = models.Listing


@app.get("/")
def health():
    return {"status": "ok"}


@app.post("/listings/bulk", response_model=schemas.BulkInsertResponse, status_code=201)
def bulk_insert(items: list[schemas.ListingIn], db: Session = Depends(get_db)):
    """Bulk insert scraped listings. Rows already in the table with the same
    (business_name, city, address) are skipped so the scraper can be re-run safely."""
    existing = {
        (n.lower(), c.lower(), (a or "").lower())
        for n, c, a in db.execute(select(L.business_name, L.city, L.address))
    }
    rows, skipped = [], 0
    for item in items:
        key = (item.business_name.lower(), item.city.lower(), (item.address or "").lower())
        if key in existing:
            skipped += 1
            continue
        existing.add(key)
        rows.append(item.model_dump())
    if rows:
        db.bulk_insert_mappings(L, rows)
        db.commit()
    return {"inserted": len(rows), "skipped_duplicates": skipped}


def _count_by(db: Session, column, limit: int | None):
    stmt = (
        select(column.label("label"), func.count().label("count"))
        .group_by(column)
        .order_by(func.count().desc(), column)
    )
    if limit is not None:
      stmt = stmt.limit(limit)
    return [{"label": r.label, "count": r.count} for r in db.execute(stmt)]


@app.get("/dashboard/city-wise", response_model=list[schemas.CountItem])
def city_wise(limit: int | None = Query(None, ge=1, le=100), db: Session = Depends(get_db)):
    return _count_by(db, L.city, limit)


@app.get("/dashboard/category-wise", response_model=list[schemas.CountItem])
def category_wise(limit: int | None = Query(None, ge=1, le=100), db: Session = Depends(get_db)):
    return _count_by(db, L.category, limit)


@app.get("/dashboard/source-wise", response_model=list[schemas.CountItem])
def source_wise(limit: int | None = Query(None, ge=1, le=100), db: Session = Depends(get_db)):
    return _count_by(db, L.source, limit)


@app.get("/dashboard/summary", response_model=schemas.Summary)
def summary(db: Session = Depends(get_db)):
    return {
        "total_listings": db.scalar(select(func.count()).select_from(L)) or 0,
        "cities": db.scalar(select(func.count(func.distinct(L.city)))) or 0,
        "categories": db.scalar(select(func.count(func.distinct(L.category)))) or 0,
        "sources": db.scalar(select(func.count(func.distinct(L.source)))) or 0,
    }
