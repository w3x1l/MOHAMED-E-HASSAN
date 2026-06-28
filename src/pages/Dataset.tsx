import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { UploadCloud, FileSpreadsheet, Loader2, CheckCircle, AlertCircle } from 'lucide-react';
import React, { useState, useRef, useEffect } from 'react';
import { uploadDataset, getDatasetStats } from '../lib/api';

export default function Dataset() {
  const { t } = useTranslation();
  const [dragActive, setDragActive] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [stats, setStats] = useState<any>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const res = await getDatasetStats();
      setStats(res.data);
    } catch (err) {
      // It's normal if no dataset is uploaded yet
    }
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const validateAndSetFile = (selectedFile: File) => {
    setError(null);
    setSuccess(false);
    if (!selectedFile.name.match(/\.(csv|xlsx)$/i)) {
      setError("Please upload a CSV or XLSX file.");
      setFile(null);
      return;
    }
    setFile(selectedFile);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      validateAndSetFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      validateAndSetFile(e.target.files[0]);
    }
  };

  const onButtonClick = () => {
    fileInputRef.current?.click();
  };

  const handleUpload = async () => {
    if (!file) return;
    setUploading(true);
    setError(null);
    setSuccess(false);
    
    try {
      const res = await uploadDataset(file);
      setStats(res.data);
      setSuccess(true);
      setFile(null);
    } catch (err: any) {
      setError(err.response?.data?.detail || "An error occurred during upload.");
    } finally {
      setUploading(false);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }} 
      animate={{ opacity: 1 }}
      className="space-y-6 max-w-4xl mx-auto"
    >
      <h1 className="text-3xl font-bold text-foreground">{t('dataset.title')}</h1>
      
      <div 
        className={`border-2 border-dashed rounded-2xl p-12 text-center transition-colors cursor-pointer ${
          dragActive ? "border-primary bg-primary/5" : "border-border bg-card hover:bg-foreground/5"
        }`}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        onClick={onButtonClick}
      >
        <input 
          ref={fileInputRef}
          type="file" 
          className="hidden" 
          accept=".csv,.xlsx" 
          onChange={handleChange}
        />
        <div className="flex flex-col items-center justify-center space-y-4">
          <div className="p-4 bg-primary/10 text-primary rounded-full">
            <UploadCloud className="w-12 h-12" />
          </div>
          <p className="text-lg font-medium text-foreground">
            {file ? file.name : t('dataset.drag_drop')}
          </p>
          <p className="text-sm text-foreground/50">Supports CSV, XLSX</p>
        </div>
      </div>

      <div className="flex justify-end">
        <button 
          onClick={handleUpload}
          disabled={!file || uploading}
          className="px-6 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 font-medium disabled:opacity-50 flex items-center gap-2"
        >
          {uploading && <Loader2 className="w-4 h-4 animate-spin" />}
          {t('dataset.upload_btn')}
        </button>
      </div>

      {error && (
        <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-lg flex items-center gap-3 text-red-600 dark:text-red-400">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <p className="text-sm font-medium">{error}</p>
        </div>
      )}

      {success && (
        <div className="p-4 bg-green-500/10 border border-green-500/20 rounded-lg flex items-center gap-3 text-green-600 dark:text-green-400">
          <CheckCircle className="w-5 h-5 flex-shrink-0" />
          <p className="text-sm font-medium">Dataset uploaded successfully. You can now proceed to training.</p>
        </div>
      )}

      <div className="bg-card border border-border rounded-xl p-6 shadow-sm">
        <div className="flex items-center gap-3 mb-6">
          <FileSpreadsheet className="text-primary w-6 h-6" />
          <h2 className="text-xl font-semibold">{t('dataset.stats')}</h2>
        </div>
        
        {stats ? (
          <div className="space-y-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="p-4 bg-background rounded-lg border border-border">
                <p className="text-sm text-foreground/60">Total Rows</p>
                <p className="text-2xl font-bold">{stats.rows}</p>
              </div>
              <div className="p-4 bg-background rounded-lg border border-border">
                <p className="text-sm text-foreground/60">Columns</p>
                <p className="text-2xl font-bold">{stats.columns}</p>
              </div>
              <div className="p-4 bg-background rounded-lg border border-border">
                <p className="text-sm text-foreground/60">Missing Values</p>
                <p className="text-2xl font-bold">{stats.missing_values}</p>
              </div>
              <div className="p-4 bg-background rounded-lg border border-border">
                <p className="text-sm text-foreground/60">Duplicates</p>
                <p className="text-2xl font-bold">{stats.duplicates}</p>
              </div>
            </div>
            
            <div className="pt-4 border-t border-border">
              <h3 className="text-lg font-medium mb-4">Feature Summary</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="text-xs text-foreground/60 uppercase bg-background border-b border-border">
                    <tr>
                      <th className="px-4 py-3">Feature</th>
                      <th className="px-4 py-3">Mean</th>
                      <th className="px-4 py-3">Std Dev</th>
                      <th className="px-4 py-3">Min</th>
                      <th className="px-4 py-3">Max</th>
                    </tr>
                  </thead>
                  <tbody>
                    {Object.entries(stats.feature_summary).map(([key, value]: [string, any]) => (
                      <tr key={key} className="border-b border-border hover:bg-foreground/5 transition-colors">
                        <td className="px-4 py-3 font-medium text-foreground">{key}</td>
                        <td className="px-4 py-3">{value.mean.toFixed(4)}</td>
                        <td className="px-4 py-3">{value.std.toFixed(4)}</td>
                        <td className="px-4 py-3">{value.min.toFixed(4)}</td>
                        <td className="px-4 py-3">{value.max.toFixed(4)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        ) : (
          <p className="text-foreground/60 text-sm">Upload a dataset to view its statistics.</p>
        )}
      </div>
    </motion.div>
  );
}
