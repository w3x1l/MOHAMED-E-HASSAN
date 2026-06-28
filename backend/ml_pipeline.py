import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler
from sklearn.neural_network import MLPRegressor
from sklearn.ensemble import RandomForestRegressor
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score
import joblib
import time
import os

MODELS_DIR = "saved_models"
if not os.path.exists(MODELS_DIR):
    os.makedirs(MODELS_DIR)

class MLPipeline:
    def __init__(self):
        self.scaler = StandardScaler()
        # Feedforward Neural Network (MLP)
        self.ann_model = MLPRegressor(
            hidden_layer_sizes=(100, 50),
            activation='relu',
            solver='adam',
            max_iter=1000,
            random_state=42
        )
        # Random Forest Regressor
        self.rf_model = RandomForestRegressor(
            n_estimators=100,
            random_state=42
        )
        self.feature_columns = [
            'fuel_enrichment', 'soluble_boron', 'burnable_poison', 
            'burnup', 'fuel_temperature', 'fuel_radius', 
            'lattice_pitch', 'moderator_density'
        ]
        self.target_column = 'k_inf'
        self.is_trained = False

    def get_dataset_stats(self, file_path):
        if file_path.endswith('.csv'):
            df = pd.read_csv(file_path)
        elif file_path.endswith('.xlsx'):
            df = pd.read_excel(file_path)
        else:
            raise ValueError("Unsupported file format. Use CSV or XLSX.")
            
        # Verify required columns
        for col in self.feature_columns:
            if col not in df.columns:
                raise ValueError(f"Missing required feature column: {col}")
        
        missing_values = int(df.isnull().sum().sum())
        duplicates = int(df.duplicated().sum())
        
        # Clean for stats
        df_clean = df.dropna().drop_duplicates()
        
        summary = {}
        for col in self.feature_columns + ([self.target_column] if self.target_column in df.columns else []):
            if col in df_clean.columns:
                summary[col] = {
                    "mean": float(df_clean[col].mean()),
                    "std": float(df_clean[col].std()),
                    "min": float(df_clean[col].min()),
                    "max": float(df_clean[col].max())
                }
                
        preview = df_clean.head(5).to_dict(orient="records")
        
        return {
            "status": "success",
            "rows": len(df),
            "columns": len(df.columns),
            "missing_values": missing_values,
            "duplicates": duplicates,
            "feature_summary": summary,
            "preview": preview
        }

    def load_and_preprocess(self, file_path):
        if file_path.endswith('.csv'):
            df = pd.read_csv(file_path)
        elif file_path.endswith('.xlsx'):
            df = pd.read_excel(file_path)
        else:
            raise ValueError("Unsupported file format. Use CSV or XLSX.")
            
        # Basic preprocessing
        df = df.dropna()
        df = df.drop_duplicates()
        
        # Verify required columns
        for col in self.feature_columns + [self.target_column]:
            if col not in df.columns:
                raise ValueError(f"Missing required column: {col}")
                
        X = df[self.feature_columns]
        y = df[self.target_column]
        
        # Train, Validation (15%), Test (15%) splits
        # First split into 70% train, 30% temp
        X_train, X_temp, y_train, y_temp = train_test_split(X, y, test_size=0.30, random_state=42)
        # Then split temp into 15% val, 15% test
        X_val, X_test, y_val, y_test = train_test_split(X_temp, y_temp, test_size=0.50, random_state=42)
        
        # Scale features
        self.scaler.fit(X_train)
        X_train_scaled = self.scaler.transform(X_train)
        X_val_scaled = self.scaler.transform(X_val)
        X_test_scaled = self.scaler.transform(X_test)
        
        return X_train_scaled, X_val_scaled, X_test_scaled, y_train, y_val, y_test

    def train_models(self, X_train, y_train, X_test, y_test):
        results = {}
        
        # Train ANN
        start_time = time.time()
        self.ann_model.fit(X_train, y_train)
        ann_time = time.time() - start_time
        
        ann_pred = self.ann_model.predict(X_test)
        results['ann'] = {
            'model_name': 'Artificial Neural Network',
            'mae': float(mean_absolute_error(y_test, ann_pred)),
            'rmse': float(np.sqrt(mean_squared_error(y_test, ann_pred))),
            'r2_score': float(r2_score(y_test, ann_pred)),
            'training_time': float(ann_time)
        }
        
        # Train RF
        start_time = time.time()
        self.rf_model.fit(X_train, y_train)
        rf_time = time.time() - start_time
        
        rf_pred = self.rf_model.predict(X_test)
        results['rf'] = {
            'model_name': 'Random Forest Regressor',
            'mae': float(mean_absolute_error(y_test, rf_pred)),
            'rmse': float(np.sqrt(mean_squared_error(y_test, rf_pred))),
            'r2_score': float(r2_score(y_test, rf_pred)),
            'training_time': float(rf_time)
        }
        
        self.is_trained = True
        self.save_models()
        return results

    def save_models(self):
        joblib.dump(self.scaler, os.path.join(MODELS_DIR, 'scaler.pkl'))
        joblib.dump(self.ann_model, os.path.join(MODELS_DIR, 'ann_model.pkl'))
        joblib.dump(self.rf_model, os.path.join(MODELS_DIR, 'rf_model.pkl'))

    def load_models(self):
        if os.path.exists(os.path.join(MODELS_DIR, 'scaler.pkl')):
            self.scaler = joblib.load(os.path.join(MODELS_DIR, 'scaler.pkl'))
            self.ann_model = joblib.load(os.path.join(MODELS_DIR, 'ann_model.pkl'))
            self.rf_model = joblib.load(os.path.join(MODELS_DIR, 'rf_model.pkl'))
            self.is_trained = True
            return True
        return False

    def predict(self, input_data: dict, model_type: str = 'ann'):
        if not self.is_trained:
            if not self.load_models():
                raise Exception("Models are not trained yet.")
                
        # Create DataFrame from input
        df = pd.DataFrame([input_data])
        X = df[self.feature_columns]
        
        # Scale
        X_scaled = self.scaler.transform(X)
        
        # Predict
        if model_type == 'ann':
            pred = self.ann_model.predict(X_scaled)
        elif model_type == 'rf':
            pred = self.rf_model.predict(X_scaled)
        else:
            raise ValueError("Unknown model type. Choose 'ann' or 'rf'.")
            
        return float(pred[0])

# Global instance
pipeline = MLPipeline()
