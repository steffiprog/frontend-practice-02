from pathlib import Path
import sqlite3
from typing import Optional

from fastapi import FastAPI, HTTPException, Response
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, ConfigDict, Field, field_validator

BASE_DIR = Path(__file__).resolve().parent
DB_PATH = BASE_DIR / "books.sqlite3"
CATEGORIES = {
    "Художественная литература",
    "Научно-популярная",
    "Программирование",
    "Саморазвитие",
    "История",
}
PRIORITIES = {"low", "medium", "high"}

app = FastAPI(title="Reading Tracker API", version="1.0.0")

# Vite proxy handles browser requests; CORS is also enabled for local API testing.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=False,
    allow_methods=["GET", "POST", "PATCH", "DELETE"],
    allow_headers=["Content-Type"],
)


def get_connection() -> sqlite3.Connection:
    connection = sqlite3.connect(DB_PATH)
    connection.row_factory = sqlite3.Row
    return connection


@app.on_event("startup")
def create_table() -> None:
    with get_connection() as connection:
        connection.execute(
            """CREATE TABLE IF NOT EXISTS books (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                title TEXT NOT NULL,
                category TEXT NOT NULL,
                priority TEXT NOT NULL CHECK(priority IN ('low', 'medium', 'high')),
                done INTEGER NOT NULL DEFAULT 0 CHECK(done IN (0, 1))
            )"""
        )


class BookFields(BaseModel):
    title: str = Field(min_length=1, max_length=300)
    category: str
    priority: str
    done: bool = False

    @field_validator("title")
    @classmethod
    def title_must_not_be_blank(cls, value: str) -> str:
        value = value.strip()
        if not value:
            raise ValueError("Название не может быть пустым")
        return value

    @field_validator("category")
    @classmethod
    def category_must_be_known(cls, value: str) -> str:
        if value not in CATEGORIES:
            raise ValueError("Неизвестная категория")
        return value

    @field_validator("priority")
    @classmethod
    def priority_must_be_known(cls, value: str) -> str:
        if value not in PRIORITIES:
            raise ValueError("Приоритет должен быть low, medium или high")
        return value


class BookCreate(BookFields):
    pass


class BookUpdate(BaseModel):
    title: Optional[str] = Field(default=None, min_length=1, max_length=300)
    category: Optional[str] = None
    priority: Optional[str] = None
    done: Optional[bool] = None

    @field_validator("title")
    @classmethod
    def title_must_not_be_blank(cls, value: Optional[str]) -> Optional[str]:
        if value is None:
            return value
        value = value.strip()
        if not value:
            raise ValueError("Название не может быть пустым")
        return value

    @field_validator("category")
    @classmethod
    def category_must_be_known(cls, value: Optional[str]) -> Optional[str]:
        if value is not None and value not in CATEGORIES:
            raise ValueError("Неизвестная категория")
        return value

    @field_validator("priority")
    @classmethod
    def priority_must_be_known(cls, value: Optional[str]) -> Optional[str]:
        if value is not None and value not in PRIORITIES:
            raise ValueError("Приоритет должен быть low, medium или high")
        return value


class BookResponse(BookFields):
    id: int
    model_config = ConfigDict(from_attributes=True)


def row_to_book(row: sqlite3.Row) -> dict:
    return {
        "id": row["id"],
        "title": row["title"],
        "category": row["category"],
        "priority": row["priority"],
        "done": bool(row["done"]),
    }


@app.get("/api/health")
def health_check() -> dict:
    return {"status": "ok"}


@app.get("/api/books", response_model=list[BookResponse])
def get_books() -> list[dict]:
    with get_connection() as connection:
        rows = connection.execute("SELECT * FROM books ORDER BY id").fetchall()
    return [row_to_book(row) for row in rows]


@app.get("/api/books/{book_id}", response_model=BookResponse)
def get_book(book_id: int) -> dict:
    with get_connection() as connection:
        row = connection.execute("SELECT * FROM books WHERE id = ?", (book_id,)).fetchone()
    if row is None:
        raise HTTPException(status_code=404, detail="Книга не найдена")
    return row_to_book(row)


@app.post("/api/books", response_model=BookResponse, status_code=201)
def create_book(book: BookCreate) -> dict:
    with get_connection() as connection:
        cursor = connection.execute(
            "INSERT INTO books (title, category, priority, done) VALUES (?, ?, ?, ?)",
            (book.title, book.category, book.priority, int(book.done)),
        )
        row = connection.execute("SELECT * FROM books WHERE id = ?", (cursor.lastrowid,)).fetchone()
    return row_to_book(row)


@app.patch("/api/books/{book_id}", response_model=BookResponse)
def update_book(book_id: int, patch: BookUpdate) -> dict:
    changes = patch.model_dump(exclude_unset=True)
    if not changes:
        raise HTTPException(status_code=422, detail="Не переданы поля для обновления")

    with get_connection() as connection:
        existing = connection.execute("SELECT * FROM books WHERE id = ?", (book_id,)).fetchone()
        if existing is None:
            raise HTTPException(status_code=404, detail="Книга не найдена")
        updated = {**row_to_book(existing), **changes}
        connection.execute(
            "UPDATE books SET title = ?, category = ?, priority = ?, done = ? WHERE id = ?",
            (updated["title"], updated["category"], updated["priority"], int(updated["done"]), book_id),
        )
        row = connection.execute("SELECT * FROM books WHERE id = ?", (book_id,)).fetchone()
    return row_to_book(row)


@app.delete("/api/books/{book_id}", status_code=204)
def delete_book(book_id: int) -> Response:
    with get_connection() as connection:
        cursor = connection.execute("DELETE FROM books WHERE id = ?", (book_id,))
        if cursor.rowcount == 0:
            raise HTTPException(status_code=404, detail="Книга не найдена")
    return Response(status_code=204)
