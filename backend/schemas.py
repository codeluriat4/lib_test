from pydantic import BaseModel
from typing import Optional
from datetime import datetime


class BookOut(BaseModel):
    id: int
    title: str
    author: str
    published_date: str
    created_at: datetime

    class Config:
        from_attributes = True


class BookRequestCreate(BaseModel):
    student_name: str
    book_id: int


class BookRequestOut(BaseModel):
    id: int
    student_name: str
    book_id: int
    status: str
    requested_at: datetime

    class Config:
        from_attributes = True


class ApprovedBookOut(BaseModel):
    request_id: int
    book_id: int
    title: str
    author: str
    published_date: str

    class Config:
        from_attributes = True
