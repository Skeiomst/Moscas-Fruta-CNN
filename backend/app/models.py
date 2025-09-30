# backend/app/models.py
from sqlalchemy import Column, Integer, String, Boolean, ForeignKey, DateTime, func, text
from sqlalchemy.orm import relationship
from sqlalchemy.ext.declarative import declarative_base
from pydantic import BaseModel
from typing import Optional
from datetime import datetime
import pytz

Base = declarative_base()

mexico_tz = pytz.timezone('America/Mexico_City')

class User(Base):
    __tablename__ = 'tblusers'
    idusers = Column(Integer, primary_key=True, autoincrement=True)
    username = Column(String, unique=True, nullable=False)
    password_hash = Column(String, nullable=False)
    full_name = Column(String)
    active = Column(Boolean, default=True)
    created_at = Column(DateTime, server_default=func.timezone('America/Mexico_City', func.now()))

    farm_accesses = relationship('FarmAccess', back_populates='user')

class Farm(Base):
    __tablename__ = 'tblfarms'
    idfarms = Column(Integer, primary_key=True, autoincrement=True)
    name = Column(String)
    location = Column(String)
    created_at = Column(DateTime, server_default=func.timezone('America/Mexico_City', func.now()))

    traps = relationship('Trap', back_populates='farm')
    farm_accesses = relationship('FarmAccess', back_populates='farm')

class Trap(Base):
    __tablename__ = 'tbltraps'
    idtraps = Column(Integer, primary_key=True, autoincrement=True)
    farm_id = Column(Integer, ForeignKey('tblfarms.idfarms', ondelete='CASCADE'))
    name = Column(String)
    position = Column(String)
    created_at = Column(DateTime, server_default=func.timezone('America/Mexico_City', func.now()))

    farm = relationship('Farm', back_populates='traps')
    counts = relationship('Count', back_populates='trap')

class Count(Base):
    __tablename__ = 'tblcounts'
    idcount = Column(Integer, primary_key=True, autoincrement=True)
    idtrap = Column(Integer, ForeignKey('tbltraps.idtraps', ondelete='CASCADE'))
    counted_at = Column(DateTime, nullable=False)
    count_moscas = Column(Integer, nullable=False)
    count_mayates = Column(Integer, nullable=False)
    count_chicharritas = Column(Integer, nullable=False)
    count_otros = Column(Integer, nullable=False)
    source = Column(String)
    created_at = Column(DateTime, server_default=func.timezone('America/Mexico_City', func.now()))

    trap = relationship('Trap', back_populates='counts')

class FarmAccess(Base):
    __tablename__ = 'tblfarm_access'
    idfarm_access = Column(Integer, primary_key=True, autoincrement=True)
    iduser = Column(Integer, ForeignKey('tblusers.idusers', ondelete='CASCADE'))
    idfarm = Column(Integer, ForeignKey('tblfarms.idfarms', ondelete='CASCADE'))
    role = Column(String, default='viewer')
    created_at = Column(DateTime, server_default=func.timezone('America/Mexico_City', func.now()))

    user = relationship('User', back_populates='farm_accesses')
    farm = relationship('Farm', back_populates='farm_accesses')

# Pydantic models for API
class UserBase(BaseModel):
    username: str
    full_name: Optional[str] = None

class UserCreate(UserBase):
    password: str

class UserInDB(UserBase):
    idusers: int
    password_hash: str
    active: bool
    created_at: datetime

    class Config:
        from_attributes = True

class LoginRequest(BaseModel):
    username: str
    password: str

class FarmBase(BaseModel):
    name: str
    location: Optional[str] = None

class FarmCreate(FarmBase):
    pass

class FarmInDB(FarmBase):
    idfarms: int
    created_at: datetime

    class Config:
        from_attributes = True

class TrapBase(BaseModel):
    name: str
    position: Optional[str] = None

class TrapCreate(TrapBase):
    farm_id: int

class TrapInDB(TrapBase):
    idtraps: int
    farm_id: int
    created_at: datetime

    class Config:
        from_attributes = True

class CountBase(BaseModel):
    counted_at: datetime
    count_moscas: int
    count_mayates: int
    count_chicharritas: int
    count_otros: int
    source: Optional[str] = None

class CountCreate(CountBase):
    idtrap: int

class CountInDB(CountBase):
    idcount: int
    idtrap: int
    created_at: datetime

    class Config:
        from_attributes = True

class FarmAccessBase(BaseModel):
    role: str = 'viewer'

class FarmAccessCreate(FarmAccessBase):
    iduser: int
    idfarm: int

class FarmAccessInDB(FarmAccessBase):
    idfarm_access: int
    iduser: int
    idfarm: int
    created_at: datetime

    class Config:
        from_attributes = True