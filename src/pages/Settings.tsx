import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { useTheme } from '../ThemeContext';

export default function Settings() {
  const { t, i18n } = useTranslation();
  const { theme, setTheme } = useTheme();

  const changeLanguage = (lng: string) => {
    i18n.changeLanguage(lng);
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }} 
      animate={{ opacity: 1 }}
      className="space-y-6 max-w-2xl mx-auto"
    >
      <h1 className="text-3xl font-bold text-foreground mb-8">{t('nav.settings')}</h1>
      
      <div className="bg-card border border-border rounded-xl p-6 shadow-sm space-y-8">
        
        {/* Language Settings */}
        <div className="space-y-4">
          <h2 className="text-xl font-semibold text-foreground">{t('settings.language')}</h2>
          <div className="flex gap-4">
            <button
              onClick={() => changeLanguage('en')}
              className={`px-6 py-3 rounded-lg font-medium transition-colors ${
                i18n.language === 'en' 
                  ? 'bg-primary text-primary-foreground' 
                  : 'bg-background border border-border text-foreground hover:bg-foreground/5'
              }`}
            >
              English
            </button>
            <button
              onClick={() => changeLanguage('ar')}
              className={`px-6 py-3 rounded-lg font-medium transition-colors ${
                i18n.language === 'ar' 
                  ? 'bg-primary text-primary-foreground' 
                  : 'bg-background border border-border text-foreground hover:bg-foreground/5'
              }`}
            >
              العربية
            </button>
          </div>
        </div>

        {/* Theme Settings */}
        <div className="space-y-4 pt-6 border-t border-border">
          <h2 className="text-xl font-semibold text-foreground">{t('settings.theme')}</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <button
              onClick={() => setTheme('light')}
              className={`px-4 py-3 rounded-lg font-medium transition-colors ${
                theme === 'light' 
                  ? 'bg-primary text-primary-foreground' 
                  : 'bg-background border border-border text-foreground hover:bg-foreground/5'
              }`}
            >
              {t('settings.light')}
            </button>
            <button
              onClick={() => setTheme('dark')}
              className={`px-4 py-3 rounded-lg font-medium transition-colors ${
                theme === 'dark' 
                  ? 'bg-primary text-primary-foreground' 
                  : 'bg-background border border-border text-foreground hover:bg-foreground/5'
              }`}
            >
              {t('settings.dark')}
            </button>
            <button
              onClick={() => setTheme('system')}
              className={`px-4 py-3 rounded-lg font-medium transition-colors ${
                theme === 'system' 
                  ? 'bg-primary text-primary-foreground' 
                  : 'bg-background border border-border text-foreground hover:bg-foreground/5'
              }`}
            >
              {t('settings.system')}
            </button>
          </div>
        </div>

      </div>
    </motion.div>
  );
}
