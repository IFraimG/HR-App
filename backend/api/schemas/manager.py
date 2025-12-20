from pydantic import BaseModel, EmailStr, Field
from typing import Optional
from datetime import datetime


class ManagerProfileCreate(BaseModel):
    first_name: str = Field(..., min_length=1, max_length=100)
    last_name: str = Field(..., min_length=1, max_length=100)
    email: EmailStr
    phone: Optional[str] = Field(None, pattern=r"^\+?[1-9]\d{1,14}$")
    organization_name: str = Field(..., min_length=1, max_length=200)
    website_url: Optional[str] = Field(None, max_length=500)


class ManagerProfileUpdate(BaseModel):
    first_name: Optional[str] = Field(None, min_length=1, max_length=100)
    last_name: Optional[str] = Field(None, min_length=1, max_length=100)
    email: Optional[EmailStr] = None
    phone: Optional[str] = Field(None, pattern=r"^\+?[1-9]\d{1,14}$")
    organization_name: Optional[str] = Field(None, min_length=1, max_length=200)
    website_url: Optional[str] = Field(None, max_length=500)


class ManagerProfileResponse(BaseModel):
    id: int
    user_id: int
    first_name: str
    last_name: str
    email: str
    phone: Optional[str]
    organization_name: str
    website_url: Optional[str]
    last_login_at: Optional[datetime]
    created_at: datetime
    updated_at: Optional[datetime]

    class Config:
        from_attributes = True

