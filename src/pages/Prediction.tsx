import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { useState } from 'react';
import { predict } from '../lib/api';
import { Loader2, AlertCircle } from 'lucide-react';

type PredictForm = {
  fuel_enrichment: number;
  soluble_boron: number;
  burnable_poison: number;
  burnup: number;
  fuel_temperature: number;
  fuel_radius: number;
  lattice_pitch: number;
  moderator_density: number;
  model_type: string;
};

export default function Prediction() {
  const { t } = useTranslation();
  const { register, handleSubmit } = useForm<PredictForm>({
    defaultValues: {
      model_type: 'ann'
    }
  });
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  const onSubmit = async (data: PredictForm) => {
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const payload = {
        ...data,
        fuel_enrichment: Number(data.fuel_enrichment),
        soluble_boron: Number(data.soluble_boron),
        burnable_poison: Number(data.burnable_poison),
        burnup: Number(data.burnup),
        fuel_temperature: Number(data.fuel_temperature),
        fuel_radius: Number(data.fuel_radius),
        lattice_pitch: Number(data.lattice_pitch),
        moderator_density: Number(data.moderator_density),
      };
      const response = await predict(payload);
      setResult(response.data.predicted_k_inf);
    } catch (err: any) {
      setError(err.response?.data?.detail || "An error occurred during prediction. Make sure models are trained.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }} 
      animate={{ opacity: 1 }}
      className="space-y-6 max-w-5xl mx-auto"
    >
      <h1 className="text-3xl font-bold text-foreground">{t('prediction.title')}</h1>
      
      {error && (
        <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-lg flex items-center gap-3 text-red-600 dark:text-red-400">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <p className="text-sm font-medium">{error}</p>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-card border border-border p-6 rounded-xl shadow-sm">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="mb-4">
              <label className="block text-sm font-medium text-foreground/80 mb-2">Select Model</label>
              <div className="flex gap-4">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="radio" value="ann" {...register('model_type')} className="text-primary focus:ring-primary/50" />
                  <span className="text-sm text-foreground">Artificial Neural Network (ANN)</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="radio" value="rf" {...register('model_type')} className="text-primary focus:ring-primary/50" />
                  <span className="text-sm text-foreground">Random Forest</span>
                </label>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-foreground/80 mb-1">{t('prediction.fuel_enrichment')} (1-5)</label>
                <input type="number" step="0.01" {...register('fuel_enrichment', { required: true })} className="w-full px-3 py-2 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/50" />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground/80 mb-1">{t('prediction.soluble_boron')} (0-2500)</label>
                <input type="number" step="1" {...register('soluble_boron', { required: true })} className="w-full px-3 py-2 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/50" />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground/80 mb-1">{t('prediction.burnable_poison')} (0-6)</label>
                <input type="number" step="0.01" {...register('burnable_poison', { required: true })} className="w-full px-3 py-2 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/50" />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground/80 mb-1">{t('prediction.burnup')} (0-60)</label>
                <input type="number" step="0.1" {...register('burnup', { required: true })} className="w-full px-3 py-2 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/50" />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground/80 mb-1">{t('prediction.fuel_temperature')} (600-1200)</label>
                <input type="number" step="1" {...register('fuel_temperature', { required: true })} className="w-full px-3 py-2 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/50" />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground/80 mb-1">{t('prediction.fuel_radius')} (0.39-0.43)</label>
                <input type="number" step="0.001" {...register('fuel_radius', { required: true })} className="w-full px-3 py-2 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/50" />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground/80 mb-1">{t('prediction.lattice_pitch')} (1.24-1.34)</label>
                <input type="number" step="0.01" {...register('lattice_pitch', { required: true })} className="w-full px-3 py-2 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/50" />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground/80 mb-1">{t('prediction.moderator_density')} (0.60-0.75)</label>
                <input type="number" step="0.01" {...register('moderator_density', { required: true })} className="w-full px-3 py-2 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/50" />
              </div>
            </div>
            <div className="pt-4">
              <button 
                type="submit" 
                disabled={loading}
                className="w-full py-3 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 font-medium transition-colors flex justify-center items-center gap-2 disabled:opacity-50"
              >
                {loading && <Loader2 className="w-5 h-5 animate-spin" />}
                {t('prediction.predict_btn')}
              </button>
            </div>
          </form>
        </div>

        <div className="bg-card border border-border p-6 rounded-xl shadow-sm flex flex-col items-center justify-center text-center">
          <h2 className="text-xl font-bold text-foreground mb-4">{t('prediction.result')}</h2>
          <div className="w-48 h-48 rounded-full border-8 border-primary/20 flex items-center justify-center bg-background">
            <span className="text-4xl font-bold text-primary">
              {result !== null ? result.toFixed(5) : "---"}
            </span>
          </div>
          <p className="mt-6 text-sm text-foreground/60">Enter the 8 parameters and click predict to see the estimated Infinite Neutron Multiplication Factor.</p>
        </div>
      </div>
    </motion.div>
  );
}
