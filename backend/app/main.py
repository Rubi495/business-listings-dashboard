
from fastapi import Depends, FastAPI, Query
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import func, select, or_
from sqlalchemy.orm import Session

from . import models, schemas
from .database import Base, engine, get_db


# Create database tables if they do not exist
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Business Listings API",
    version="1.0.0"
)


# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:5174",
    "http://127.0.0.1:5174",
],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


L = models.Listing


# Health check
@app.get("/")
def health():
    return {"status": "ok"}


# Bulk insert listings with duplicate prevention
@app.post(
    "/listings/bulk",
    response_model=schemas.BulkInsertResponse,
    status_code=201
)
def bulk_insert(
    items: list[schemas.ListingIn],
    db: Session = Depends(get_db)
):
    existing = {
        (n.lower(), c.lower(), (a or "").lower())
        for n, c, a in db.execute(
            select(L.business_name, L.city, L.address)
        )
    }

    rows = []
    skipped = 0

    for item in items:
        key = (
            item.business_name.lower(),
            item.city.lower(),
            (item.address or "").lower()
        )

        if key in existing:
            skipped += 1
            continue

        existing.add(key)
        rows.append(item.model_dump())

    if rows:
        db.bulk_insert_mappings(L, rows)
        db.commit()

    return {
        "inserted": len(rows),
        "skipped_duplicates": skipped
    }


# Common function for dashboard counts
def _count_by(db: Session, column, limit: int | None):
    stmt = (
        select(
            column.label("label"),
            func.count().label("count")
        )
        .group_by(column)
        .order_by(func.count().desc(), column)
    )

    if limit is not None:
        stmt = stmt.limit(limit)

    return [
        {"label": r.label, "count": r.count}
        for r in db.execute(stmt)
    ]


# City-wise listing count
@app.get(
    "/dashboard/city-wise",
    response_model=list[schemas.CountItem]
)
def city_wise(
    limit: int | None = Query(None, ge=1, le=100),
    db: Session = Depends(get_db)
):
    return _count_by(db, L.city, limit)


# Category-wise listing count
@app.get(
    "/dashboard/category-wise",
    response_model=list[schemas.CountItem]
)
def category_wise(
    limit: int | None = Query(None, ge=1, le=100),
    db: Session = Depends(get_db)
):
    return _count_by(db, L.category, limit)


# Source-wise listing count
@app.get(
    "/dashboard/source-wise",
    response_model=list[schemas.CountItem]
)
def source_wise(
    limit: int | None = Query(None, ge=1, le=100),
    db: Session = Depends(get_db)
):
    return _count_by(db, L.source, limit)


# Dashboard summary
@app.get(
    "/dashboard/summary",
    response_model=schemas.Summary
)
def summary(db: Session = Depends(get_db)):
    return {
        "total_listings": db.scalar(
            select(func.count()).select_from(L)
        ) or 0,

        "cities": db.scalar(
            select(func.count(func.distinct(L.city)))
        ) or 0,

        "categories": db.scalar(
            select(func.count(func.distinct(L.category)))
        ) or 0,

        "sources": db.scalar(
            select(func.count(func.distinct(L.source)))
        ) or 0,
    }


# Get listings with search, filters and pagination
@app.get(
    "/listings",
    response_model=schemas.ListingPage
)
def get_listings(
    q: str | None = Query(None, max_length=100),
    city: str | None = Query(None, max_length=100),
    category: str | None = Query(None, max_length=100),
    source: str | None = Query(None, max_length=50),
    skip: int = Query(0, ge=0),
    limit: int = Query(10, ge=1, le=100),
    db: Session = Depends(get_db),
):
    conditions = []

    # Search by business name, address or phone
    if q and q.strip():
        search = f"%{q.strip()}%"

        conditions.append(
            or_(
                L.business_name.ilike(search),
                L.address.ilike(search),
                L.phone.ilike(search),
            )
        )

    # City filter
    if city:
        conditions.append(
            func.lower(L.city) == city.strip().lower()
        )

    # Category filter
    if category:
        conditions.append(
            func.lower(L.category) == category.strip().lower()
        )

    # Source filter
    if source:
        conditions.append(
            func.lower(L.source) == source.strip().lower()
        )

    # Count matching records
    total = db.scalar(
        select(func.count())
        .select_from(L)
        .where(*conditions)
    ) or 0

    # Fetch paginated records
    stmt = (
        select(L)
        .where(*conditions)
        .order_by(L.business_name)
        .offset(skip)
        .limit(limit)
    )

    items = db.scalars(stmt).all()

    return {
        "total": total,
        "skip": skip,
        "limit": limit,
        "items": items,
    }
