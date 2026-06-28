from fastapi import FastAPI, Depends, HTTPException, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
import shutil
import os
import tempfile

from . import models, schemas
from .database import engine, SessionLocal
from .ml_pipeline import pipeline

models.Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="K∞ Prediction API",
    description="Backend for Infinite Neutron Multiplication Factor Prediction",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

# Temporary file storage for datasets
UPLOAD_DIR = "uploaded_datasets"
if not os.path.exists(UPLOAD_DIR):
    os.makedirs(UPLOAD_DIR)

@app.get("/api/health")
def health_check():
    return {"status": "ok", "models_loaded": pipeline.is_trained or pipeline.load_models()}

@app.post("/api/dataset/upload")
async def upload_dataset(file: UploadFile = File(...)):
    if not file.filename.endswith(('.csv', '.xlsx')):
        raise HTTPException(status_code=400, detail="Only CSV and XLSX files are supported")
    
    file_path = os.path.join(UPLOAD_DIR, "latest_dataset" + os.path.splitext(file.filename)[1])
    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)
        
    try:
        stats = pipeline.get_dataset_stats(file_path)
        return stats
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.get("/api/dataset-stats")
def get_dataset_stats():
    files = os.listdir(UPLOAD_DIR)
    if not files:
        raise HTTPException(status_code=404, detail="No dataset uploaded yet")
    file_path = os.path.join(UPLOAD_DIR, files[0])
    try:
        stats = pipeline.get_dataset_stats(file_path)
        return stats
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/dataset-preview")
def get_dataset_preview():
    files = os.listdir(UPLOAD_DIR)
    if not files:
        raise HTTPException(status_code=404, detail="No dataset uploaded yet")
    file_path = os.path.join(UPLOAD_DIR, files[0])
    try:
        stats = pipeline.get_dataset_stats(file_path)
        return {"preview": stats["preview"]}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/train")
def train_models(db: Session = Depends(get_db)):
    # Find latest uploaded dataset
    files = os.listdir(UPLOAD_DIR)
    if not files:
        raise HTTPException(status_code=400, detail="No dataset uploaded yet.")
    
    file_path = os.path.join(UPLOAD_DIR, files[0])
    
    try:
        X_train, X_val, X_test, y_train, y_val, y_test = pipeline.load_and_preprocess(file_path)
        results = pipeline.train_models(X_train, y_train, X_test, y_test)
        
        # Log training results to DB
        for model_key, res in results.items():
            log = models.TrainingLog(
                model_name=res['model_name'],
                mae=res['mae'],
                rmse=res['rmse'],
                r2_score=res['r2_score'],
                training_time=res['training_time']
            )
            db.add(log)
        db.commit()
        
        return {"message": "Training completed successfully", "results": results}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/predict", response_model=schemas.PredictionOutput)
def predict(input_data: schemas.PredictionInput, db: Session = Depends(get_db)):
    try:
        pred_value = pipeline.predict(input_data.dict(exclude={'model_type'}), model_type=input_data.model_type)
        
        # Save history to DB
        history = models.PredictionHistory(
            model_used=input_data.model_type,
            fuel_enrichment=input_data.fuel_enrichment,
            soluble_boron=input_data.soluble_boron,
            burnable_poison=input_data.burnable_poison,
            burnup=input_data.burnup,
            fuel_temperature=input_data.fuel_temperature,
            fuel_radius=input_data.fuel_radius,
            lattice_pitch=input_data.lattice_pitch,
            moderator_density=input_data.moderator_density,
            predicted_k_inf=pred_value
        )
        db.add(history)
        db.commit()
        db.refresh(history)
        
        return schemas.PredictionOutput(
            predicted_k_inf=pred_value,
            model_used=input_data.model_type,
            timestamp=history.timestamp
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/history")
def get_prediction_history(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    history = db.query(models.PredictionHistory).order_by(models.PredictionHistory.timestamp.desc()).offset(skip).limit(limit).all()
    return history

@app.get("/api/logs")
def get_training_logs(db: Session = Depends(get_db)):
    logs = db.query(models.TrainingLog).order_by(models.TrainingLog.timestamp.desc()).limit(20).all()
    return logs
