import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:8000/api',
});

export interface TrainingLog {
  id: number;
  timestamp: string;
  model_name: string;
  mae: number;
  rmse: number;
  r2_score: number;
  training_time: number;
}

export interface PredictionRecord {
  id: number;
  timestamp: string;
  model_used: string;
  fuel_enrichment: number;
  soluble_boron: number;
  burnable_poison: number;
  burnup: number;
  fuel_temperature: number;
  fuel_radius: number;
  lattice_pitch: number;
  moderator_density: number;
  predicted_k_inf: number;
}

export const uploadDataset = (file: File) => {
  const formData = new FormData();
  formData.append('file', file);
  return api.post('/dataset/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
};

export const getDatasetStats = () => {
  return api.get('/dataset-stats');
};

export const getDatasetPreview = () => {
  return api.get('/dataset-preview');
};

export const trainModels = () => {
  return api.post('/train');
};

export const predict = (data: any) => {
  return api.post('/predict', data);
};

export const getHistory = () => {
  return api.get<PredictionRecord[]>('/history');
};

export const getLogs = () => {
  return api.get<TrainingLog[]>('/logs');
};

export const getHealth = () => {
  return api.get('/health');
};

export default api;
