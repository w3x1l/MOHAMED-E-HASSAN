from sqlalchemy import Column, Integer, Float, String, DateTime
from datetime import datetime
from .database import Base

class PredictionHistory(Base):
    __tablename__ = "prediction_history"

    id = Column(Integer, primary_key=True, index=True)
    timestamp = Column(DateTime, default=datetime.utcnow)
    model_used = Column(String, index=True)
    
    # Input Features
    fuel_enrichment = Column(Float)
    soluble_boron = Column(Float)
    burnable_poison = Column(Float)
    burnup = Column(Float)
    fuel_temperature = Column(Float)
    fuel_radius = Column(Float)
    lattice_pitch = Column(Float)
    moderator_density = Column(Float)
    
    # Output
    predicted_k_inf = Column(Float)

class TrainingLog(Base):
    __tablename__ = "training_logs"

    id = Column(Integer, primary_key=True, index=True)
    timestamp = Column(DateTime, default=datetime.utcnow)
    model_name = Column(String)
    
    # Metrics
    mae = Column(Float)
    rmse = Column(Float)
    r2_score = Column(Float)
    training_time = Column(Float)
