"""
Pydantic models for request validation and response serialization.
"""

from pydantic import BaseModel, EmailStr
from typing import Optional


class TicketCreate(BaseModel):
    """Request body for creating a new ticket."""
    name: str
    email: EmailStr
    subject: str
    description: str


class TicketUpdate(BaseModel):
    """Request body for updating a ticket's status and optionally adding a note."""
    status: str
    note: Optional[str] = None


class NoteResponse(BaseModel):
    """Response model for a single note."""
    id: int
    content: str
    created_at: str


class TicketResponse(BaseModel):
    """Response model for a single ticket (used in detail view)."""
    id: int
    ticket_id: str
    name: str
    email: str
    subject: str
    description: str
    status: str
    created_at: str
    updated_at: str
    notes: list[NoteResponse] = []


class TicketListItem(BaseModel):
    """Response model for a ticket in the list view (no notes)."""
    id: int
    ticket_id: str
    name: str
    email: str
    subject: str
    status: str
    created_at: str
    updated_at: str


class TicketCreateResponse(BaseModel):
    """Response model after creating a ticket."""
    ticket_id: str
    created_at: str
