from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from datetime import datetime, timedelta
from typing import List, Optional
from jose import JWTError, jwt
from passlib.context import CryptContext
import os
from dotenv import load_dotenv

from database import engine, get_db, Base
from models import Train, User, Conflict
from schemas import (
    TrainCreate, TrainUpdate, TrainResponse,
    UserCreate, UserResponse, LoginRequest, TokenResponse,
    ConflictBase, ConflictResponse
)

load_dotenv()

# ── App Setup ──────────────────────────────────────────────────
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="KMRL AI Induction API",
    description="Backend API for Kochi Metro Rail Limited Train Induction System",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Auth Setup ─────────────────────────────────────────────────
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
SECRET_KEY = os.getenv("SECRET_KEY")
ALGORITHM = os.getenv("ALGORITHM", "HS256")
ACCESS_TOKEN_EXPIRE_MINUTES = int(os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", "30"))
if not SECRET_KEY:
    SECRET_KEY = "dev-only-secret-key"

def hash_password(password: str):
    return pwd_context.hash(password)

def verify_password(plain, hashed):
    return pwd_context.verify(plain, hashed)

def create_token(data: dict):
    to_encode = data.copy()
    expire = datetime.utcnow() + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)

# ── Root ───────────────────────────────────────────────────────
@app.get("/")
def root():
    return {"message": "KMRL AI Induction API is running!", "version": "1.0.0"}

# ── Auth Routes ────────────────────────────────────────────────
@app.post("/auth/register", response_model=UserResponse)
def register(user: UserCreate, db: Session = Depends(get_db)):
    existing = db.query(User).filter(User.email == user.email).first()
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    new_user = User(
        name=user.name,
        email=user.email,
        password=hash_password(user.password),
        role=user.role
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    return new_user

@app.post("/auth/login", response_model=TokenResponse)
def login(request: LoginRequest, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == request.email).first()
    if not user or not verify_password(request.password, user.password):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    token = create_token({"sub": user.email})
    return {"access_token": token, "token_type": "bearer", "user": user}

# ── Train Routes ───────────────────────────────────────────────
@app.get("/trains", response_model=List[TrainResponse])
def get_trains(db: Session = Depends(get_db)):
    return db.query(Train).all()

@app.get("/trains/{train_id}", response_model=TrainResponse)
def get_train(train_id: str, db: Session = Depends(get_db)):
    train = db.query(Train).filter(Train.train_id == train_id).first()
    if not train:
        raise HTTPException(status_code=404, detail="Train not found")
    return train

@app.post("/trains", response_model=TrainResponse)
def create_train(train: TrainCreate, db: Session = Depends(get_db)):
    new_train = Train(**train.dict())
    db.add(new_train)
    db.commit()
    db.refresh(new_train)
    return new_train

@app.put("/trains/{train_id}", response_model=TrainResponse)
def update_train(train_id: str, update: TrainUpdate, db: Session = Depends(get_db)):
    train = db.query(Train).filter(Train.train_id == train_id).first()
    if not train:
        raise HTTPException(status_code=404, detail="Train not found")
    for key, value in update.dict(exclude_unset=True).items():
        setattr(train, key, value)
    db.commit()
    db.refresh(train)
    return train

@app.delete("/trains/{train_id}")
def delete_train(train_id: str, db: Session = Depends(get_db)):
    train = db.query(Train).filter(Train.train_id == train_id).first()
    if not train:
        raise HTTPException(status_code=404, detail="Train not found")
    db.delete(train)
    db.commit()
    return {"message": f"Train {train_id} deleted successfully"}

# ── Conflict Routes ────────────────────────────────────────────
@app.get("/conflicts", response_model=List[ConflictResponse])
def get_conflicts(db: Session = Depends(get_db)):
    return db.query(Conflict).all()

@app.put("/conflicts/{conflict_id}/resolve")
def resolve_conflict(conflict_id: str, db: Session = Depends(get_db)):
    conflict = db.query(Conflict).filter(Conflict.conflict_id == conflict_id).first()
    if not conflict:
        raise HTTPException(status_code=404, detail="Conflict not found")
    conflict.is_resolved = True
    db.commit()
    return {"message": f"Conflict {conflict_id} resolved successfully"}

# ── Export Routes ──────────────────────────────────────────────
@app.get("/export/trains/excel")
def export_excel(db: Session = Depends(get_db)):
    from openpyxl import Workbook
    from fastapi.responses import StreamingResponse
    import io

    trains = db.query(Train).all()
    wb = Workbook()
    ws = wb.active
    ws.title = "Train Data"
    ws.append(["Train ID", "Name", "Fleet", "Fitness", "Job Card", "Branding", "Mileage", "Score", "Status"])
    for t in trains:
        ws.append([t.train_id, t.name, t.fleet, t.fitness, t.job_card, t.branding, t.mileage, t.score, t.status])

    stream = io.BytesIO()
    wb.save(stream)
    stream.seek(0)
    return StreamingResponse(stream, media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
                             headers={"Content-Disposition": "attachment; filename=kmrl-trains.xlsx"})
