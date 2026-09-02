import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useApp } from '../../context/AppContext';
import { api } from '../../services/api';
import { exportCoverLetterToPDF } from '../../utils/pdfGenerator';
import { LoadingSteps } from '../common/LoadingSteps';
import { SAMPLE_PROFILES } from '../../data/samples';
import { CoverLetterPaperSheet } from './CoverLetterPaperSheet';
import { SignaturePadModal } from './SignaturePadModal';
import { offlineStorage } from '../../services/offlineStorage';
import {
  FileSignature,
  Download,
  Copy,
  Check,
  Sparkles,
  RefreshCw,
  Edit3,
  User,
  FileText,
  Briefcase,
  ChevronDown,
  ChevronUp,
  Landmark,
  Lightbulb,
  Zap,
  Sliders,
  Printer,
  Eye,
  Type,
  Palette,
  Layers,
  PenTool,
  Award,
  Clock,
  BookOpen
} from 'lucide-react';
import { CoverLetter } from '../../types';
import { firestoreService } from '../../services/firestoreService';

export const CoverLetterView: React.FC = () => {
  const { user } = useAuth();
  const { activeCV, addToast, recordTestResult } = useApp();

  const [candidateName, setCandidateName] = useState<string>(user?.name || 'Konan Kouamé');
  const [candidateEmail, setCandidateEmail] = useState<string>(user?.email || 'candidat@careercoach-ia.com');
  const [candidatePhone, setCandidatePhone] = useState<string>(user?.phone || '+225 07 00 00 00 00');
  const [jobTitle, setJobTitle] = useState<string>('Développeur Full-Stack Web & Mobile');
  const [companyName, setCompanyName] = useState<string>('Julaya Africa');
  const [location, setLocation] = useState<string>(
    user?.countryFocus === 'ci' ? 'Abidjan, Côte d\'Ivoire' : user?.countryFocus === 'sn' ? 'Dakar, Sénégal' : 'Abidjan / Dakar / Douala'
  );
  const [recipientName, setRecipientName] = useState<string>('Madame / Monsieur le Responsable du Recrutement');
  const [tone, setTone] = useState<'formel' | 'creatif' | 'concis'>('formel');
  const [jobOfferText, setJobOfferText] = useState<string>(SAMPLE_PROFILES[0].sampleJobOffer.text);
  const [cvText, setCvText] = useState<string>(activeCV?.rawText || SAMPLE_PROFILES[0].cvText);
  const [showAdvancedCV, setShowAdvancedCV] = useState<boolean>(false);

  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [letter, setLetter] = useState<CoverLetter | null>(null);
  const [editableContent, setEditableContent] = useState<string>('');
  const [viewMode, setViewMode] = useState<'sheet' | 'raw'>('sheet');
  const [copied, setCopied] = useState<boolean>(false);
  const [isSignatureModalOpen, setIsSignatureModalOpen] = useState<boolean>(false);

  const toneDefinitions = [
    {
      id: 'formel' as const,
      label: 'Formel & Protocolaire',
      subtitle: 'Institutionnel & Rigoureux',
      desc: 'Style soigné et soutenu, respect absolu des hiérarchies (Banques, Multinationales, Cabinets, Administration).',
      icon: Landmark,
      badge: 'Institutionnel',
      color: 'border-blue-500 bg-blue-50/50 dark:bg-blue-950/30 text-blue-700 dark:text-blue-300',
      activeRing: 'ring-2 ring-blue-500/60 bg-blue-50/80 dark:bg-blue-950/50 border-blue-500',
    },
    {
      id: 'creatif' as const,
      label: 'Créatif & Storytelling',
      subtitle: 'Audace & Vision',
      desc: 'Accroche originale et narrative valorisant la passion, l\'innovation et l\'énergie créative (FinTech, Startups, Agences).',
      icon: Lightbulb,
      badge: 'Différenciant',
      color: 'border-amber-500 bg-amber-50/50 dark:bg-amber-950/30 text-amber-700 dark:text-amber-300',
      activeRing: 'ring-2 ring-amber-500/60 bg-amber-50/80 dark:bg-amber-950/50 border-amber-500',
    },
    {
      id: 'concis' as const,
      label: 'Concis & Impact Rapide',
      subtitle: 'Direct & ROI Chiffré',
      desc: 'Synthétique (~200 mots), orienté résultats chiffrés et disponibilité opérationnelle (C-Level, recruteurs pressés).',
      icon: Zap,
      badge: 'Lecture Express',
      color: 'border-emerald-500 bg-emerald-50/50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-300',
      activeRing: 'ring-2 ring-emerald-500/60 bg-emerald-50/80 dark:bg-emerald-950/50 border-emerald-500',
    },
  ];

  // Sync with active CV or user profile changes
  useEffect(() => {
    if (activeCV?.rawText) {
      setCvText(activeCV.rawText);
    }
  }, [activeCV]);

  useEffect(() => {
    if (user?.name) setCandidateName(user.name);
    if (user?.email) setCandidateEmail(user.email);
    if (user?.phone) setCandidatePhone(user.phone);
  }, [user]);

  const handleGenerate = async () => {
    if (!jobTitle.trim() || !companyName.trim()) {
      addToast({
        type: 'warning',
        title: 'Champs manquants',
        message: 'Veuillez préciser le titre du poste et l\'entreprise.',
      });
      return;
    }

    if (!cvText.trim()) {
      addToast({
        type: 'warning',
        title: 'CV ou Parcours requis',
        message: 'Veuillez coller ou sélectionner le contenu de votre CV pour guider la rédaction.',
      });
      return;
    }

    setIsGenerating(true);
    try {
      const res = await api.generateCoverLetter({
        candidateName,
        candidateEmail,
        candidatePhone,
        cvText,
        jobOfferText,
        jobTitle,
        companyName,
        location,
        recipientName,
        tone,
      });

      setLetter(res.letter);
      setEditableContent(res.letter.content);
      // Save locally to IndexedDB for offline access
      await offlineStorage.saveCoverLetterOffline(res.letter).catch(() => {});
      if (user?.id) {
        await firestoreService.saveCoverLetter(user.id, res.letter).catch(() => {});
      }

      await recordTestResult({
        type: 'cover-letter',
        score: 88,
        title: `Lettre de Motivation : ${jobTitle} (${companyName}) [Style ${tone}]`,
      });

      addToast({
        type: 'success',
        title: 'Lettre de motivation générée',
        message: `Rédigée avec succès dans le style ${tone.toUpperCase()} et synchronisée.`,
      });
    } catch (err: any) {
      addToast({
        type: 'error',
        title: 'Erreur de rédaction',
        message: err.message || 'Impossible de générer la lettre.',
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCopy = () => {
    const textToCopy = letter?.content || editableContent;
    navigator.clipboard.writeText(textToCopy);
    setCopied(true);
    addToast({
      type: 'success',
      title: 'Copié !',
      message: 'Le texte de la lettre a été copié dans votre presse-papier.',
    });
    setTimeout(() => setCopied(false), 2000);
  };

  const handlePrint = () => {
    window.print();
  };

  const handleLoadSample = (index: number) => {
    const sample = SAMPLE_PROFILES[index % SAMPLE_PROFILES.length];
    setCandidateName(sample.name);
    setJobTitle(sample.sampleJobOffer.title);
    setCompanyName(sample.sampleJobOffer.company);
    setLocation(`${sample.city}, ${sample.countryLabel}`);
    setCvText(sample.cvText);
    setJobOfferText(sample.sampleJobOffer.text);
    addToast({
      type: 'info',
      title: 'Exemple chargé',
      message: `Profil de ${sample.name} pour le poste chez ${sample.sampleJobOffer.company} chargé.`,
    });
  };

  const activeToneObj = toneDefinitions.find((t) => t.id === (letter?.tone || tone)) || toneDefinitions[0];

  const wordCount = (letter?.content || editableContent).split(/\s+/).filter(Boolean).length;
  const readingTime = Math.max(1, Math.ceil(wordCount / 180));

  return (
    <div className="space-y-6 pb-12">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs no-print">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-slate-900 dark:text-white font-display flex items-center gap-2">
              <FileSignature className="w-5 h-5 text-violet-600" />
              Générateur de Lettre de Motivation IA
            </h1>
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-violet-50 dark:bg-violet-950 text-violet-700 dark:text-violet-300 border border-violet-200 dark:border-violet-800">
              Studio Papier Réel & Manuscrit
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Rendu authentique et ultra-réaliste comme une vraie lettre officielle : en-tête protocolaire, calligraphie manuscrite, encre de plume, texture de papier vélin et sceau RH.
          </p>
        </div>

        {letter && (
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={handlePrint}
              className="px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-semibold border border-slate-200 dark:border-slate-700 transition flex items-center gap-1.5"
              title="Imprimer directement au format papier A4"
            >
              <Printer className="w-4 h-4" />
              <span className="hidden sm:inline">Imprimer</span>
            </button>
            <button
              onClick={handleCopy}
              className="px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-semibold border border-slate-200 dark:border-slate-700 transition flex items-center gap-1.5"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
              <span>{copied ? 'Copié' : 'Copier'}</span>
            </button>
            <button
              onClick={() => exportCoverLetterToPDF(letter, candidateName)}
              className="px-3.5 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-bold shadow-md shadow-violet-600/20 transition flex items-center gap-1.5"
            >
              <Download className="w-4 h-4" />
              <span>Télécharger (PDF A4)</span>
            </button>
          </div>
        )}
      </div>

      {isGenerating ? (
        <LoadingSteps
          title="Rédaction de la lettre de motivation authentique..."
          steps={[
            `Extraction des réalisations concrètes et chiffres clés de votre CV`,
            `Alignement stratégique sur les exigences et la culture de ${companyName}`,
            `Structuration en 4 temps (Vous • Moi • Nous • Action) & formule de politesse`,
            `Génération de l'en-tête officiel, du sceau et de la signature pour ${candidateName}`,
          ]}
          currentStepIndex={2}
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column: Form Setup (4 cols) */}
          <div className="lg:col-span-4 space-y-4 no-print">
            <div className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                  <Briefcase className="w-4 h-4 text-violet-600" />
                  Paramètres de Candidature
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => handleLoadSample(0)}
                    className="text-[10px] px-2 py-0.5 rounded-lg bg-violet-50 dark:bg-violet-950 text-violet-600 font-semibold hover:bg-violet-100 transition"
                    title="Charger un profil type"
                  >
                    Exemple 1
                  </button>
                  <button
                    type="button"
                    onClick={() => handleLoadSample(1)}
                    className="text-[10px] px-2 py-0.5 rounded-lg bg-violet-50 dark:bg-violet-950 text-violet-600 font-semibold hover:bg-violet-100 transition"
                    title="Charger un profil type"
                  >
                    Exemple 2
                  </button>
                </div>
              </div>

              {/* Target Post & Company */}
              <div className="space-y-2.5">
                <div className="space-y-1">
                  <label className="text-slate-500 font-medium">Poste Visé *</label>
                  <input
                    type="text"
                    value={jobTitle}
                    onChange={(e) => setJobTitle(e.target.value)}
                    placeholder="Ex: Responsable Trésorerie & Audit"
                    className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white font-medium focus:ring-2 focus:ring-violet-500/50 outline-hidden"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-slate-500 font-medium">Entreprise Cible *</label>
                  <input
                    type="text"
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    placeholder="Ex: Julaya Africa"
                    className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white font-medium focus:ring-2 focus:ring-violet-500/50 outline-hidden"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <label className="text-slate-500 font-medium">Ville / Pays</label>
                  <input
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="Abidjan, Côte d'Ivoire"
                    className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-violet-500/50 outline-hidden"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-slate-500 font-medium">Destinataire</label>
                  <input
                    type="text"
                    value={recipientName}
                    onChange={(e) => setRecipientName(e.target.value)}
                    placeholder="Direction des RH"
                    className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-violet-500/50 outline-hidden"
                  />
                </div>
              </div>

              {/* SÉLECTEUR DE TON (FORMEL, CRÉATIF, CONCIS) */}
              <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                <div className="flex items-center justify-between">
                  <label className="text-slate-800 dark:text-slate-200 font-bold flex items-center gap-1.5">
                    <Sliders className="w-3.5 h-3.5 text-violet-600" />
                    <span>Tonalité de Rédaction</span>
                  </label>
                  <span className="text-[10px] text-slate-400 capitalize">
                    {tone}
                  </span>
                </div>

                <div className="space-y-2">
                  {toneDefinitions.map((t) => {
                    const Icon = t.icon;
                    const isSelected = tone === t.id;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setTone(t.id)}
                        className={`w-full p-2.5 rounded-2xl border text-left transition flex items-center justify-between ${
                          isSelected
                            ? t.activeRing
                            : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/40 text-slate-600 dark:text-slate-400'
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <div className={`p-1.5 rounded-xl ${isSelected ? 'bg-violet-600 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'}`}>
                            <Icon className="w-3.5 h-3.5" />
                          </div>
                          <div>
                            <div className="font-bold text-xs text-slate-900 dark:text-white">{t.label}</div>
                            <div className="text-[10px] text-slate-500 dark:text-slate-400 leading-tight">{t.subtitle}</div>
                          </div>
                        </div>
                        <span className={`text-[9px] px-2 py-0.5 rounded-md font-semibold ${t.color}`}>
                          {t.badge}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Candidate Info Section */}
              <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-2">
                <span className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5 text-violet-600" />
                  Identité du Signataire
                </span>
                <div className="space-y-2">
                  <input
                    type="text"
                    value={candidateName}
                    onChange={(e) => setCandidateName(e.target.value)}
                    placeholder="Nom & Prénom (ex: Konan Kouamé)"
                    className="w-full p-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white text-[11px]"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={candidateEmail}
                      onChange={(e) => setCandidateEmail(e.target.value)}
                      placeholder="Email"
                      className="p-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white text-[11px]"
                    />
                    <input
                      type="text"
                      value={candidatePhone}
                      onChange={(e) => setCandidatePhone(e.target.value)}
                      placeholder="Téléphone"
                      className="p-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white text-[11px]"
                    />
                  </div>
                </div>
              </div>

              {/* Job Offer Input */}
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <label className="text-slate-500 font-medium">Offre d'Emploi ou Missions Clés</label>
                  <span className="text-[10px] text-violet-600 font-semibold">Conseillé</span>
                </div>
                <textarea
                  value={jobOfferText}
                  onChange={(e) => setJobOfferText(e.target.value)}
                  rows={3}
                  placeholder="Collez ici les missions de l'offre pour un alignement sur-mesure..."
                  className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-[11px] font-mono text-slate-900 dark:text-white resize-none focus:ring-2 focus:ring-violet-500/50 outline-hidden"
                />
              </div>

              {/* CV / Background Inspector */}
              <div className="space-y-1 pt-1 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowAdvancedCV(!showAdvancedCV)}
                  className="w-full flex items-center justify-between text-left py-1 text-slate-700 dark:text-slate-300 font-semibold text-xs hover:text-violet-600 transition"
                >
                  <div className="flex items-center gap-1.5">
                    <FileText className="w-3.5 h-3.5 text-violet-600" />
                    <span>Contenu du CV ({cvText.split('\n').filter(Boolean).length} lignes)</span>
                  </div>
                  {showAdvancedCV ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                </button>

                {showAdvancedCV && (
                  <div className="space-y-1.5 pt-1 animate-in fade-in duration-150">
                    <p className="text-[10px] text-slate-400">
                      Les chiffres et compétences réelles de ce CV seront automatiquement injectés :
                    </p>
                    <textarea
                      value={cvText}
                      onChange={(e) => setCvText(e.target.value)}
                      rows={4}
                      placeholder="Texte brut du CV..."
                      className="w-full p-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-[10px] font-mono text-slate-900 dark:text-white resize-none"
                    />
                  </div>
                )}
              </div>

              {/* Generate Button */}
              <button
                onClick={handleGenerate}
                disabled={isGenerating || !jobTitle.trim() || !companyName.trim()}
                className="w-full py-3.5 rounded-2xl bg-violet-600 hover:bg-violet-500 text-white font-bold text-xs shadow-lg shadow-violet-600/25 transition flex items-center justify-center gap-2 disabled:opacity-50"
              >
                <Sparkles className="w-4 h-4" />
                <span>Générer la Lettre Authentique</span>
              </button>
            </div>
          </div>

          {/* Right Column: Interactive Paper Studio (8 cols) */}
          <div className="lg:col-span-8 space-y-4">
            {letter ? (
              <div className="space-y-4">
                {/* STUDIO TOOLBAR (Paper Texture, Font Style, Ink Color, Signature) */}
                <div className="p-4 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-3 no-print">
                  <div className="flex flex-wrap items-center justify-between gap-3 pb-2 border-b border-slate-100 dark:border-slate-800">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                        <Palette className="w-3.5 h-3.5 text-violet-600" />
                        Personnalisation Visuelle & Rendu Réel
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      {/* View mode toggle */}
                      <div className="flex p-0.5 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                        <button
                          onClick={() => setViewMode('sheet')}
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition flex items-center gap-1 ${
                            viewMode === 'sheet'
                              ? 'bg-white dark:bg-slate-900 text-violet-600 shadow-xs'
                              : 'text-slate-500 hover:text-slate-800'
                          }`}
                        >
                          <Eye className="w-3 h-3" />
                          <span>Feuille Réelle</span>
                        </button>
                        <button
                          onClick={() => setViewMode('raw')}
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition flex items-center gap-1 ${
                            viewMode === 'raw'
                              ? 'bg-white dark:bg-slate-900 text-violet-600 shadow-xs'
                              : 'text-slate-500 hover:text-slate-800'
                          }`}
                        >
                          <Edit3 className="w-3 h-3" />
                          <span>Mode Texte</span>
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Visual controls row */}
                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
                    {/* 1. Modèle Typographique */}
                    <div className="space-y-1">
                      <label className="text-[11px] font-semibold text-slate-500 flex items-center gap-1">
                        <Type className="w-3 h-3 text-violet-600" /> Modèle & Police
                      </label>
                      <select
                        value={letter.templateStyle || 'executive_serif'}
                        onChange={(e) => setLetter({ ...letter, templateStyle: e.target.value as any })}
                        className="w-full p-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-800 dark:text-slate-200 outline-hidden"
                      >
                        <option value="executive_serif">Exécutif Haute Direction (Serif)</option>
                        <option value="manuscript_handwritten">Manuscrit & Plume (Handwritten)</option>
                        <option value="corporate_modern">Corporate Moderne (Sans-Serif)</option>
                        <option value="minimalist_clean">Minimaliste Épuré (Classique)</option>
                      </select>
                    </div>

                    {/* 2. Texture du Papier */}
                    <div className="space-y-1">
                      <label className="text-[11px] font-semibold text-slate-500 flex items-center gap-1">
                        <Layers className="w-3 h-3 text-violet-600" /> Texture du Papier
                      </label>
                      <select
                        value={letter.paperTexture || 'ivory_parchment'}
                        onChange={(e) => setLetter({ ...letter, paperTexture: e.target.value as any })}
                        className="w-full p-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-800 dark:text-slate-200 outline-hidden"
                      >
                        <option value="ivory_parchment">Vélin Ivoire Grand Luxe</option>
                        <option value="pure_white">Blanc Pur Exécutif 120g</option>
                        <option value="textured_linen">Papier Lin Ciselé</option>
                      </select>
                    </div>

                    {/* 3. Couleur de l'Encre */}
                    <div className="space-y-1">
                      <label className="text-[11px] font-semibold text-slate-500 flex items-center gap-1">
                        <Palette className="w-3 h-3 text-violet-600" /> Encre de Rédaction
                      </label>
                      <select
                        value={letter.inkColor || 'deep_navy'}
                        onChange={(e) => setLetter({ ...letter, inkColor: e.target.value as any })}
                        className="w-full p-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-800 dark:text-slate-200 outline-hidden"
                      >
                        <option value="deep_navy">Bleu Nuit Exécutif</option>
                        <option value="royal_blue">Bleu Roi Manuscrit</option>
                        <option value="charcoal_black">Noir Encre de Chine</option>
                      </select>
                    </div>

                    {/* 4. Signature Manuscrite */}
                    <div className="space-y-1">
                      <label className="text-[11px] font-semibold text-slate-500 flex items-center gap-1">
                        <PenTool className="w-3 h-3 text-violet-600" /> Signature
                      </label>
                      <button
                        type="button"
                        onClick={() => setIsSignatureModalOpen(true)}
                        className="w-full p-2 rounded-xl bg-violet-50 dark:bg-violet-950/60 hover:bg-violet-100 text-violet-700 dark:text-violet-300 font-bold border border-violet-200 dark:border-violet-800 transition flex items-center justify-center gap-1.5"
                      >
                        <PenTool className="w-3.5 h-3.5" />
                        <span>Signer au Doigt / Calligraphie</span>
                      </button>
                    </div>
                  </div>

                  {/* Highlights pills */}
                  {letter.keyHighlightsMentioned && letter.keyHighlightsMentioned.length > 0 && (
                    <div className="p-3 rounded-2xl bg-violet-50/50 dark:bg-violet-950/30 border border-violet-100 dark:border-violet-900/40 space-y-1.5">
                      <div className="text-[11px] font-bold text-violet-900 dark:text-violet-200 flex items-center justify-between">
                        <span className="flex items-center gap-1.5">
                          <Award className="w-3.5 h-3.5 text-violet-600" />
                          Preuves concrètes & chiffres du CV intégrés avec succès :
                        </span>
                        <span className="text-[10px] text-slate-400 font-normal">
                          {wordCount} mots • ~{readingTime} min de lecture
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {letter.keyHighlightsMentioned.map((h, i) => (
                          <span
                            key={i}
                            className="px-2 py-0.5 rounded-md bg-white dark:bg-slate-900 text-[10px] font-medium text-slate-700 dark:text-slate-300 border border-violet-200/60 dark:border-violet-800/60"
                          >
                            ✓ {h}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* VIEW 1: THE REALISTIC PAPER SHEET CANVAS */}
                {viewMode === 'sheet' && (
                  <CoverLetterPaperSheet
                    letter={letter}
                    onUpdateLetter={(updated) => {
                      setLetter(updated);
                      setEditableContent(updated.content);
                    }}
                    onOpenSignatureModal={() => setIsSignatureModalOpen(true)}
                  />
                )}

                {/* VIEW 2: RAW TEXT EDITOR */}
                {viewMode === 'raw' && (
                  <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
                    <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800 text-xs">
                      <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-white">
                        <Edit3 className="w-4 h-4 text-violet-600" />
                        <span>Éditeur Texte Brut</span>
                        <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold border ${activeToneObj.color}`}>
                          Ton : {activeToneObj.label}
                        </span>
                      </div>
                      <span className="text-[11px] text-slate-400">
                        {wordCount} mots
                      </span>
                    </div>

                    <textarea
                      value={editableContent}
                      onChange={(e) => {
                        setEditableContent(e.target.value);
                        setLetter({ ...letter, content: e.target.value });
                      }}
                      rows={20}
                      className="w-full p-4 rounded-2xl bg-slate-50/70 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 font-sans text-xs sm:text-sm text-slate-900 dark:text-slate-100 leading-relaxed focus:outline-hidden focus:ring-2 focus:ring-violet-500/50 resize-y whitespace-pre-wrap"
                    />
                  </div>
                )}
              </div>
            ) : (
              /* Empty state before generation */
              <div className="p-12 sm:p-16 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-center space-y-4">
                <div className="w-16 h-16 rounded-3xl bg-violet-50 dark:bg-violet-950 text-violet-600 flex items-center justify-center mx-auto shadow-inner">
                  <FileSignature className="w-8 h-8" />
                </div>
                <div className="space-y-1">
                  <h3 className="text-base font-bold text-slate-900 dark:text-white font-display">
                    Votre Lettre Authentique Apparaîtra Ici
                  </h3>
                  <p className="text-xs text-slate-500 max-w-md mx-auto">
                    Sélectionnez votre ton (<strong>Formel & Protocolaire</strong>, <strong>Créatif & Storytelling</strong> ou <strong>Concis</strong>), renseignez le poste et l'entreprise cible, puis cliquez sur <strong>Générer la Lettre Authentique</strong>.
                  </p>
                </div>
                <div className="flex flex-wrap justify-center gap-2 pt-2 text-xs">
                  <span className="px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700">
                    📜 Texture Papier Vélin A4
                  </span>
                  <span className="px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700">
                    ✍️ Signature Manuscrite / Canvas
                  </span>
                  <span className="px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700">
                    🏛️ En-tête Protocolaire Officiel
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Signature Modal */}
      <SignaturePadModal
        isOpen={isSignatureModalOpen}
        onClose={() => setIsSignatureModalOpen(false)}
        candidateName={candidateName}
        currentType={letter?.signatureType}
        onSaveSignature={(signatureDataUrl, type) => {
          if (letter) {
            setLetter({
              ...letter,
              signatureType: type,
              customSignatureDataUrl: signatureDataUrl || letter.customSignatureDataUrl,
            });
            addToast({
              type: 'success',
              title: 'Signature appliquée',
              message: type === 'custom_canvas' ? 'Votre signature manuscrite a été insérée.' : 'Le style calligraphique a été mis à jour.',
            });
          }
        }}
      />
    </div>
  );
};
