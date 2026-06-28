import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { BrainCircuit, Loader2, AlertCircle } from 'lucide-react';
import { useState } from 'react';
import { trainModels } from '../lib/api';

export default function Training() {
  const { t } = useTranslation();
  const [training, setTraining] = useState(false);
  const [results, setResults] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  const handleTrain = async () => {
    setTraining(true);
    setError(null);
    try {
      const response = await trainModels();
      setResults(response.data.results);
    } catch (err: any) {
      setError(err.response?.data?.detail || "An error occurred during training.");
    } finally {
      setTraining(false);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }} 
      animate={{ opacity: 1 }}
      className="space-y-6"
    >
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-foreground">{t('training.title')}</h1>
        <button 
          onClick={handleTrain}
          disabled={training}
          className="px-6 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 font-medium flex items-center gap-2 disabled:opacity-50"
        >
          {training ? <Loader2 className="w-5 h-5 animate-spin" /> : <BrainCircuit className="w-5 h-5" />}
          {training ? "Training..." : t('training.train_btn')}
        </button>
      </div>

      {error && (
        <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-lg flex items-center gap-3 text-red-600 dark:text-red-400">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <p className="text-sm font-medium">{error}</p>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-card border border-border rounded-xl p-6 shadow-sm">
          <h2 className="text-xl font-bold text-foreground mb-4">{t('training.ann')}</h2>
          <div className="space-y-4">
            <div className="p-4 bg-background rounded-lg border border-border">
              <p className="text-sm text-foreground/60 mb-1">{t('training.mae')}</p>
              <p className="text-2xl font-semibold">
                {results?.ann ? results.ann.mae.toFixed(5) : "---"}
              </p>
            </div>
            <div className="p-4 bg-background rounded-lg border border-border">
              <p className="text-sm text-foreground/60 mb-1">{t('training.rmse')}</p>
              <p className="text-2xl font-semibold">
                {results?.ann ? results.ann.rmse.toFixed(5) : "---"}
              </p>
            </div>
            <div className="p-4 bg-background rounded-lg border border-border">
              <p className="text-sm text-foreground/60 mb-1">{t('training.r2')}</p>
              <p className="text-2xl font-semibold">
                {results?.ann ? results.ann.r2_score.toFixed(5) : "---"}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-card border border-border rounded-xl p-6 shadow-sm">
          <h2 className="text-xl font-bold text-foreground mb-4">{t('training.rf')}</h2>
          <div className="space-y-4">
            <div className="p-4 bg-background rounded-lg border border-border">
              <p className="text-sm text-foreground/60 mb-1">{t('training.mae')}</p>
              <p className="text-2xl font-semibold">
                {results?.rf ? results.rf.mae.toFixed(5) : "---"}
              </p>
            </div>
            <div className="p-4 bg-background rounded-lg border border-border">
              <p className="text-sm text-foreground/60 mb-1">{t('training.rmse')}</p>
              <p className="text-2xl font-semibold">
                {results?.rf ? results.rf.rmse.toFixed(5) : "---"}
              </p>
            </div>
            <div className="p-4 bg-background rounded-lg border border-border">
              <p className="text-sm text-foreground/60 mb-1">{t('training.r2')}</p>
              <p className="text-2xl font-semibold">
                {results?.rf ? results.rf.r2_score.toFixed(5) : "---"}
              </p>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
