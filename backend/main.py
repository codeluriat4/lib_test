from fastapi import FastAPI, Depends, HTTPException, UploadFile, File, Form, Request
from fastapi.responses import HTMLResponse, JSONResponse, StreamingResponse
from fastapi.staticfiles import StaticFiles
from fastapi.templating import Jinja2Templates
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from typing import Optional
import io

from database import SessionLocal, engine, Base
import models
import crud
import schemas

# Create tables
Base.metadata.create_all(bind=engine)

app = FastAPI(title="University Library API")

# CORS for student frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

import os
if os.path.isdir("static"):
    app.mount("/static", StaticFiles(directory="static"), name="static")
templates = Jinja2Templates(directory="templates")

# Dependency
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

# admin routes
@app.get("/", response_class=HTMLResponse)
async def admin_page(request: Request, db: Session = Depends(get_db)):
    books = crud.get_all_books(db)
    requests = crud.get_all_requests(db)
    return templates.TemplateResponse(request, "admin.html", {
        "books": books,
        "book_requests": requests
    })

@app.post("/admin/books/add")
async def add_book(
    request: Request,
    title: str = Form(...),
    author: str = Form(...),
    published_date: str = Form(...),
    pdf_file: UploadFile = File(...),
    db: Session = Depends(get_db)
):
    pdf_data = await pdf_file.read()
    cover_image = crud.extract_cover_image(pdf_data)
    book = crud.create_book(db, title=title, author=author, published_date=published_date,
                            pdf_data=pdf_data, cover_image=cover_image)
    books = crud.get_all_books(db)
    requests = crud.get_all_requests(db)
    return templates.TemplateResponse(request, "admin.html", {
        "books": books,
        "book_requests": requests,
        "success": f'Book "{title}" added successfully!'
    })

@app.post("/admin/books/delete/{book_id}")
async def delete_book(book_id: int, request: Request, db: Session = Depends(get_db)):
    crud.delete_book(db, book_id)
    books = crud.get_all_books(db)
    requests = crud.get_all_requests(db)
    return templates.TemplateResponse(request, "admin.html", {
        "books": books,
        "book_requests": requests,
        "success": "Book deleted successfully."
    })

@app.post("/admin/books/edit/{book_id}")
async def edit_book(
    book_id: int,
    request: Request,
    title: str = Form(...),
    author: str = Form(...),
    published_date: str = Form(...),
    db: Session = Depends(get_db)
):
    crud.update_book(db, book_id, title=title, author=author, published_date=published_date)
    books = crud.get_all_books(db)
    requests = crud.get_all_requests(db)
    return templates.TemplateResponse(request, "admin.html", {
        "books": books,
        "book_requests": requests,
        "success": "Book updated successfully."
    })

@app.post("/admin/requests/{request_id}/approve")
async def approve_request(request_id: int, request: Request, db: Session = Depends(get_db)):
    crud.update_request_status(db, request_id, "approved")
    books = crud.get_all_books(db)
    requests = crud.get_all_requests(db)
    return templates.TemplateResponse(request, "admin.html", {
        "books": books,
        "book_requests": requests,
        "success": "Request approved."
    })

@app.post("/admin/requests/{request_id}/reject")
async def reject_request(request_id: int, request: Request, db: Session = Depends(get_db)):
    crud.update_request_status(db, request_id, "rejected")
    books = crud.get_all_books(db)
    requests = crud.get_all_requests(db)
    return templates.TemplateResponse(request, "admin.html", {
        "books": books,
        "book_requests": requests,
        "success": "Request rejected."
    })

# APU routes for students
@app.get("/api/books", response_model=list[schemas.BookOut])
def api_get_books(db: Session = Depends(get_db)):
    return crud.get_all_books(db)

@app.get("/api/books/{book_id}/cover")
def api_get_cover(book_id: int, db: Session = Depends(get_db)):
    book = crud.get_book(db, book_id)
    if not book or not book.cover_image:
        raise HTTPException(status_code=404, detail="Cover not found")
    return StreamingResponse(io.BytesIO(book.cover_image), media_type="image/png")

@app.get("/api/books/{book_id}/pdf")
def api_get_pdf(book_id: int, db: Session = Depends(get_db)):
    book = crud.get_book(db, book_id)
    if not book or not book.pdf_data:
        raise HTTPException(status_code=404, detail="PDF not found")
    return StreamingResponse(
        io.BytesIO(book.pdf_data),
        media_type="application/pdf",
        headers={"Content-Disposition": f'inline; filename="{book.title}.pdf"'}
    )

@app.post("/api/requests", response_model=schemas.BookRequestOut)
def api_create_request(req: schemas.BookRequestCreate, db: Session = Depends(get_db)):
    book = crud.get_book(db, req.book_id)
    if not book:
        raise HTTPException(status_code=404, detail="Book not found")
    return crud.create_request(db, student_name=req.student_name, book_id=req.book_id)

@app.get("/api/requests", response_model=list[schemas.BookRequestOut])
def api_get_requests(db: Session = Depends(get_db)):
    return crud.get_all_requests(db)

@app.get("/api/requests/approved", response_model=list[schemas.ApprovedBookOut])
def api_get_approved(student_name: str, db: Session = Depends(get_db)):
    return crud.get_approved_requests(db, student_name=student_name)
