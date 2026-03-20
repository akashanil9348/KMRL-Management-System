from pydantic import BaseModel
from typing import Optional
from datetime import datetime

# ── Train Schemas ──────────────────────────────────────────────
class TrainBase(BaseModel):
    train_id: str
    name: str
    fleet: str
    fitness: str
    job_card: str
    branding: str
    mileage: float
    score: int
    status: str
    last_service: str
    next_due: str

class TrainCreate(TrainBase):
    pass

class TrainUpdate(BaseModel):
    fitness: Optional[str] = None
    job_card: Optional[str] = None
    branding: Optional[str] = None
    mileage: Optional[float] = None
    score: Optional[int] = None
    status: Optional[str] = None

class TrainResponse(TrainBase):
    id: int
    created_at: datetime

    class Config:
        from_attributes = True

# ── User Schemas ───────────────────────────────────────────────
class UserCreate(BaseModel):
    name: str
    email: str
    password: str
    role: Optional[str] = "operator"

class UserResponse(BaseModel):
    id: int
    name: str
    email: str
    role: str
    is_active: bool

    class Config:
        from_attributes = True

class LoginRequest(BaseModel):
    email: str
    password: str

class TokenResponse(BaseModel):
    access_token: str
    token_type: str
    user: UserResponse

# ── Conflict Schemas ───────────────────────────────────────────
class ConflictBase(BaseModel):
    conflict_id: str
    type: str
    category: str
    train: str
    impact: str
    details: str
    resolution: str

class ConflictResponse(ConflictBase):
    id: int
    is_resolved: bool
    created_at: datetime

    class Config:
        from_attributes = True