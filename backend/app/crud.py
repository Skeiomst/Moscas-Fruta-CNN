# backend/app/crud.py
from sqlalchemy.orm import Session
from typing import Optional
from .models import User, Farm, Trap, Count, FarmAccess, UserInDB, FarmInDB, TrapInDB, CountInDB, FarmAccessInDB, UserCreate, FarmCreate, TrapCreate, CountCreate

from passlib.context import CryptContext
from datetime import datetime, timedelta
from sqlalchemy import extract, func, case, select
from sqlalchemy.sql import text

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

def get_password_hash(password: str) -> str:
    return pwd_context.hash(password)

def verify_password(plain_password: str, hashed_password: str) -> bool:
    return pwd_context.verify(plain_password, hashed_password)

# User CRUD
def create_user(db: Session, user: UserCreate) -> UserInDB:
    hashed_password = get_password_hash(user.password)
    db_user = User(username=user.username, password_hash=hashed_password, full_name=user.full_name)
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    return UserInDB.from_orm(db_user)

def get_user_by_username(db: Session, username: str) -> Optional[UserInDB]:
    user = db.query(User).filter(User.username == username).first()
    return UserInDB.from_orm(user) if user else None

# Farm CRUD
def create_farm(db: Session, farm: FarmCreate) -> FarmInDB:
    db_farm = Farm(**farm.dict())
    db.add(db_farm)
    db.commit()
    db.refresh(db_farm)
    return FarmInDB.from_orm(db_farm)

def get_farms_for_user(db: Session, user_id: int) -> list[FarmInDB]:
    farms = db.query(Farm).join(FarmAccess).filter(FarmAccess.iduser == user_id).all()
    return [FarmInDB.from_orm(f) for f in farms]

# Trap CRUD
def create_trap(db: Session, trap: TrapCreate) -> TrapInDB:
    db_trap = Trap(**trap.dict())
    db.add(db_trap)
    db.commit()
    db.refresh(db_trap)
    return TrapInDB.from_orm(db_trap)

# Count CRUD
def create_count(db: Session, count: CountCreate) -> CountInDB:
    db_count = Count(**count.dict())
    db.add(db_count)
    db.commit()
    db.refresh(db_count)
    return CountInDB.from_orm(db_count)

def create_count_from_prediction(db: Session, trap_id: int, counted_at: datetime, counts: dict, source: str) -> CountInDB:
    """
    Crea un nuevo registro de conteo a partir de los resultados de una predicción.

    Args:
        db (Session): La sesión de la base de datos.
        trap_id (int): El ID de la trampa asociada.
        counted_at (datetime): La fecha y hora en que se tomó la foto.
        counts (dict): Un diccionario con el conteo de cada insecto (ej. {'mosca': 10}).
        source (str): La fuente de los datos (ej. 'prediction_script').

    Returns:
        CountInDB: El objeto de conteo que fue creado.
    """
    # Mapea los nombres del diccionario a los campos del modelo
    # .get(key, 0) asegura que si un insecto no es detectado, se guarde un 0.
    db_count = Count(
        idtrap=trap_id,
        counted_at=counted_at,
        count_moscas=counts.get('mosca de la fruta', 0),
        count_mayates=counts.get('mayate', 0),
        count_chicharritas=counts.get('chicharrita', 0),
        count_otros=counts.get('bichos otros', 0), 
        source=source
    )
    db.add(db_count)
    db.commit()
    db.refresh(db_count)
    return CountInDB.from_orm(db_count)

# Dashboard data
def get_dashboard_data(db: Session, farm_id: int, start_date: datetime, end_date: datetime):
    # Total counts
    total_query = db.query(
        func.sum(Count.count_moscas).label('total')
    ).join(Trap).filter(
        Trap.farm_id == farm_id,
        Count.counted_at >= start_date,
        Count.counted_at <= end_date
    ).scalar() or 0

    daily_sums_subquery = select(
        func.sum(Count.count_moscas).label("daily_total")
    ).join(Trap).filter(
        Trap.farm_id == farm_id,
        Count.counted_at >= start_date,
        Count.counted_at <= end_date
    ).group_by(func.date(Count.counted_at)).subquery()

    # Average daily
    daily_avg_query = db.query(func.avg(daily_sums_subquery.c.daily_total)).scalar() or 0

    # Max and min with dates (assuming daily aggregation)
    daily_totals = db.query(
        func.date(Count.counted_at).label('date'),
        func.sum(Count.count_moscas).label('total')
    ).join(Trap).filter(
        Trap.farm_id == farm_id,
        Count.counted_at >= start_date,
        Count.counted_at <= end_date
    ).group_by(func.date(Count.counted_at)).all()

    max_total = max(daily_totals, key=lambda x: x.total) if daily_totals else None
    min_total = min(daily_totals, key=lambda x: x.total) if daily_totals else None

    # Previous period for changes
    prev_start = start_date - (end_date - start_date)
    prev_end = start_date - timedelta(days=1)
    prev_total = db.query(
        func.sum(Count.count_moscas).label('total')
    ).join(Trap).filter(
        Trap.farm_id == farm_id,
        Count.counted_at >= prev_start,
        Count.counted_at <= prev_end
    ).scalar() or 0

    total_change = ((total_query - prev_total) / prev_total * 100) if prev_total > 0 else 0

    prev_daily_sums_subquery = select(
        func.sum(Count.count_moscas).label("daily_total")
    ).join(Trap).filter(
        Trap.farm_id == farm_id,
        Count.counted_at >= prev_start,
        Count.counted_at <= prev_end
    ).group_by(func.date(Count.counted_at)).subquery()

    prev_daily_avg = db.query(func.avg(prev_daily_sums_subquery.c.daily_total)).scalar() or 0

    avg_change = ((daily_avg_query - prev_daily_avg) / prev_daily_avg * 100) if prev_daily_avg > 0 else 0

    kpis = {
        'Moscas contadas': {'value': total_query, 'change': round(total_change, 1)},
        'Promedio diario': {'value': round(daily_avg_query, 1), 'change': round(avg_change, 1)},
        'Máximo': {'value': max_total.total if max_total else 0, 'date': max_total.date.strftime('%Y-%m-%d') if max_total else ''},
        'Mínimo': {'value': min_total.total if min_total else 0, 'date': min_total.date.strftime('%Y-%m-%d') if min_total else ''},
    }

    # Chart data: daily totals
    chart = [{'label': dt.date.strftime('%Y-%m-%d'), 'total': dt.total} for dt in daily_totals]

    return {'kpis': kpis, 'chart': chart}