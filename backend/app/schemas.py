
from datetime import datetime

from pydantic import BaseModel, Field, field_validator, ConfigDict


class ListingIn(BaseModel):
    business_name: str = Field(min_length=1, max_length=255)
    category: str = Field(min_length=1, max_length=100)
    city: str = Field(min_length=1, max_length=100)
    address: str | None = Field(default=None, max_length=500)
    phone: str | None = Field(default=None, max_length=50)
    source: str = Field(min_length=1, max_length=50)

    @field_validator("business_name", "category", "city", "source")
    @classmethod
    def strip_required(cls, v: str) -> str:
        v = v.strip()
        if not v:
            raise ValueError("must not be blank")
        return v

    @field_validator("address", "phone")
    @classmethod
    def strip_optional(cls, v: str | None) -> str | None:
        if v is None:
            return None
        v = v.strip()
        return v or None


class BulkInsertResponse(BaseModel):
    inserted: int
    skipped_duplicates: int


class CountItem(BaseModel):
    label: str
    count: int


class Summary(BaseModel):
    total_listings: int
    cities: int
    categories: int
    sources: int


# Response schema for an individual business listing
class ListingOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    business_name: str
    category: str
    city: str
    address: str | None
    phone: str | None
    source: str
    created_at: datetime | None = None


# Response schema for paginated listings
class ListingPage(BaseModel):
    total: int
    skip: int
    limit: int
    items: list[ListingOut]
