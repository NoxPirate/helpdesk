"""
Helpdesk Ticket Management System — FastAPI Backend

Endpoints:
  POST   /api/tickets              → Create a new ticket
  GET    /api/tickets              → List tickets (optional ?status=&search=)
  GET    /api/tickets/{ticket_id}  → Get a single ticket with notes
  PUT    /api/tickets/{ticket_id}  → Update status and optionally add a note
"""

from contextlib import asynccontextmanager
from datetime import datetime, timezone
from typing import Optional

from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware

from database import get_connection, init_db
from models import (
    TicketCreate,
    TicketCreateResponse,
    TicketListItem,
    TicketResponse,
    TicketUpdate,
    NoteResponse,
)

# ---------------------------------------------------------------------------
# Valid statuses
# ---------------------------------------------------------------------------
VALID_STATUSES = {"open", "in-progress", "resolved", "closed"}


# ---------------------------------------------------------------------------
# Lifespan — initialise DB on startup
# ---------------------------------------------------------------------------
@asynccontextmanager
async def lifespan(app: FastAPI):
    init_db()
    yield


# ---------------------------------------------------------------------------
# App & middleware
# ---------------------------------------------------------------------------
app = FastAPI(
    title="Helpdesk Ticket API",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------
def _now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


def _generate_ticket_id(conn) -> str:
    """Generate the next ticket ID like TKT-001, TKT-002, …"""
    row = conn.execute("SELECT MAX(id) AS max_id FROM tickets").fetchone()
    next_num = (row["max_id"] or 0) + 1
    return f"TKT-{next_num:03d}"


# ---------------------------------------------------------------------------
# POST /api/tickets — Create a new ticket
# ---------------------------------------------------------------------------
@app.post("/api/tickets", response_model=TicketCreateResponse, status_code=201)
def create_ticket(payload: TicketCreate):
    conn = get_connection()
    try:
        ticket_id = _generate_ticket_id(conn)
        now = _now_iso()
        conn.execute(
            """
            INSERT INTO tickets (ticket_id, name, email, subject, description, status, created_at, updated_at)
            VALUES (?, ?, ?, ?, ?, 'open', ?, ?)
            """,
            (ticket_id, payload.name, payload.email, payload.subject, payload.description, now, now),
        )
        conn.commit()
        return TicketCreateResponse(ticket_id=ticket_id, created_at=now)
    finally:
        conn.close()


# ---------------------------------------------------------------------------
# GET /api/tickets — List tickets with optional filters
# ---------------------------------------------------------------------------
@app.get("/api/tickets", response_model=list[TicketListItem])
def list_tickets(
    status: Optional[str] = Query(None, description="Filter by status"),
    search: Optional[str] = Query(None, description="Search in subject, description, or name"),
):
    conn = get_connection()
    try:
        query = "SELECT id, ticket_id, name, email, subject, status, created_at, updated_at FROM tickets"
        conditions: list[str] = []
        params: list[str] = []

        if status:
            if status not in VALID_STATUSES:
                raise HTTPException(status_code=400, detail=f"Invalid status. Must be one of: {', '.join(VALID_STATUSES)}")
            conditions.append("status = ?")
            params.append(status)

        if search:
            conditions.append("(subject LIKE ? OR description LIKE ? OR name LIKE ?)")
            wildcard = f"%{search}%"
            params.extend([wildcard, wildcard, wildcard])

        if conditions:
            query += " WHERE " + " AND ".join(conditions)

        query += " ORDER BY created_at DESC"

        rows = conn.execute(query, params).fetchall()
        return [TicketListItem(**dict(row)) for row in rows]
    finally:
        conn.close()


# ---------------------------------------------------------------------------
# GET /api/tickets/{ticket_id} — Get a single ticket with notes
# ---------------------------------------------------------------------------
@app.get("/api/tickets/{ticket_id}", response_model=TicketResponse)
def get_ticket(ticket_id: str):
    conn = get_connection()
    try:
        row = conn.execute("SELECT * FROM tickets WHERE ticket_id = ?", (ticket_id,)).fetchone()
        if not row:
            raise HTTPException(status_code=404, detail=f"Ticket {ticket_id} not found")

        note_rows = conn.execute(
            "SELECT id, content, created_at FROM notes WHERE ticket_id = ? ORDER BY created_at DESC",
            (ticket_id,),
        ).fetchall()

        ticket_data = dict(row)
        ticket_data["notes"] = [NoteResponse(**dict(n)) for n in note_rows]
        return TicketResponse(**ticket_data)
    finally:
        conn.close()


# ---------------------------------------------------------------------------
# PUT /api/tickets/{ticket_id} — Update status & optionally add a note
# ---------------------------------------------------------------------------
@app.put("/api/tickets/{ticket_id}", response_model=TicketResponse)
def update_ticket(ticket_id: str, payload: TicketUpdate):
    if payload.status not in VALID_STATUSES:
        raise HTTPException(status_code=400, detail=f"Invalid status. Must be one of: {', '.join(VALID_STATUSES)}")

    conn = get_connection()
    try:
        row = conn.execute("SELECT * FROM tickets WHERE ticket_id = ?", (ticket_id,)).fetchone()
        if not row:
            raise HTTPException(status_code=404, detail=f"Ticket {ticket_id} not found")

        now = _now_iso()

        # Update the ticket status
        conn.execute(
            "UPDATE tickets SET status = ?, updated_at = ? WHERE ticket_id = ?",
            (payload.status, now, ticket_id),
        )

        # Optionally add a note
        if payload.note and payload.note.strip():
            conn.execute(
                "INSERT INTO notes (ticket_id, content, created_at) VALUES (?, ?, ?)",
                (ticket_id, payload.note.strip(), now),
            )

        conn.commit()

        # Return the updated ticket with notes
        updated_row = conn.execute("SELECT * FROM tickets WHERE ticket_id = ?", (ticket_id,)).fetchone()
        note_rows = conn.execute(
            "SELECT id, content, created_at FROM notes WHERE ticket_id = ? ORDER BY created_at DESC",
            (ticket_id,),
        ).fetchall()

        ticket_data = dict(updated_row)
        ticket_data["notes"] = [NoteResponse(**dict(n)) for n in note_rows]
        return TicketResponse(**ticket_data)
    finally:
        conn.close()
