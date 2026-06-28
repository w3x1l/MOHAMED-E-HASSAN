import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowLeft, Atom } from 'lucide-react';

export default function Home() {
  const { t, i18n } = useTranslation();
  const isRTL = i18n.dir() === 'rtl';

  return (
    <div className="flex flex-col items-center justify-center min-h-[80vh] text-center space-y-8">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="p-6 bg-primary/10 rounded-full"
      >
        <Atom className="w-20 h-20 text-primary" />
      </motion.div>
      
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
        className="max-w-3xl space-y-4"
      >
        <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-foreground">
          {t('app.title')}
        </h1>
        <p className="text-xl text-foreground/70 font-medium">
          {t('app.subtitle')}
        </p>
        <p className="text-md text-foreground/60 max-w-2xl mx-auto">
          {t('app.description')}
        </p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
      >
        <Link 
          to="/dashboard"
          className="inline-flex items-center px-8 py-4 text-lg font-semibold text-primary-foreground bg-primary rounded-xl hover:bg-primary/90 transition-colors gap-3"
        >
          {t('home.start')}
          {isRTL ? <ArrowLeft className="w-5 h-5" /> : <ArrowRight className="w-5 h-5" />}
        </Link>
      </motion.div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5, delay: 0.4 }}
        className="pt-12 mt-12 border-t border-border w-full max-w-2xl text-sm text-foreground/50"
      >
        <p>{t('home.credits')}</p>
      </motion.div>
    </div>
  );
}
