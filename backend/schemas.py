from pydantic import BaseModel, Field
from datetime import datetime
from typing import Optional

class PredictionInput(BaseModel):
    fuel_enrichment: float = Field(..., ge=1.0, le=5.0, description="Fuel Enrichment (%)")
    soluble_boron: float = Field(..., ge=0.0, le=2500.0, description="Soluble Boron Concentration (ppm)")
    burnable_poison: float = Field(..., ge=0.0, le=6.0, description="Burnable Poison (Gd wt%)")
    burnup: float = Field(..., ge=0.0, le=60.0, description="Burnup (MWd/tU)")
    fuel_temperature: float = Field(..., ge=600.0, le=1200.0, description="Fuel Temperature (K)")
    fuel_radius: float = Field(..., ge=0.39, le=0.43, description="Fuel Radius (cm)")
    lattice_pitch: float = Field(..., ge=1.24, le=1.34, description="Lattice Pitch (cm)")
    moderator_density: float = Field(..., ge=0.60, le=0.75, description="Moderator Density (g/cm³)")
    model_type: str = Field(default="ann", description="Model to use: 'ann' or 'rf'")

class PredictionOutput(BaseModel):
    predicted_k_inf: float
    model_used: str
    timestamp: datetime

class TrainingResult(BaseModel):
    model_name: str
    mae: float
    rmse: float
    r2_score: float
    training_time: float
