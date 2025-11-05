# backend/app/api/__init__.py
from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session
from datetime import timedelta, datetime
from pydantic import BaseModel
from typing import Dict
from ..auth import authenticate_user, create_access_token, get_current_user, ACCESS_TOKEN_EXPIRE_MINUTES
from ..crud import get_farms_for_user, get_dashboard_data, create_count_from_prediction
from ..models import UserInDB, FarmAccess
from ..database import get_db

router = APIRouter()

@router.post("/login")
async def login(form_data: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
    user = authenticate_user(db, form_data.username, form_data.password)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect username or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": user.username}, expires_delta=access_token_expires
    )
    return {"access_token": access_token, "token_type": "bearer"}

@router.get("/farms")
async def get_farms(current_user: UserInDB = Depends(get_current_user), db: Session = Depends(get_db)):
    farms = get_farms_for_user(db, current_user.idusers)
    return farms

@router.get("/dashboard/{farm_id}")
async def get_dashboard(farm_id: int, range: str = "7d", start: str = None, end: str = None,
                        current_user: UserInDB = Depends(get_current_user), db: Session = Depends(get_db)):
    # Check access
    access = db.query(FarmAccess).filter(FarmAccess.iduser == current_user.idusers, FarmAccess.idfarm == farm_id).first()
    if not access:
        raise HTTPException(status_code=403, detail="No access to this farm")

    # Determine date range
    end_date = datetime.now()
    if range == "7d":
        start_date = end_date - timedelta(days=7)
    elif range == "30d":
        start_date = end_date - timedelta(days=30)
    elif range == "90d":
        start_date = end_date - timedelta(days=90)
    else:
        try:
            start_date = datetime.fromisoformat(start)
            end_date = datetime.fromisoformat(end)
        except:
            raise HTTPException(status_code=400, detail="Invalid date range")

    data = get_dashboard_data(db, farm_id, start_date, end_date)
    return data

# --- MODELO PARA RECIBIR DATOS DE PREDICCIÓN ---
class PredictionPayload(BaseModel):
    idtrap: int
    counted_at: datetime
    counts: Dict[str, int]
    source: str = "prediction_script"


# --- NUEVO ENDPOINT PARA GUARDAR CONTEOS ---
@router.post("/counts")
async def save_prediction_count(payload: PredictionPayload, db: Session = Depends(get_db)):
    """
    Endpoint para recibir y guardar los resultados de una predicción de conteo.
    """
    try:
        new_count = create_count_from_prediction(
            db=db,
            trap_id=payload.idtrap,
            counted_at=payload.counted_at,
            counts=payload.counts,
            source=payload.source
        )
        return {"status": "success", "message": "Count saved successfully", "data": new_count}
    except Exception as e:
        # Si algo sale mal, devolvemos un error claro.
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"An error occurred: {str(e)}"
        )