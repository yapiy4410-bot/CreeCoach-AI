import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  X,
  Download,
  Smartphone,
  Laptop,
  Share2,
  PlusSquare,
  Compass,
  CheckCircle2,
  Zap,
  WifiOff,
  Sparkles,
  Layers,
  ArrowRight,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const InstallPwaModal: React.FC = () => {
  const { isPwaModalOpen, setIsPwaModalOpen, promptPwaInstall } = useApp();

  // Detect platform
  const getInitialTab = (): 'android' | 'ios' | 'desktop' => {
    if (typeof navigator === 'undefined') return 'android';
    const ua = navigator.userAgent || '';
    if (/iPad|iPhone|iPod/.test(ua)) return 'ios';
    if (/Android/.test(ua)) return 'android';
    return 'desktop';
  };

  const [activeTab, setActiveTab] = useState<'android' | 'ios' | 'desktop'>(getInitialTab);

  if (!isPwaModalOpen) return null;

  return (
    <AnimatePresence>
      <div
        id="pwa-install-modal-backdrop"
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-md overflow-y-auto"
        onClick={() => setIsPwaModalOpen(false)}
      >
        <motion.div
          id="pwa-install-modal-content"
          initial={{ opacity: 0, scale: 0.95, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 16 }}
          transition={{ duration: 0.2 }}
          onClick={(e) => e.stopPropagation()}
          className="relative w-full max-w-lg bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200/80 dark:border-slate-800 p-6 md:p-8 text-slate-800 dark:text-slate-100 overflow-hidden my-8"
        >
          {/* Header */}
          <div className="flex items-start justify-between gap-4 pb-5 border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-600 flex items-center justify-center text-white shadow-lg shadow-indigo-500/25 shrink-0">
                <Download className="w-6 h-6 animate-pulse" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
                  Installer CareerCoach IA
                  <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                    PWA Universelle
                  </span>
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Accédez à votre coach à tout moment, même sans connexion Internet
                </p>
              </div>
            </div>
            <button
              id="btn-close-pwa-modal"
              onClick={() => setIsPwaModalOpen(false)}
              className="p-2 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              aria-label="Fermer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Benefits Grid */}
          <div className="grid grid-cols-3 gap-2.5 my-5">
            <div className="p-3 rounded-2xl bg-indigo-50/80 dark:bg-indigo-950/30 border border-indigo-100/80 dark:border-indigo-900/40 text-center">
              <Zap className="w-4 h-4 text-indigo-600 dark:text-indigo-400 mx-auto mb-1" />
              <p className="text-[11px] font-bold text-slate-900 dark:text-white leading-tight">Zéro Téléchargement</p>
              <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">Léger & instantané</p>
            </div>
            <div className="p-3 rounded-2xl bg-emerald-50/80 dark:bg-emerald-950/30 border border-emerald-100/80 dark:border-emerald-900/40 text-center">
              <WifiOff className="w-4 h-4 text-emerald-600 dark:text-emerald-400 mx-auto mb-1" />
              <p className="text-[11px] font-bold text-slate-900 dark:text-white leading-tight">100% Hors-Ligne</p>
              <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">Documents sauvegardés</p>
            </div>
            <div className="p-3 rounded-2xl bg-violet-50/80 dark:bg-violet-950/30 border border-violet-100/80 dark:border-violet-900/40 text-center">
              <Sparkles className="w-4 h-4 text-violet-600 dark:text-violet-400 mx-auto mb-1" />
              <p className="text-[11px] font-bold text-slate-900 dark:text-white leading-tight">Plein Écran</p>
              <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">Expérience fluide</p>
            </div>
          </div>

          {/* Device Tabs */}
          <div className="flex p-1 bg-slate-100 dark:bg-slate-800/80 rounded-2xl gap-1 mb-5">
            <button
              id="tab-pwa-android"
              onClick={() => setActiveTab('android')}
              className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-semibold transition-all ${
                activeTab === 'android'
                  ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-300 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" />
              Android
            </button>
            <button
              id="tab-pwa-ios"
              onClick={() => setActiveTab('ios')}
              className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-semibold transition-all ${
                activeTab === 'ios'
                  ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-300 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" />
              iPhone & iPad
            </button>
            <button
              id="tab-pwa-desktop"
              onClick={() => setActiveTab('desktop')}
              className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-semibold transition-all ${
                activeTab === 'desktop'
                  ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-300 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              <Laptop className="w-3.5 h-3.5" />
              PC & Mac
            </button>
          </div>

          {/* Instructions Content */}
          <div className="space-y-3.5 text-xs text-slate-600 dark:text-slate-300 mb-6 bg-slate-50 dark:bg-slate-800/40 p-4 rounded-2xl border border-slate-100 dark:border-slate-800">
            {activeTab === 'android' && (
              <>
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-indigo-600 text-white flex items-center justify-center font-bold text-xs shrink-0 mt-0.5">
                    1
                  </div>
                  <div>
                    <p className="font-semibold text-slate-900 dark:text-white">Sur Google Chrome ou navigateur Android</p>
                    <p className="text-slate-500 dark:text-slate-400 mt-0.5">
                      Cliquez sur le bouton violet ci-dessous ou sur le menu <strong>(⋮)</strong> en haut à droite.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-indigo-600 text-white flex items-center justify-center font-bold text-xs shrink-0 mt-0.5">
                    2
                  </div>
                  <div>
                    <p className="font-semibold text-slate-900 dark:text-white">Choisir « Installer l'application »</p>
                    <p className="text-slate-500 dark:text-slate-400 mt-0.5">
                      Ou « Ajouter à l'écran d'accueil » pour finaliser en 1 seconde.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-emerald-600 text-white flex items-center justify-center font-bold text-xs shrink-0 mt-0.5">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                  </div>
                  <div>
                    <p className="font-semibold text-slate-900 dark:text-white">Prêt à l'emploi</p>
                    <p className="text-slate-500 dark:text-slate-400 mt-0.5">
                      L'icône CareerCoach IA apparaît directement parmi vos applications.
                    </p>
                  </div>
                </div>
              </>
            )}

            {activeTab === 'ios' && (
              <>
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-indigo-600 text-white flex items-center justify-center font-bold text-xs shrink-0 mt-0.5">
                    1
                  </div>
                  <div>
                    <p className="font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
                      Ouvrir dans Safari <Compass className="w-3.5 h-3.5 text-blue-500" />
                    </p>
                    <p className="text-slate-500 dark:text-slate-400 mt-0.5">
                      Assurez-vous d'être dans le navigateur <strong>Safari</strong> sur votre iPhone/iPad.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-indigo-600 text-white flex items-center justify-center font-bold text-xs shrink-0 mt-0.5">
                    2
                  </div>
                  <div>
                    <p className="font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
                      Appuyer sur le bouton Partager <Share2 className="w-3.5 h-3.5 text-indigo-500" />
                    </p>
                    <p className="text-slate-500 dark:text-slate-400 mt-0.5">
                      Situé dans la barre en bas de Safari (icône rectangle avec flèche vers le haut).
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-indigo-600 text-white flex items-center justify-center font-bold text-xs shrink-0 mt-0.5">
                    3
                  </div>
                  <div>
                    <p className="font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
                      « Sur l'écran d'accueil » <PlusSquare className="w-3.5 h-3.5 text-emerald-500" />
                    </p>
                    <p className="text-slate-500 dark:text-slate-400 mt-0.5">
                      Faites défiler vers le bas puis confirmez avec « Ajouter » en haut à droite.
                    </p>
                  </div>
                </div>
              </>
            )}

            {activeTab === 'desktop' && (
              <>
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-indigo-600 text-white flex items-center justify-center font-bold text-xs shrink-0 mt-0.5">
                    1
                  </div>
                  <div>
                    <p className="font-semibold text-slate-900 dark:text-white">Sur Chrome, Edge ou Brave</p>
                    <p className="text-slate-500 dark:text-slate-400 mt-0.5">
                      Regardez à droite dans la barre d'adresse de votre navigateur.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-indigo-600 text-white flex items-center justify-center font-bold text-xs shrink-0 mt-0.5">
                    2
                  </div>
                  <div>
                    <p className="font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
                      Cliquer sur l'icône Installer <Download className="w-3.5 h-3.5 text-indigo-500" />
                    </p>
                    <p className="text-slate-500 dark:text-slate-400 mt-0.5">
                      Un bouton « Installer CareerCoach IA » est présent dans la barre d'URL.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-emerald-600 text-white flex items-center justify-center font-bold text-xs shrink-0 mt-0.5">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                  </div>
                  <div>
                    <p className="font-semibold text-slate-900 dark:text-white">Fenêtre dédiée autonome</p>
                    <p className="text-slate-500 dark:text-slate-400 mt-0.5">
                      L'application s'exécute comme un logiciel natif Windows ou macOS.
                    </p>
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row items-center gap-3">
            <button
              id="btn-pwa-install-trigger"
              onClick={async () => {
                await promptPwaInstall();
              }}
              className="w-full sm:flex-1 py-3 px-5 rounded-2xl bg-gradient-to-r from-indigo-600 via-indigo-700 to-violet-600 text-white font-semibold text-sm shadow-lg shadow-indigo-500/25 hover:shadow-indigo-500/40 hover:scale-[1.01] active:scale-[0.99] transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <Download className="w-4 h-4" />
              Lancer l'installation directe
            </button>
            <button
              id="btn-pwa-modal-close"
              onClick={() => setIsPwaModalOpen(false)}
              className="w-full sm:w-auto py-3 px-5 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-semibold text-xs hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
            >
              Compris
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
