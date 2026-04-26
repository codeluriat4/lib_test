from sqlalchemy.orm import Session
import models
from typing import Optional
import io


def extract_cover_image(pdf_data: bytes) -> Optional[bytes]:
    """Extract first page of PDF as PNG image."""
    try:
        import fitz  # PyMuPDF
        doc = fitz.open(stream=pdf_data, filetype="pdf")
        page = doc[0]
        mat = fitz.Matrix(1.5, 1.5)
        pix = page.get_pixmap(matrix=mat)
        return pix.tobytes("png")
    except Exception as e:
        print(f"Cover extraction failed: {e}")
        return None



def create_book(db: Session, title: str, author: str, published_date: str,
                pdf_data: bytes, cover_image: Optional[bytes]) -> models.Book:
    book = models.Book(
        title=title,
        author=author,
        published_date=published_date,
        pdf_data=pdf_data,
        cover_image=cover_image
    )
    db.add(book)
    db.commit()
    db.refresh(book)
    return book


def get_all_books(db: Session):
    return db.query(models.Book).order_by(models.Book.created_at.desc()).all()


def get_book(db: Session, book_id: int) -> Optional[models.Book]:
    return db.query(models.Book).filter(models.Book.id == book_id).first()


def update_book(db: Session, book_id: int, title: str, author: str, published_date: str):
    book = get_book(db, book_id)
    if book:
        book.title = title
        book.author = author
        book.published_date = published_date
        db.commit()
        db.refresh(book)
    return book


def delete_book(db: Session, book_id: int):
    book = get_book(db, book_id)
    if book:
        db.delete(book)
        db.commit()


# ── Requests ───────────────────────────────────────────────────────────────

def create_request(db: Session, student_name: str, book_id: int) -> models.BookRequest:
    req = models.BookRequest(student_name=student_name, book_id=book_id)
    db.add(req)
    db.commit()
    db.refresh(req)
    return req


def get_all_requests(db: Session):
    return db.query(models.BookRequest).order_by(models.BookRequest.requested_at.desc()).all()


def update_request_status(db: Session, request_id: int, status: str):
    req = db.query(models.BookRequest).filter(models.BookRequest.id == request_id).first()
    if req:
        req.status = status
        db.commit()
        db.refresh(req)
    return req


def get_approved_requests(db: Session, student_name: str):
    rows = (
        db.query(models.BookRequest, models.Book)
        .join(models.Book, models.BookRequest.book_id == models.Book.id)
        .filter(
            models.BookRequest.student_name == student_name,
            models.BookRequest.status == "approved"
        )
        .all()
    )
    result = []
    for req, book in rows:
        result.append({
            "request_id": req.id,
            "book_id": book.id,
            "title": book.title,
            "author": book.author,
            "published_date": book.published_date,
        })
    return result
