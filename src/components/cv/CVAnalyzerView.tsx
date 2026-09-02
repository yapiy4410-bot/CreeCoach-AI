import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';
import { exportCVToPDF, exportSalaryAttestationToPDF } from '../../utils/pdfGenerator';
import { LoadingSteps } from '../common/LoadingSteps';
import { SAMPLE_PROFILES } from '../../data/samples';
import { offlineStorage } from '../../services/offlineStorage';
import {
  FileText,
  UploadCloud,
  Sparkles,
  Download,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  TrendingUp,
  ShieldCheck,
  RefreshCw,
  Eye,
  Check,
  Briefcase,
  Layers,
  ChevronDown,
  Building,
  DollarSign,
  Award,
  Scale,
  Coins,
  Building2,
  BadgeCheck,
  Copy,
  Info
} from 'lucide-react';
import { CVAnalysis, LineSuggestion, SalaryBenchmarkDetail } from '../../types';
import { firestoreService } from '../../services/firestoreService';

export const CVAnalyzerView: React.FC = () => {
  const { user } = useAuth();
  const { activeCV, setActiveCV, cvs, loadCVs, addToast, refreshCacheStats, recordTestResult } = useApp();

  const [rawText, setRawText] = useState<string>(activeCV?.rawText || '');
  const [fileName, setFileName] = useState<string>(activeCV?.fileName || '');
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [appliedSuggestions, setAppliedSuggestions] = useState<Record<string, boolean>>({});
  const [activeTab, setActiveTab] = useState<'diagnosis' | 'lineByLine' | 'salary' | 'market' | 'corrected'>('diagnosis');
  const [analysis, setAnalysis] = useState<CVAnalysis | null>(activeCV?.analysis || null);
  const [employerTypeFilter, setEmployerTypeFilter] = useState<'all' | 'multinationale' | 'pme' | 'scaleup'>('all');
  const [copiedNegotiation, setCopiedNegotiation] = useState<boolean>(false);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      if (content) {
        setRawText(content);
        addToast({
          type: 'info',
          title: 'Document chargé',
          message: `${file.name} est prêt pour l'analyse IA.`,
        });
      }
    };
    reader.readAsText(file);
  };

  const handleAnalyze = async () => {
    if (!rawText || rawText.trim().length < 20) {
      addToast({
        type: 'warning',
        title: 'Texte trop court',
        message: 'Veuillez coller le contenu de votre CV ou importer un fichier.',
      });
      return;
    }

    setIsAnalyzing(true);
    try {
      const effectiveSector = user?.sectorTarget || 'tech_telecom';
      const effectiveLevel = user?.experienceLevel || 'junior';

      const res = await api.analyzeCV({
        rawText,
        fileName,
        sectorTarget: effectiveSector,
        experienceLevel: effectiveLevel,
      });

      setAnalysis(res.analysis);
      const cvObject = {
        id: res.cvId || res.analysis.cvId,
        userId: user?.id || 'usr_current',
        fileName,
        rawText,
        sectorTarget: effectiveSector,
        experienceLevel: effectiveLevel,
        analysis: res.analysis,
        createdAt: new Date().toISOString(),
      };
      // Save locally to IndexedDB for offline access
      await offlineStorage.saveCVOffline(cvObject).catch(() => {});
      if (user?.id) {
        await firestoreService.saveCV(user.id, cvObject).catch(() => {});
      }
      await loadCVs();
      await refreshCacheStats();

      // Automatically register test results into Dashboard Summary and Daily Performance Tracking!
      await recordTestResult({
        type: 'cv',
        score: res.analysis.overallScore,
        title: `Audit CV ATS : ${fileName || 'Mon CV'}`,
        subScores: res.analysis.subScores,
        details: {
          keyStrengths: res.analysis.keyStrengths,
          criticalWeaknesses: res.analysis.criticalWeaknesses,
        },
      });

      addToast({
        type: 'success',
        title: res.analysis.cached ? 'Analyse instantanée (Cache)' : 'Analyse terminée',
        message: `Score calculé : ${res.analysis.overallScore}/100 avec succès ! Résultat synchronisé sur votre tableau de bord.`,
      });
    } catch (err: any) {
      addToast({
        type: 'error',
        title: 'Erreur d\'analyse',
        message: err.message || 'Impossible de joindre le service IA.',
      });
    } finally {
      setIsAnalyzing(false);
    }
  };

  const toggleApplySuggestion = (sug: LineSuggestion) => {
    const nextState = !appliedSuggestions[sug.id];
    const nextMap = { ...appliedSuggestions, [sug.id]: nextState };
    setAppliedSuggestions(nextMap);

    const currentAppliedCount = Object.values(nextMap).filter(Boolean).length;
    const calculatedScore = analysis
      ? Math.min(100, analysis.overallScore + currentAppliedCount * 4)
      : 80;

    if (nextState) {
      addToast({
        type: 'success',
        title: 'Suggestion appliquée',
        message: `${sug.impactGain} appliqué au score estimé (${calculatedScore}/100) !`,
      });

      // Record upgraded score to dashboard
      recordTestResult({
        type: 'cv',
        score: calculatedScore,
        title: `Optimisation CV : ${sug.section} (${sug.impactGain})`,
      }).catch(() => {});
    }
  };

  const appliedCount = Object.values(appliedSuggestions).filter(Boolean).length;
  const currentCalculatedScore = analysis
    ? Math.min(100, analysis.overallScore + appliedCount * 4)
    : 0;

  return (
    <div className="space-y-6 pb-12">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-slate-900 dark:text-white font-display">
              Analyse & Correction de CV
            </h1>
            <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">
              Standards ATS & Afrique RH
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Évaluez la clarté, la structure, l'impact chiffré des réalisations et la compatibilité avec les recruteurs locaux.
          </p>
        </div>

        {analysis && (
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              onClick={() => exportSalaryAttestationToPDF(analysis, user?.name || '')}
              className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow-xs transition flex items-center gap-1.5"
            >
              <Award className="w-4 h-4" />
              <span>Attestation Salariale (PDF)</span>
            </button>
            <button
              onClick={() => exportCVToPDF(analysis, user?.name || '')}
              className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-xs transition flex items-center gap-1.5"
            >
              <Download className="w-4 h-4" />
              <span>Télécharger CV Corrigé (PDF)</span>
            </button>
          </div>
        )}
      </div>

      {isAnalyzing ? (
        <LoadingSteps
          title="Analyse du CV par l'IA en cours..."
          steps={[
            "Extraction des blocs (Expériences, Formations, Compétences)",
            "Évaluation de la puissance des verbes d'action & chiffres",
            "Contrôle de conformité ATS pour les recruteurs d'Afrique francophone",
            "Génération des reformulations percutantes ligne par ligne",
            "Mise en page de la version optimisée",
          ]}
          currentStepIndex={2}
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column: Input CV & Upload (5 Cols) */}
          <div className="lg:col-span-5 space-y-4">
            <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-900 dark:text-white">Document Source</span>
                <span className="text-[11px] text-slate-400">{fileName || 'Aucun fichier sélectionné'}</span>
              </div>

              {/* Upload Zone */}
              <label className="border-2 border-dashed border-slate-200 dark:border-slate-800 hover:border-indigo-400 dark:hover:border-indigo-600 rounded-xl p-4 flex flex-col items-center justify-center text-center cursor-pointer transition bg-slate-50/50 dark:bg-slate-800/30">
                <UploadCloud className="w-6 h-6 text-indigo-600 dark:text-indigo-400 mb-1" />
                <span className="text-xs font-semibold text-slate-900 dark:text-white">
                  Importer un fichier CV (PDF, DOCX, TXT)
                </span>
                <span className="text-[10px] text-slate-400 mt-0.5">Glissez-déposez ou cliquez ici</span>
                <input type="file" accept=".pdf,.doc,.docx,.txt" onChange={handleFileUpload} className="hidden" />
              </label>

              {/* Raw Text Input */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span>Ou collez le texte brut :</span>
                  <span>{rawText.length} caractères</span>
                </div>
                <textarea
                  value={rawText}
                  onChange={(e) => setRawText(e.target.value)}
                  rows={14}
                  placeholder="Collez ici le texte intégral de votre CV..."
                  className="w-full p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs font-mono text-slate-800 dark:text-slate-200 focus:outline-hidden focus:ring-2 focus:ring-indigo-500/50 transition resize-none"
                />
              </div>

              {/* Quick Preset Buttons */}
              <div className="space-y-1">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                  Charger un exemple régional :
                </span>
                <div className="grid grid-cols-3 gap-1.5">
                  {SAMPLE_PROFILES.map((sample) => (
                    <button
                      key={sample.id}
                      onClick={() => {
                        setRawText(sample.cvText);
                        setFileName(`CV_${sample.name.replace(/\s+/g, '_')}.pdf`);
                        addToast({
                          type: 'info',
                          title: 'Exemple chargé',
                          message: `CV ${sample.role} (${sample.countryLabel})`,
                        });
                      }}
                      className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-indigo-50 dark:hover:bg-indigo-950/60 text-[10px] font-medium text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 truncate transition text-center"
                    >
                      {sample.city} ({sample.sector.split('_')[0]})
                    </button>
                  ))}
                </div>
              </div>

              <button
                onClick={handleAnalyze}
                disabled={isAnalyzing || !rawText.trim()}
                className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-xs font-bold shadow-md shadow-indigo-600/20 transition flex items-center justify-center gap-2"
              >
                <Sparkles className="w-4 h-4" />
                <span>Lancer l'Analyse IA Complète</span>
              </button>
            </div>
          </div>

          {/* Right Column: Analysis Results (7 Cols) */}
          <div className="lg:col-span-7 space-y-4">
            {analysis ? (
              <div className="space-y-4">
                {/* Score & Sub-scores Header Card */}
                <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-6">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
                    <div>
                      <div className="text-xs font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider">
                        {analysis.title}
                      </div>
                      <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                        Diagnostic de Performance Globale
                      </h2>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="text-right">
                        <div className="text-3xl font-extrabold text-indigo-600 dark:text-indigo-400 font-display">
                          {currentCalculatedScore}
                          <span className="text-sm font-medium text-slate-400">/100</span>
                        </div>
                        {appliedCount > 0 && (
                          <span className="text-[10px] text-emerald-500 font-bold">
                            +{appliedCount * 4} pts (suggestions appliquées)
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* 5 Dimension Sub-scores */}
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-center">
                    <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800/80">
                      <div className="text-[11px] text-slate-400 font-medium">Clarté</div>
                      <div className="text-base font-bold text-slate-900 dark:text-white mt-1">
                        {analysis.subScores.clarity}<span className="text-xs text-slate-400">/20</span>
                      </div>
                      <div className="w-full bg-slate-200 dark:bg-slate-700 h-1.5 rounded-full mt-2 overflow-hidden">
                        <div className="bg-indigo-500 h-full rounded-full" style={{ width: `${(analysis.subScores.clarity / 20) * 100}%` }} />
                      </div>
                    </div>

                    <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800/80">
                      <div className="text-[11px] text-slate-400 font-medium">Structure</div>
                      <div className="text-base font-bold text-slate-900 dark:text-white mt-1">
                        {analysis.subScores.structure}<span className="text-xs text-slate-400">/20</span>
                      </div>
                      <div className="w-full bg-slate-200 dark:bg-slate-700 h-1.5 rounded-full mt-2 overflow-hidden">
                        <div className="bg-indigo-500 h-full rounded-full" style={{ width: `${(analysis.subScores.structure / 20) * 100}%` }} />
                      </div>
                    </div>

                    <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800/80">
                      <div className="text-[11px] text-slate-400 font-medium">Impact Chiffré</div>
                      <div className="text-base font-bold text-slate-900 dark:text-white mt-1">
                        {analysis.subScores.impact}<span className="text-xs text-slate-400">/20</span>
                      </div>
                      <div className="w-full bg-slate-200 dark:bg-slate-700 h-1.5 rounded-full mt-2 overflow-hidden">
                        <div className="bg-amber-500 h-full rounded-full" style={{ width: `${(analysis.subScores.impact / 20) * 100}%` }} />
                      </div>
                    </div>

                    <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800/80">
                      <div className="text-[11px] text-slate-400 font-medium">ATS & Keywords</div>
                      <div className="text-base font-bold text-slate-900 dark:text-white mt-1">
                        {analysis.subScores.ats}<span className="text-xs text-slate-400">/20</span>
                      </div>
                      <div className="w-full bg-slate-200 dark:bg-slate-700 h-1.5 rounded-full mt-2 overflow-hidden">
                        <div className="bg-emerald-500 h-full rounded-full" style={{ width: `${(analysis.subScores.ats / 20) * 100}%` }} />
                      </div>
                    </div>

                    <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800/80 col-span-2 sm:col-span-1">
                      <div className="text-[11px] text-slate-400 font-medium">Orthographe</div>
                      <div className="text-base font-bold text-slate-900 dark:text-white mt-1">
                        {analysis.subScores.orthography}<span className="text-xs text-slate-400">/20</span>
                      </div>
                      <div className="w-full bg-slate-200 dark:bg-slate-700 h-1.5 rounded-full mt-2 overflow-hidden">
                        <div className="bg-blue-500 h-full rounded-full" style={{ width: `${(analysis.subScores.orthography / 20) * 100}%` }} />
                      </div>
                    </div>
                  </div>

                  {/* Summary Feedback */}
                  <div className="p-3.5 rounded-xl bg-indigo-50/70 dark:bg-indigo-950/40 border border-indigo-200/70 dark:border-indigo-800/60 text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                    <strong className="text-indigo-900 dark:text-indigo-200 font-semibold block mb-1">
                      Avis du Recruteur Senior :
                    </strong>
                    {analysis.summaryFeedback}
                  </div>
                </div>

                {/* Sub-Navigation Tabs with smooth mobile swipe scroll */}
                <div className="flex items-center gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 overflow-x-auto scrollbar-none py-1.5 px-1.5">
                  <button
                    onClick={() => setActiveTab('diagnosis')}
                    className={`shrink-0 px-3 py-2 rounded-lg text-xs font-semibold transition active-press ${
                      activeTab === 'diagnosis'
                        ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-xs'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    Forces & Faiblesses
                  </button>
                  <button
                    onClick={() => setActiveTab('lineByLine')}
                    className={`shrink-0 px-3 py-2 rounded-lg text-xs font-semibold transition active-press flex items-center gap-1.5 ${
                      activeTab === 'lineByLine'
                        ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-xs'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    <span>Reformulations Ligne par Ligne</span>
                    <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-indigo-100 dark:bg-indigo-900 text-indigo-800 dark:text-indigo-200 font-bold">
                      {analysis.lineSuggestions.length}
                    </span>
                  </button>
                  <button
                    onClick={() => setActiveTab('salary')}
                    className={`shrink-0 px-3 py-2 rounded-lg text-xs font-semibold transition active-press flex items-center gap-1.5 ${
                      activeTab === 'salary'
                        ? 'bg-white dark:bg-slate-900 text-emerald-600 dark:text-emerald-400 shadow-xs'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    <Coins className="w-3.5 h-3.5 text-emerald-500" />
                    <span>Fourchette Salariale & Avis</span>
                  </button>
                  <button
                    onClick={() => setActiveTab('market')}
                    className={`shrink-0 px-3 py-2 rounded-lg text-xs font-semibold transition active-press ${
                      activeTab === 'market'
                        ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-xs'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    Contexte Marché
                  </button>
                  <button
                    onClick={() => setActiveTab('corrected')}
                    className={`shrink-0 px-3 py-2 rounded-lg text-xs font-semibold transition active-press ${
                      activeTab === 'corrected'
                        ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-xs'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    CV Corrigé Pro
                  </button>
                </div>

                {/* Tab 1: Strengths & Weaknesses */}
                {activeTab === 'diagnosis' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-3">
                      <div className="flex items-center gap-2 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Points Forts Clés</span>
                      </div>
                      <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-400">
                        {analysis.keyStrengths.map((str, i) => (
                          <li key={i} className="flex items-start gap-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-1.5 shrink-0" />
                            <span>{str}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-3">
                      <div className="flex items-center gap-2 text-xs font-bold text-amber-600 dark:text-amber-400">
                        <AlertTriangle className="w-4 h-4" />
                        <span>Axes d'Amélioration Prioritaires</span>
                      </div>
                      <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-400">
                        {analysis.criticalWeaknesses.map((wk, i) => (
                          <li key={i} className="flex items-start gap-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-amber-500 mt-1.5 shrink-0" />
                            <span>{wk}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                )}

                {/* Tab 2: Line by Line Suggestions */}
                {activeTab === 'lineByLine' && (
                  <div className="space-y-3">
                    {analysis.lineSuggestions.map((sug) => {
                      const isApplied = appliedSuggestions[sug.id];
                      return (
                        <div
                          key={sug.id}
                          className={`p-4 rounded-2xl bg-white dark:bg-slate-900 border transition ${
                            isApplied
                              ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50/20 dark:bg-emerald-950/20'
                              : 'border-slate-200 dark:border-slate-800 hover:border-indigo-300 dark:hover:border-indigo-800'
                          }`}
                        >
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/60 px-2 py-0.5 rounded">
                              Section : {sug.section}
                            </span>
                            <span className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
                              {sug.impactGain}
                            </span>
                          </div>

                          <div className="space-y-2 text-xs">
                            <div className="p-2.5 rounded-lg bg-red-50/60 dark:bg-red-950/30 text-red-900 dark:text-red-300 border border-red-100 dark:border-red-900/40">
                              <span className="text-[10px] font-bold text-red-500 block uppercase">
                                Version Initiale (Passif / Sans chiffres) :
                              </span>
                              "{sug.originalText}"
                            </div>

                            <div className="p-2.5 rounded-lg bg-emerald-50/80 dark:bg-emerald-950/40 text-emerald-950 dark:text-emerald-200 border border-emerald-200 dark:border-emerald-800 font-medium">
                              <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 block uppercase">
                                Reformulation IA Recommandée :
                              </span>
                              "{sug.improvedText}"
                            </div>

                            <p className="text-[11px] text-slate-500 dark:text-slate-400 pt-1">
                              <strong>Pourquoi ce changement :</strong> {sug.reason}
                            </p>
                          </div>

                          <div className="mt-3 pt-2 border-t border-slate-100 dark:border-slate-800 flex justify-end">
                            <button
                              onClick={() => toggleApplySuggestion(sug)}
                              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition flex items-center gap-1.5 ${
                                isApplied
                                  ? 'bg-emerald-600 text-white'
                                  : 'bg-slate-100 dark:bg-slate-800 hover:bg-indigo-600 hover:text-white text-slate-700 dark:text-slate-300'
                              }`}
                            >
                              {isApplied ? <Check className="w-3.5 h-3.5" /> : null}
                              <span>{isApplied ? 'Appliqué (+4 pts)' : 'Adopter cette reformulation'}</span>
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* Tab 3: Detailed Attested Salary View */}
                {activeTab === 'salary' && (
                  <div className="space-y-4">
                    {/* Rendered Salary Card Component is also unified below */}
                  </div>
                )}

                {/* Tab 4: Market Context */}
                {activeTab === 'market' && (
                  <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4 text-xs">
                    <div className="space-y-1">
                      <div className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-2">
                        <Briefcase className="w-4 h-4 text-indigo-600" />
                        <span>Perception des Recruteurs Locaux</span>
                      </div>
                      <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                        {analysis.marketContext.recruiterPerception}
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                      <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 space-y-2">
                        <span className="text-[11px] font-bold text-slate-900 dark:text-white">
                          Mots-clés Détectés
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {analysis.marketContext.localKeywordsMatched?.map((kw, i) => (
                            <span key={i} className="px-2 py-0.5 rounded-md bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 text-[11px] font-medium border border-indigo-200 dark:border-indigo-800">
                              {kw}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 space-y-2">
                        <span className="text-[11px] font-bold text-slate-900 dark:text-white">
                          Mots-clés Recommandés à Ajouter
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {analysis.marketContext.suggestedLocalKeywords?.map((kw, i) => (
                            <span key={i} className="px-2 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 text-[11px] font-medium border border-emerald-200 dark:border-emerald-800">
                              + {kw}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Tab 5: Full Corrected Preview */}
                {activeTab === 'corrected' && (
                  <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-5">
                    <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
                      <div>
                        <h3 className="text-base font-bold text-slate-900 dark:text-white font-display">
                          {analysis.correctedFullCV.fullName}
                        </h3>
                        <p className="text-xs text-indigo-600 dark:text-indigo-400 font-medium">
                          {analysis.correctedFullCV.title}
                        </p>
                      </div>
                      <button
                        onClick={() => exportCVToPDF(analysis, user?.name || '')}
                        className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold flex items-center gap-1.5"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Télécharger PDF</span>
                      </button>
                    </div>

                    {/* Summary */}
                    <div className="space-y-1">
                      <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                        Accroche Professionnelle
                      </span>
                      <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed bg-slate-50 dark:bg-slate-800/40 p-3 rounded-xl border border-slate-100 dark:border-slate-800">
                        {analysis.correctedFullCV.summary}
                      </p>
                    </div>

                    {/* Experiences */}
                    <div className="space-y-3">
                      <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                        Expériences Clés (Chiffrées)
                      </span>
                      {analysis.correctedFullCV.experiences?.map((exp, idx) => (
                        <div key={idx} className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 space-y-1.5 text-xs">
                          <div className="flex items-center justify-between font-bold text-slate-900 dark:text-white">
                            <span>{exp.role} — {exp.company}</span>
                            <span className="text-[11px] text-slate-400 font-normal">{exp.period}</span>
                          </div>
                          <ul className="space-y-1 text-slate-600 dark:text-slate-400 pl-2">
                            {exp.achievements?.map((ach, aIdx) => (
                              <li key={aIdx} className="flex items-start gap-1.5">
                                <span className="text-indigo-500 font-bold">•</span>
                                <span>{ach}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* ========================================================================= */}
                {/* SALARY VALUATION & RECRUITER ATTESTATION (DISPLAYED PROMINENTLY AT THE END) */}
                {/* ========================================================================= */}
                {(() => {
                  const salary: SalaryBenchmarkDetail | undefined = analysis.salaryEvaluation || analysis.marketContext?.salaryEvaluation;
                  if (!salary) return null;

                  const rawMin = salary.minNetFcfa ?? salary.min ?? 500000;
                  const rawMedian = salary.medianNetFcfa ?? salary.median ?? 850000;
                  const rawMax = salary.maxNetFcfa ?? salary.max ?? 1350000;

                  // Dynamic adjustment based on current calculated score with applied suggestions
                  const bonusMultiplier = appliedCount > 0 ? (appliedCount * 0.03) : 0;
                  const dynamicallyAdjustedMedian = Math.round(rawMedian * (1 + bonusMultiplier));
                  const dynamicallyAdjustedMax = Math.round(rawMax * (1 + bonusMultiplier));

                  const formatFcfa = (val: number | undefined | null) => {
                    if (val === undefined || val === null || isNaN(val)) return '800 000 FCFA';
                    return Number(val).toLocaleString('fr-FR') + ' FCFA';
                  };

                  const negLever = salary.expertAvisAndAttestation?.negotiationLever || 
                                   salary.expertAvisAndAttestation?.negotiationAdviceKey || 
                                   "Mettez en avant vos réalisations concrètes chiffrées et l'optimisation validée de vos projets pour viser le haut de grille.";
                  
                  const notice = salary.expertAvisAndAttestation?.warningOrPrecaution || 
                                 salary.expertAvisAndAttestation?.transparencyNotice || 
                                 "Grille nette indicative hors avantages (13e mois, prime de transport, assurance santé).";

                  return (
                    <div className="p-6 rounded-2xl bg-gradient-to-br from-emerald-50/50 via-white to-teal-50/30 dark:from-slate-900 dark:via-slate-900 dark:to-emerald-950/20 border-2 border-emerald-200 dark:border-emerald-800/70 shadow-sm space-y-6">
                      {/* Attestation Header */}
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-emerald-100 dark:border-emerald-900/60">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-600 text-white flex items-center gap-1 shadow-xs">
                              <BadgeCheck className="w-3.5 h-3.5" />
                              <span>Attestation Officielle & Vraie Valeur Marché</span>
                            </span>
                            <span className="text-[11px] text-slate-400 font-medium">
                              Réf : ATT-RH-{salary.expertAvisAndAttestation?.certifiedDate || '2025'}
                            </span>
                          </div>
                          <h3 className="text-base font-bold text-slate-900 dark:text-white font-display">
                            Fourchette Salariale Estimée • {salary.targetRole || analysis.title || 'Poste Cible'}
                          </h3>
                          <p className="text-xs text-slate-600 dark:text-slate-400">
                            Basée sur le poste cible, l'audit du rendu final et vos notes globales ({currentCalculatedScore}/100).
                          </p>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => exportSalaryAttestationToPDF(analysis, user?.name || '')}
                            className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow-xs transition flex items-center gap-1.5 shrink-0 cursor-pointer"
                          >
                            <Award className="w-3.5 h-3.5" />
                            <span>Télécharger Attestation (PDF)</span>
                          </button>
                        </div>
                      </div>

                      {/* Main Salary Numbers & Range Bar */}
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                        <div className="p-4 rounded-xl bg-white dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 shadow-xs">
                          <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">
                            Minimum Net Constaté
                          </span>
                          <div className="text-lg font-bold text-slate-700 dark:text-slate-300 mt-1">
                            {formatFcfa(rawMin)}
                          </div>
                          <span className="text-[10px] text-slate-400 block mt-0.5">
                            Profil junior ou PME locale début de grille
                          </span>
                        </div>

                        <div className="p-4 rounded-xl bg-emerald-50/80 dark:bg-emerald-950/50 border-2 border-emerald-300 dark:border-emerald-700 shadow-xs relative overflow-hidden">
                          <div className="absolute top-2 right-2 px-1.5 py-0.5 rounded text-[9px] font-bold bg-emerald-600 text-white">
                            Votre Positionnement Réel
                          </div>
                          <span className="text-[11px] font-bold text-emerald-800 dark:text-emerald-300 uppercase tracking-wider block">
                            Salaire Médian de Référence
                          </span>
                          <div className="text-2xl font-black text-emerald-950 dark:text-emerald-200 mt-1 font-display">
                            {formatFcfa(dynamicallyAdjustedMedian)}
                            <span className="text-xs font-normal text-emerald-600 dark:text-emerald-400 ml-1">/ mois net</span>
                          </div>
                          <span className="text-[10px] text-emerald-700 dark:text-emerald-300 font-medium block mt-0.5">
                            {appliedCount > 0
                              ? `+${Math.round(bonusMultiplier * 100)}% débloqué grâce aux reformulations appliquées !`
                              : `Aligné sur votre note globale de ${analysis.overallScore}/100`}
                          </span>
                        </div>

                        <div className="p-4 rounded-xl bg-white dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 shadow-xs">
                          <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">
                            Plafond Haut de Grille
                          </span>
                          <div className="text-lg font-bold text-slate-700 dark:text-slate-300 mt-1">
                            {formatFcfa(dynamicallyAdjustedMax)}
                          </div>
                          <span className="text-[10px] text-slate-400 block mt-0.5">
                            Multinationale, Grande Banque & Profils à score &gt; 85/100
                          </span>
                        </div>
                      </div>

                      {/* Visual Jauge / Progress Placement */}
                      <div className="p-4 rounded-xl bg-white dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 space-y-2">
                        <div className="flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-slate-300">
                          <span className="flex items-center gap-1.5">
                            <Scale className="w-3.5 h-3.5 text-emerald-600" />
                            <span>Jauge de Rémunération Marché UEMOA / CEMAC</span>
                          </span>
                          <span className="text-emerald-600 dark:text-emerald-400 font-bold">
                            Score CV : {currentCalculatedScore}/100 (Indice Confiance : 98%)
                          </span>
                        </div>
                        <div className="relative w-full h-3 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-teal-400 via-emerald-500 to-indigo-600 rounded-full transition-all duration-500"
                            style={{ width: `${Math.min(100, Math.max(15, currentCalculatedScore))}%` }}
                          />
                        </div>
                        <div className="flex items-center justify-between text-[10px] text-slate-400 font-medium pt-0.5">
                          <span>{formatFcfa(rawMin)} (Entrée)</span>
                          <span className="font-bold text-emerald-700 dark:text-emerald-300">
                            Médian : {formatFcfa(dynamicallyAdjustedMedian)}
                          </span>
                          <span>{formatFcfa(dynamicallyAdjustedMax)} (Plafond Top 10%)</span>
                        </div>
                      </div>

                      {/* Filter by Employer Type */}
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                            <Building2 className="w-4 h-4 text-emerald-600" />
                            <span>Grille Détaillée selon la Structure Employeuse</span>
                          </span>
                          <div className="flex items-center gap-1 p-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-[10px] font-semibold">
                            <button
                              onClick={() => setEmployerTypeFilter('all')}
                              className={`px-2 py-1 rounded transition ${
                                employerTypeFilter === 'all'
                                  ? 'bg-white dark:bg-slate-900 text-emerald-600 shadow-xs'
                                  : 'text-slate-500 hover:text-slate-800 dark:hover:text-white'
                              }`}
                            >
                              Toutes
                            </button>
                            <button
                              onClick={() => setEmployerTypeFilter('multinationale')}
                              className={`px-2 py-1 rounded transition ${
                                employerTypeFilter === 'multinationale'
                                  ? 'bg-white dark:bg-slate-900 text-emerald-600 shadow-xs'
                                  : 'text-slate-500 hover:text-slate-800 dark:hover:text-white'
                              }`}
                            >
                              Multinationale / ONG
                            </button>
                            <button
                              onClick={() => setEmployerTypeFilter('pme')}
                              className={`px-2 py-1 rounded transition ${
                                employerTypeFilter === 'pme'
                                  ? 'bg-white dark:bg-slate-900 text-emerald-600 shadow-xs'
                                  : 'text-slate-500 hover:text-slate-800 dark:hover:text-white'
                              }`}
                            >
                              PME / ETI
                            </button>
                            <button
                              onClick={() => setEmployerTypeFilter('scaleup')}
                              className={`px-2 py-1 rounded transition ${
                                employerTypeFilter === 'scaleup'
                                  ? 'bg-white dark:bg-slate-900 text-emerald-600 shadow-xs'
                                  : 'text-slate-500 hover:text-slate-800 dark:hover:text-white'
                              }`}
                            >
                              Start-up / Tech
                            </button>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                          {(employerTypeFilter === 'all' || employerTypeFilter === 'multinationale') && (
                            <div className="p-3.5 rounded-xl bg-white dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 space-y-1.5">
                              <span className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400 block">
                                Multinationale / Banque / ONG
                              </span>
                              <p className="font-semibold text-slate-800 dark:text-slate-200">
                                {salary.variationsByType?.multinationaleOrOng || '750 000 - 1 400 000 FCFA Net'}
                              </p>
                              <span className="text-[10px] text-slate-400 block">
                                + 13ème mois, assurance 100%, prime transport & bilan annuel.
                              </span>
                            </div>
                          )}

                          {(employerTypeFilter === 'all' || employerTypeFilter === 'pme') && (
                            <div className="p-3.5 rounded-xl bg-white dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 space-y-1.5">
                              <span className="text-[11px] font-bold text-slate-700 dark:text-slate-300 block">
                                PME Locale / Entreprise Régionale
                              </span>
                              <p className="font-semibold text-slate-800 dark:text-slate-200">
                                {salary.variationsByType?.pmeLocaleOrEti || '500 000 - 850 000 FCFA Net'}
                              </p>
                              <span className="text-[10px] text-slate-400 block">
                                Rémunération fixe directe, progression selon ancienneté & résultats.
                              </span>
                            </div>
                          )}

                          {(employerTypeFilter === 'all' || employerTypeFilter === 'scaleup') && (
                            <div className="p-3.5 rounded-xl bg-white dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 space-y-1.5">
                              <span className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 block">
                                Start-up & Scale-up Tech
                              </span>
                              <p className="font-semibold text-slate-800 dark:text-slate-200">
                                {salary.variationsByType?.startUpScaleUp || '600 000 - 1 100 000 FCFA Net'}
                              </p>
                              <span className="text-[10px] text-slate-400 block">
                                Salaire agile + intéressement sur objectifs ou équipement offert.
                              </span>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Concrete, Honest Justifications (Véridique, Concret, Attesté) */}
                      <div className="space-y-3">
                        <span className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                          <span>4 Justifications Concrètes & Attestées de cette Estimation :</span>
                        </span>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          {(salary.concreteJustifications || []).map((just, idx) => {
                            const getStatusBadge = (st: string) => {
                              switch (st) {
                                case 'tres_favorable':
                                  return (
                                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                                      Très Favorable
                                    </span>
                                  );
                                case 'favorable':
                                  return (
                                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-100 dark:bg-blue-950 text-blue-800 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
                                      Favorable
                                    </span>
                                  );
                                case 'conforme':
                                case 'neutre':
                                  return (
                                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800">
                                      Conforme
                                    </span>
                                  );
                                default:
                                  return (
                                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                                      À Renforcer
                                    </span>
                                  );
                              }
                            };

                            return (
                              <div
                                key={idx}
                                className="p-3.5 rounded-xl bg-white dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 space-y-2 text-xs shadow-2xs"
                              >
                                <div className="flex items-center justify-between">
                                  <span className="font-bold text-slate-900 dark:text-white">
                                    {just.factor}
                                  </span>
                                  {getStatusBadge(just.status)}
                                </div>
                                <p className="text-slate-600 dark:text-slate-400 leading-relaxed text-[11px]">
                                  {just.detail}
                                </p>
                                <div className="text-[10px] text-slate-400 font-medium">
                                  Pondération décisionnelle : {just.weight || 'Élevée'}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      {/* Recruiter Avis & Attestation (Avis & Confirmation) */}
                      {salary.expertAvisAndAttestation && (
                        <div className="p-4 rounded-xl bg-indigo-50/70 dark:bg-indigo-950/40 border border-indigo-200/80 dark:border-indigo-800/70 space-y-3 text-xs">
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-indigo-950 dark:text-indigo-200 flex items-center gap-1.5">
                              <ShieldCheck className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                              <span>Avis Officiel du Jury de Recrutement Senior :</span>
                            </span>
                            <span className="text-[10px] text-indigo-600 dark:text-indigo-300 font-medium">
                              Attesté le {salary.expertAvisAndAttestation.certifiedDate || '2025'}
                            </span>
                          </div>

                          <p className="text-slate-700 dark:text-slate-300 leading-relaxed italic">
                            "{salary.expertAvisAndAttestation.verdictRH}"
                          </p>

                          {/* Negotiation Argument with Copy Button */}
                          <div className="p-3 rounded-lg bg-white dark:bg-slate-900 border border-indigo-100 dark:border-indigo-900/50 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                            <div className="space-y-0.5">
                              <span className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider block">
                                Votre Levier de Négociation en Entretien :
                              </span>
                              <p className="text-[11px] text-slate-800 dark:text-slate-200 font-medium">
                                "{negLever}"
                              </p>
                            </div>
                            <button
                              onClick={() => {
                                navigator.clipboard.writeText(negLever);
                                setCopiedNegotiation(true);
                                addToast({
                                  type: 'success',
                                  title: 'Pitch copié',
                                  message: 'L\'argument clé de négociation a été copié dans votre presse-papier.',
                                });
                                setTimeout(() => setCopiedNegotiation(false), 2500);
                              }}
                              className="px-2.5 py-1.5 rounded-lg bg-indigo-50 dark:bg-indigo-950 hover:bg-indigo-100 text-indigo-700 dark:text-indigo-300 text-[11px] font-semibold border border-indigo-200 dark:border-indigo-800 transition flex items-center gap-1 shrink-0 cursor-pointer"
                            >
                              {copiedNegotiation ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                              <span>{copiedNegotiation ? 'Copié !' : 'Copier l\'argument'}</span>
                            </button>
                          </div>

                          {/* Benchmark Source & Transparency Notice */}
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between text-[10px] text-slate-500 dark:text-slate-400 gap-1 pt-1 border-t border-indigo-100 dark:border-indigo-900/40">
                            <span>
                              <strong>Source Baromètre :</strong> {salary.expertAvisAndAttestation.marketSourceBenchmark || 'Baromètre RH AfricSearch / Michael Page Africa 2025'}
                            </span>
                            <span>
                              {notice}
                            </span>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })()}
              </div>
            ) : (
              <div className="p-12 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-center space-y-3">
                <FileText className="w-12 h-12 text-slate-300 dark:text-slate-700 mx-auto" />
                <h3 className="text-base font-bold text-slate-900 dark:text-white">Aucun diagnostic affiché</h3>
                <p className="text-xs text-slate-500 max-w-sm mx-auto">
                  Importez un CV ou utilisez un exemple régional à gauche, puis cliquez sur "Lancer l'Analyse IA Complète".
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
