from sqlalchemy import Column, Integer, String, LargeBinary, DateTime, ForeignKey, Enum
from sqlalchemy.orm import relationship
from datetime import datetime
from database import Base

class Book(Base):
    __tablename__ = "books"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String, nullable=False)
    author = Column(String, nullable=False)
    published_date = Column(String, nullable=False)
    pdf_data = Column(LargeBinary, nullable=True)
    cover_image = Column(LargeBinary, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    requests = relationship("BookRequest", back_populates="book")


class BookRequest(Base):
    __tablename__ = "book_requests"

    id = Column(Integer, primary_key=True, index=True)
    student_name = Column(String, nullable=False)
    book_id = Column(Integer, ForeignKey("books.id"), nullable=False)
    status = Column(String, default="pending")  # pending, approved, rejected
    requested_at = Column(DateTime, default=datetime.utcnow)

    book = relationship("Book", back_populates="requests")
