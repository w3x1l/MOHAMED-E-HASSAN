import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { getHistory, PredictionRecord } from '../lib/api';
import { Loader2, AlertCircle } from 'lucide-react';

export default function History() {
  const { t } = useTranslation();
  const [history, setHistory] = useState<PredictionRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      const response = await getHistory();
      setHistory(response.data);
    } catch (err: any) {
      setError(err.response?.data?.detail || "Failed to load history.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }} 
      animate={{ opacity: 1 }}
      className="space-y-6"
    >
      <h1 className="text-3xl font-bold text-foreground">{t('nav.history')}</h1>
      
      {error && (
        <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-lg flex items-center gap-3 text-red-600 dark:text-red-400">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <p className="text-sm font-medium">{error}</p>
        </div>
      )}

      <div className="bg-card border border-border rounded-xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-foreground/60 uppercase bg-background border-b border-border">
              <tr>
                <th className="px-6 py-3">Date</th>
                <th className="px-6 py-3">Model</th>
                <th className="px-6 py-3">Enrichment</th>
                <th className="px-6 py-3">Boron</th>
                <th className="px-6 py-3">Burnup</th>
                <th className="px-6 py-3">Temp</th>
                <th className="px-6 py-3 text-primary">Predicted K∞</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={7} className="px-6 py-8 text-center text-foreground/50">
                    <Loader2 className="w-6 h-6 animate-spin mx-auto" />
                  </td>
                </tr>
              ) : history.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-8 text-center text-foreground/50">
                    No prediction history available yet.
                  </td>
                </tr>
              ) : (
                history.map((record) => (
                  <tr key={record.id} className="border-b border-border hover:bg-foreground/5 transition-colors">
                    <td className="px-6 py-4">{new Date(record.timestamp).toLocaleString()}</td>
                    <td className="px-6 py-4 font-medium uppercase">{record.model_used}</td>
                    <td className="px-6 py-4">{record.fuel_enrichment}</td>
                    <td className="px-6 py-4">{record.soluble_boron}</td>
                    <td className="px-6 py-4">{record.burnup}</td>
                    <td className="px-6 py-4">{record.fuel_temperature}</td>
                    <td className="px-6 py-4 font-bold text-primary">{record.predicted_k_inf.toFixed(5)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </motion.div>
  );
}
