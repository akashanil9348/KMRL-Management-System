from sqlalchemy import Column, Integer, String, Float, DateTime, Boolean
from sqlalchemy.sql import func
from database import Base

class Train(Base):
    __tablename__ = "trains"

    id = Column(Integer, primary_key=True, index=True)
    train_id = Column(String, unique=True, index=True)
    name = Column(String)
    fleet = Column(String)
    fitness = Column(String)
    job_card = Column(String)
    branding = Column(String)
    mileage = Column(Float)
    score = Column(Integer)
    status = Column(String)
    last_service = Column(String)
    next_due = Column(String)
    created_at = Column(DateTime, server_default=func.now())
    updated_at = Column(DateTime, onupdate=func.now())

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String)
    email = Column(String, unique=True, index=True)
    password = Column(String)
    role = Column(String, default="operator")
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, server_default=func.now())

class Conflict(Base):
    __tablename__ = "conflicts"

    id = Column(Integer, primary_key=True, index=True)
    conflict_id = Column(String, unique=True)
    type = Column(String)
    category = Column(String)
    train = Column(String)
    impact = Column(String)
    details = Column(String)
    resolution = Column(String)
    is_resolved = Column(Boolean, default=False)
    created_at = Column(DateTime, server_default=func.now())