import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useApp } from '../../context/AppContext';
import { offlineStorage } from '../../services/offlineStorage';
import { StoredCV, CoverLetter, OfflineStorageStats } from '../../types';
import { exportCVToPDF, exportCoverLetterToPDF } from '../../utils/pdfGenerator';
import { CoverLetterPaperSheet } from '../cover-letter/CoverLetterPaperSheet';
import {
  HardDrive,
  Wifi,
  WifiOff,
  FileText,
  FileSignature,
  Download,
  Trash2,
  RefreshCw,
  Upload,
  Database,
  Layers,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  AlertCircle,
  PieChart,
  CheckCircle2,
  FileCode,
} from 'lucide-react';

export const OfflineStorageView: React.FC = () => {
  const { user } = useAuth();
  const { addToast, networkStatus } = useApp();

  const [activeTab, setActiveTab] = useState<'cvs' | 'letters'>('cvs');
  const [cvs, setCvs] = useState<StoredCV[]>([]);
  const [letters, setLetters] = useState<CoverLetter[]>([]);
  const [stats, setStats] = useState<OfflineStorageStats | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);

  // Selected item modal / preview
  const [selectedCV, setSelectedCV] = useState<StoredCV | null>(null);
  const [selectedLetter, setSelectedLetter] = useState<CoverLetter | null>(null);

  const loadAllOfflineData = async (showToast = false) => {
    if (showToast) setIsRefreshing(true);
    else setIsLoading(true);

    try {
      const [storedCvs, storedLetters, storageStats] = await Promise.all([
        offlineStorage.getAllCVsOffline(),
        offlineStorage.getAllCoverLettersOffline(),
        offlineStorage.getOfflineStats(),
      ]);

      setCvs(storedCvs);
      setLetters(storedLetters);
      setStats(storageStats);

      if (showToast) {
        const exactBytes = storageStats?.totalExactBytes || 0;
        addToast({
          type: 'success',
          title: 'Stockage recalculé',
          message: `Espace réel mesuré : ${formatBytes(exactBytes)} (${exactBytes.toLocaleString('fr-FR')} octets exacts).`,
        });
      }
    } catch (err) {
      console.error('Erreur lecture IndexedDB:', err);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    loadAllOfflineData();
  }, []);

  const handleDeleteCV = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    await offlineStorage.deleteCVOffline(id);
    setCvs(prev => prev.filter(c => c.id !== id));
    if (selectedCV?.id === id) setSelectedCV(null);
    await loadAllOfflineData();
    addToast({
      type: 'info',
      title: 'CV retiré du cache',
      message: 'L\'analyse a été supprimée d\'IndexedDB et l\'espace a été mis à jour.',
    });
  };

  const handleDeleteLetter = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    await offlineStorage.deleteCoverLetterOffline(id);
    setLetters(prev => prev.filter(l => l.id !== id));
    if (selectedLetter?.id === id) setSelectedLetter(null);
    await loadAllOfflineData();
    addToast({
      type: 'info',
      title: 'Lettre retirée du cache',
      message: 'Le document a été supprimé d\'IndexedDB et l\'espace a été libéré.',
    });
  };

  const handleExportBackup = async () => {
    try {
      const jsonStr = await offlineStorage.exportOfflineBackup();
      const blob = new Blob([jsonStr], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `CareerCoachIA_Sauvegarde_${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      addToast({
        type: 'success',
        title: 'Sauvegarde exportée',
        message: 'Vos analyses et documents ont été sauvegardés sous format JSON sécurisé.',
      });
    } catch (e) {
      addToast({
        type: 'error',
        title: 'Échec de l\'export',
        message: 'Impossible de générer le fichier de sauvegarde.',
      });
    }
  };

  const handleImportBackup = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const res = await offlineStorage.importOfflineBackup(reader.result as string);
        await loadAllOfflineData();
        addToast({
          type: 'success',
          title: 'Importation réussie',
          message: `${res.importedCount} élément(s) restauré(s) dans IndexedDB.`,
        });
      } catch (err: any) {
        addToast({
          type: 'error',
          title: 'Erreur d\'importation',
          message: err.message || 'Format de fichier invalide.',
        });
      }
    };
    reader.readAsText(file);
  };

  const handleClearAll = async () => {
    if (window.confirm('Voulez-vous vraiment effacer tout le stockage local IndexedDB ?')) {
      await offlineStorage.clearAllOfflineStorage();
      await loadAllOfflineData();
      addToast({
        type: 'info',
        title: 'Stockage local réinitialisé',
        message: 'Tous les documents hors-ligne ont été purgés.',
      });
    }
  };

  const formatBytes = (bytes: number): string => {
    if (!bytes || bytes <= 0) return '0 Octet';
    if (bytes < 1024) return `${bytes} Octets`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(2)} Ko`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} Mo`;
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-3xl bg-white dark:bg-slate-900 border border-indigo-100/80 dark:border-slate-800 shadow-sm">
        <div className="space-y-1">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-linear-to-br from-indigo-600 to-violet-600 text-white flex items-center justify-center shadow-sm">
              <Database className="w-4 h-4" />
            </div>
            <h1 className="text-xl font-bold text-slate-900 dark:text-white font-display">
              Stockage Local (IndexedDB)
            </h1>
            <span
              className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold flex items-center gap-1.5 ${
                networkStatus.isOnline
                  ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                  : 'bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800'
              }`}
            >
              {networkStatus.isOnline ? <Wifi className="w-3 h-3" /> : <WifiOff className="w-3 h-3" />}
              <span>{networkStatus.isOnline ? 'En Ligne (Sync Active)' : 'Mode Hors-Ligne Actif'}</span>
            </span>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            Mesure exacte et en temps réel de l'espace mémoire utilisé par vos analyses de CV, lettres de motivation et cache applicatif.
          </p>
        </div>

        {/* Global Action Buttons */}
        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={() => loadAllOfflineData(true)}
            disabled={isRefreshing}
            className="px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold transition flex items-center gap-1.5 cursor-pointer"
            title="Recalculer précisément l'espace utilisé au bit près"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin text-indigo-600' : ''}`} />
            <span>Recalculer</span>
          </button>

          <button
            onClick={handleExportBackup}
            className="px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold transition flex items-center gap-1.5 cursor-pointer"
            title="Exporter tous les documents en JSON"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Exporter</span>
          </button>

          <label className="cursor-pointer px-3 py-2 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800 text-xs font-semibold transition flex items-center gap-1.5">
            <Upload className="w-3.5 h-3.5" />
            <span>Restaurer</span>
            <input type="file" accept=".json" onChange={handleImportBackup} className="hidden" />
          </label>
        </div>
      </div>

      {/* Storage Health & Exact Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Total Exact Space */}
        <div className="p-5 rounded-3xl bg-linear-to-br from-indigo-50 via-white to-purple-50/40 dark:from-slate-900 dark:via-slate-900 dark:to-indigo-950/30 border border-indigo-200/80 dark:border-slate-800 shadow-xs relative overflow-hidden">
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider">
              Espace Exact Utilisé
            </p>
            <div className="w-8 h-8 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-xs">
              <HardDrive className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 space-y-1">
            <div className="text-3xl font-extrabold text-slate-900 dark:text-white font-mono tracking-tight">
              {formatBytes(stats?.totalExactBytes || 0)}
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 font-mono">
              {(stats?.totalExactBytes || 0).toLocaleString('fr-FR')} octets réels
            </p>
          </div>
        </div>

        {/* CVs Stored */}
        <div className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs">
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Analyses de CV
            </p>
            <div className="w-8 h-8 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
              <FileText className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 space-y-1">
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-extrabold text-slate-900 dark:text-white font-mono">{cvs.length}</span>
              <span className="text-xs font-semibold text-slate-400">document(s)</span>
            </div>
            <p className="text-[11px] text-indigo-600 dark:text-indigo-400 font-mono">
              Poids : {formatBytes(stats?.itemsBreakdown.cvsBytes || 0)}
            </p>
          </div>
        </div>

        {/* Cover Letters Stored */}
        <div className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs">
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Lettres de Motivation
            </p>
            <div className="w-8 h-8 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <FileSignature className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 space-y-1">
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-extrabold text-slate-900 dark:text-white font-mono">{letters.length}</span>
              <span className="text-xs font-semibold text-slate-400">lettre(s)</span>
            </div>
            <p className="text-[11px] text-emerald-600 dark:text-emerald-400 font-mono">
              Poids : {formatBytes(stats?.itemsBreakdown.lettersBytes || 0)}
            </p>
          </div>
        </div>
      </div>

      {/* Storage Breakdown Detail Bar */}
      <div className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <PieChart className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            <h3 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
              Ventilation Détaillée de l'Espace Utilisé
            </h3>
          </div>
          <span className="text-[11px] text-slate-400 font-mono">
            Moteur : IndexedDB (v2) + UTF-8 Encodage Réel
          </span>
        </div>

        {/* Visual Progress Bar */}
        <div className="w-full h-3 rounded-full bg-slate-100 dark:bg-slate-800 flex overflow-hidden">
          <div
            style={{
              width: `${
                stats?.totalExactBytes && stats.totalExactBytes > 0
                  ? Math.max(5, ((stats.itemsBreakdown.cvsBytes || 0) / stats.totalExactBytes) * 100)
                  : 0
              }%`,
            }}
            className="bg-indigo-600 h-full transition-all duration-300"
            title={`CVs: ${formatBytes(stats?.itemsBreakdown.cvsBytes || 0)}`}
          />
          <div
            style={{
              width: `${
                stats?.totalExactBytes && stats.totalExactBytes > 0
                  ? Math.max(5, ((stats.itemsBreakdown.lettersBytes || 0) / stats.totalExactBytes) * 100)
                  : 0
              }%`,
            }}
            className="bg-emerald-500 h-full transition-all duration-300"
            title={`Lettres: ${formatBytes(stats?.itemsBreakdown.lettersBytes || 0)}`}
          />
          <div
            style={{
              width: `${
                stats?.totalExactBytes && stats.totalExactBytes > 0
                  ? Math.max(5, ((stats.itemsBreakdown.localConfigBytes || 0) / stats.totalExactBytes) * 100)
                  : 0
              }%`,
            }}
            className="bg-amber-500 h-full transition-all duration-300"
            title={`Config: ${formatBytes(stats?.itemsBreakdown.localConfigBytes || 0)}`}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1 text-xs">
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-indigo-600 shrink-0" />
            <span className="text-slate-600 dark:text-slate-300">
              Analyses CV : <strong className="text-slate-900 dark:text-white font-mono">{formatBytes(stats?.itemsBreakdown.cvsBytes || 0)}</strong>
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-emerald-500 shrink-0" />
            <span className="text-slate-600 dark:text-slate-300">
              Lettres : <strong className="text-slate-900 dark:text-white font-mono">{formatBytes(stats?.itemsBreakdown.lettersBytes || 0)}</strong>
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-amber-500 shrink-0" />
            <span className="text-slate-600 dark:text-slate-300">
              Config & Cache : <strong className="text-slate-900 dark:text-white font-mono">{formatBytes(stats?.itemsBreakdown.localConfigBytes || 0)}</strong>
            </span>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-3">
        <button
          onClick={() => setActiveTab('cvs')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 cursor-pointer ${
            activeTab === 'cvs'
              ? 'bg-indigo-600 text-white shadow-xs'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <FileText className="w-3.5 h-3.5" />
          <span>Analyses de CV ({cvs.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('letters')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 cursor-pointer ${
            activeTab === 'letters'
              ? 'bg-indigo-600 text-white shadow-xs'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <FileSignature className="w-3.5 h-3.5" />
          <span>Lettres de Motivation ({letters.length})</span>
        </button>
      </div>

      {/* Tab Content */}
      <div className="space-y-4">
        {/* CVS TAB */}
        {activeTab === 'cvs' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {cvs.length === 0 ? (
              <div className="col-span-2 text-center py-12 p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2">
                <FileText className="w-10 h-10 text-slate-300 dark:text-slate-700 mx-auto" />
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Aucun CV enregistré hors-ligne. Analysez un CV dans l'onglet dédié pour le retrouver automatiquement ici.
                </p>
              </div>
            ) : (
              cvs.map((cv) => {
                const itemSize = offlineStorage.calculateExactBytes(cv);
                return (
                  <div
                    key={cv.id}
                    onClick={() => setSelectedCV(cv)}
                    className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 hover:border-indigo-400 dark:hover:border-indigo-600 transition shadow-xs cursor-pointer flex flex-col justify-between space-y-3"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="space-y-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-xs font-bold text-slate-900 dark:text-white truncate">
                            {cv.fileName || 'Curriculum Vitae'}
                          </span>
                          {cv.analysis?.overallScore && (
                            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 font-mono">
                              {cv.analysis.overallScore}/100
                            </span>
                          )}
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 font-mono">
                            {formatBytes(itemSize)}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2">
                          {cv.analysis?.summaryFeedback || cv.rawText.slice(0, 120) + '...'}
                        </p>
                      </div>

                      <button
                        onClick={(e) => handleDeleteCV(cv.id, e)}
                        className="p-1.5 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition shrink-0 cursor-pointer"
                        title="Supprimer d'IndexedDB"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px]">
                      <span className="text-slate-400">
                        {new Date(cv.createdAt).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </span>
                      <div className="flex items-center gap-2">
                        {cv.analysis && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              exportCVToPDF(cv.analysis!, user.name);
                            }}
                            className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-[10px] font-semibold flex items-center gap-1 transition cursor-pointer"
                          >
                            <Download className="w-3 h-3" />
                            <span>PDF</span>
                          </button>
                        )}
                        <span className="text-indigo-600 dark:text-indigo-400 font-semibold flex items-center gap-0.5">
                          Consulter <ArrowRight className="w-3 h-3" />
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}

        {/* LETTERS TAB */}
        {activeTab === 'letters' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {letters.length === 0 ? (
              <div className="col-span-2 text-center py-12 p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2">
                <FileSignature className="w-10 h-10 text-slate-300 dark:text-slate-700 mx-auto" />
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Aucune lettre de motivation enregistrée hors-ligne.
                </p>
              </div>
            ) : (
              letters.map((lettr) => {
                const itemSize = offlineStorage.calculateExactBytes(lettr);
                return (
                  <div
                    key={lettr.id}
                    onClick={() => setSelectedLetter(lettr)}
                    className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 hover:border-emerald-400 dark:hover:border-emerald-600 transition shadow-xs cursor-pointer flex flex-col justify-between space-y-3"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="space-y-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-xs font-bold text-slate-900 dark:text-white truncate">
                            {lettr.jobTitle}
                          </span>
                          <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300">
                            {lettr.companyName}
                          </span>
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 font-mono">
                            {formatBytes(itemSize)}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2">
                          {lettr.content.slice(0, 130)}...
                        </p>
                      </div>

                      <button
                        onClick={(e) => handleDeleteLetter(lettr.id, e)}
                        className="p-1.5 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition shrink-0 cursor-pointer"
                        title="Supprimer d'IndexedDB"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px]">
                      <span className="text-slate-400">
                        {new Date(lettr.createdAt).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            exportCoverLetterToPDF(lettr, lettr.structured?.senderInfo?.fullName || user.name);
                          }}
                          className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-[10px] font-semibold flex items-center gap-1 transition cursor-pointer"
                        >
                          <Download className="w-3 h-3" />
                          <span>PDF A4</span>
                        </button>
                        <span className="text-emerald-600 dark:text-emerald-400 font-semibold flex items-center gap-0.5">
                          Ouvrir <ArrowRight className="w-3 h-3" />
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}
      </div>

      {/* CV Detail Modal */}
      {selectedCV && selectedCV.analysis && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-2xl w-full p-6 space-y-5 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="space-y-0.5">
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  {selectedCV.fileName || 'Analyse de CV (Hors-Ligne)'}
                </h3>
                <p className="text-xs text-slate-400">
                  Score global : {selectedCV.analysis.overallScore}/100 • Taille : {formatBytes(offlineStorage.calculateExactBytes(selectedCV))}
                </p>
              </div>
              <button
                onClick={() => setSelectedCV(null)}
                className="p-2 rounded-xl text-slate-400 hover:text-slate-900 dark:hover:text-white text-xs font-semibold cursor-pointer"
              >
                Fermer
              </button>
            </div>

            <div className="space-y-3">
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800 text-xs text-slate-700 dark:text-slate-300">
                <p className="font-semibold mb-1">Feedback Global :</p>
                <p>{selectedCV.analysis.summaryFeedback}</p>
              </div>

              {selectedCV.analysis.keyStrengths && (
                <div className="space-y-1.5">
                  <p className="text-xs font-bold text-slate-900 dark:text-white">Points Forts :</p>
                  <ul className="list-disc pl-5 text-xs text-slate-600 dark:text-slate-400 space-y-1">
                    {selectedCV.analysis.keyStrengths.map((s, idx) => (
                      <li key={idx}>{s}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
              <button
                onClick={() => exportCVToPDF(selectedCV.analysis!, user.name)}
                className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-xs flex items-center gap-1.5 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Télécharger le CV en PDF</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Cover Letter Detail Modal */}
      {selectedLetter && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-3xl w-full p-6 space-y-5 shadow-2xl max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="space-y-0.5">
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Lettre de Motivation — {selectedLetter.jobTitle}
                </h3>
                <p className="text-xs text-slate-400">
                  {selectedLetter.companyName} • {selectedLetter.location} • Taille : {formatBytes(offlineStorage.calculateExactBytes(selectedLetter))}
                </p>
              </div>
              <button
                onClick={() => setSelectedLetter(null)}
                className="p-2 rounded-xl text-slate-400 hover:text-slate-900 dark:hover:text-white text-xs font-semibold cursor-pointer"
              >
                Fermer
              </button>
            </div>

            <div className="overflow-x-auto max-h-[60vh] p-2 bg-slate-100 dark:bg-slate-950 rounded-2xl flex justify-center">
              <CoverLetterPaperSheet
                letter={selectedLetter}
                templateStyle={selectedLetter.templateStyle || 'executive_serif'}
                inkColor={selectedLetter.inkColor || 'deep_navy'}
                paperTexture={selectedLetter.paperTexture || 'ivory_parchment'}
                signatureType={selectedLetter.signatureType || 'calligraphy_1'}
                customSignatureDataUrl={selectedLetter.customSignatureDataUrl}
                hasOfficialStamp={selectedLetter.hasOfficialStamp}
                editable={false}
              />
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800">
              <button
                onClick={() => {
                  navigator.clipboard.writeText(selectedLetter.content);
                  addToast({ type: 'success', title: 'Copié !', message: 'Texte copié dans le presse-papier.' });
                }}
                className="px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                Copier le texte
              </button>
              <button
                onClick={() => exportCoverLetterToPDF(selectedLetter, selectedLetter.structured?.senderInfo?.fullName || user.name)}
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow-xs flex items-center gap-1.5 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Exporter en PDF Papier</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Danger Zone: Clear Storage */}
      <div className="p-4 rounded-2xl bg-rose-50/50 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-900/40 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <AlertCircle className="w-4 h-4 text-rose-600 dark:text-rose-400" />
          <span className="text-xs text-rose-800 dark:text-rose-300">
            Purger toutes les données locales d'IndexedDB
          </span>
        </div>
        <button
          onClick={handleClearAll}
          className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold transition cursor-pointer"
        >
          Vider le cache
        </button>
      </div>
    </div>
  );
};
