import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { useEffect, useState } from 'react';
import { getLogs, getHistory, getDatasetStats, TrainingLog, PredictionRecord } from '../lib/api';
import { Loader2 } from 'lucide-react';

export default function Dashboard() {
  const { t } = useTranslation();
  const [logs, setLogs] = useState<TrainingLog[]>([]);
  const [history, setHistory] = useState<PredictionRecord[]>([]);
  const [datasetStats, setDatasetStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [logsRes, historyRes, statsRes] = await Promise.allSettled([
          getLogs(), 
          getHistory(),
          getDatasetStats()
        ]);
        
        if (logsRes.status === 'fulfilled') setLogs(logsRes.value.data);
        if (historyRes.status === 'fulfilled') setHistory(historyRes.value.data);
        if (statsRes.status === 'fulfilled') setDatasetStats(statsRes.value.data);
      } catch (err) {
        console.error("Failed to fetch dashboard data");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const annLogs = logs.filter(l => l.model_name.includes('Neural Network')).reverse();
  const rfLogs = logs.filter(l => l.model_name.includes('Random Forest')).reverse();

  const chartData = annLogs.map((ann, idx) => {
    const rf = rfLogs[idx];
    return {
      name: `Run ${idx + 1}`,
      ann: ann.r2_score,
      rf: rf ? rf.r2_score : 0,
    };
  });

  const bestAnn = annLogs.length > 0 ? Math.max(...annLogs.map(l => l.r2_score)) : 0;
  const bestRf = rfLogs.length > 0 ? Math.max(...rfLogs.map(l => l.r2_score)) : 0;
  
  const bestModelName = bestAnn > bestRf ? 'ANN (MLPRegressor)' : bestRf > bestAnn ? 'Random Forest' : 'None trained';
  const bestScore = Math.max(bestAnn, bestRf);

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <motion.div 
      initial={{ opacity: 0 }} 
      animate={{ opacity: 1 }}
      className="space-y-6"
    >
      <h1 className="text-3xl font-bold text-foreground">{t('nav.dashboard')}</h1>
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-card border border-border p-6 rounded-xl shadow-sm">
          <h3 className="text-lg font-medium text-foreground/70 mb-2">Dataset Samples</h3>
          <p className="text-2xl font-bold text-foreground">
            {datasetStats ? datasetStats.rows : 0}
          </p>
          <p className="text-sm text-foreground/50 mt-1">Ready for training</p>
        </div>
        <div className="bg-card border border-border p-6 rounded-xl shadow-sm">
          <h3 className="text-lg font-medium text-foreground/70 mb-2">Current Best Model</h3>
          <p className="text-xl font-bold text-primary truncate" title={bestModelName}>{bestModelName}</p>
          <p className="text-sm text-foreground/50 mt-1">
            {bestScore > 0 ? `R² Score: ${bestScore.toFixed(4)}` : 'No models trained yet'}
          </p>
        </div>
        <div className="bg-card border border-border p-6 rounded-xl shadow-sm">
          <h3 className="text-lg font-medium text-foreground/70 mb-2">Training Runs</h3>
          <p className="text-2xl font-bold text-foreground">{Math.floor(logs.length / 2)}</p>
          <p className="text-sm text-foreground/50 mt-1">Completed cycles</p>
        </div>
        <div className="bg-card border border-border p-6 rounded-xl shadow-sm">
          <h3 className="text-lg font-medium text-foreground/70 mb-2">Total Predictions</h3>
          <p className="text-2xl font-bold text-foreground">{history.length}</p>
          <p className="text-sm text-foreground/50 mt-1">Recorded in history</p>
        </div>
      </div>
      <div className="bg-card border border-border p-6 rounded-xl shadow-sm h-[400px]">
        <h3 className="text-lg font-medium text-foreground/70 mb-4">R² Score Progression</h3>
        {chartData.length > 0 ? (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="colorAnn" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#2563eb" stopOpacity={0.8}/>
                  <stop offset="95%" stopColor="#2563eb" stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="colorRf" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#16a34a" stopOpacity={0.8}/>
                  <stop offset="95%" stopColor="#16a34a" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <XAxis dataKey="name" />
              <YAxis domain={['auto', 'auto']} />
              <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
              <Tooltip />
              <Area type="monotone" dataKey="ann" stroke="#2563eb" fillOpacity={1} fill="url(#colorAnn)" name="ANN Score" />
              <Area type="monotone" dataKey="rf" stroke="#16a34a" fillOpacity={1} fill="url(#colorRf)" name="RF Score" />
            </AreaChart>
          </ResponsiveContainer>
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <p className="text-foreground/50">Train a model to view progression charts</p>
          </div>
        )}
      </div>
    </motion.div>
  );
}

