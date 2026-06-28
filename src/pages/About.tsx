import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';

export default function About() {
  const { t } = useTranslation();

  return (
    <motion.div 
      initial={{ opacity: 0 }} 
      animate={{ opacity: 1 }}
      className="space-y-6 max-w-4xl mx-auto"
    >
      <h1 className="text-3xl font-bold text-foreground mb-8">{t('about.title')}</h1>
      
      <div className="bg-card border border-border rounded-xl p-8 shadow-sm space-y-8">
        <div className="space-y-2 text-center md:text-start">
          <h2 className="text-2xl font-bold text-primary">{t('app.title')}</h2>
          <p className="text-foreground/70">{t('app.subtitle')}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-6 border-t border-border">
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-foreground border-b border-border pb-2">Credits</h3>
            <ul className="space-y-3 text-foreground/80">
              <li className="font-medium text-primary">{t('about.research_owner')}</li>
              <li>{t('about.developer')}</li>
              <li>{t('about.supervisor')}</li>
            </ul>
          </div>
          
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-foreground border-b border-border pb-2">Institution</h3>
            <ul className="space-y-3 text-foreground/80">
              <li>{t('about.university')}</li>
              <li>{t('about.faculty')}</li>
              <li>{t('about.department')}</li>
            </ul>
          </div>
        </div>

        <div className="pt-6 border-t border-border space-y-4">
          <h3 className="text-lg font-semibold text-foreground">{t('about.methodology')}</h3>
          <p className="text-foreground/80 leading-relaxed">
            {t('about.methodology_text')}
          </p>
        </div>

        <div className="p-4 bg-yellow-500/10 border border-yellow-500/20 rounded-lg">
          <p className="text-yellow-600 dark:text-yellow-400 text-sm font-medium">
            {t('about.disclaimer')}
          </p>
        </div>
      </div>
    </motion.div>
  );
}
