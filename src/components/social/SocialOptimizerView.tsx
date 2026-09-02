import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useApp } from '../../context/AppContext';
import { api } from '../../services/api';
import { LoadingSteps } from '../common/LoadingSteps';
import {
  Share2,
  Copy,
  Check,
  Sparkles,
  Video,
  Users,
  Linkedin,
  MessageCircle,
  Hash,
  Lightbulb,
  ArrowRight,
  TrendingUp,
  Bookmark,
  ShieldCheck,
  Play
} from 'lucide-react';
import { SocialOptimizationResult } from '../../types';
import { firestoreService } from '../../services/firestoreService';

export const SocialOptimizerView: React.FC = () => {
  const { user } = useAuth();
  const { addToast, recordTestResult } = useApp();

  const [activeChannel, setActiveChannel] = useState<'linkedin' | 'tiktok' | 'facebook'>('linkedin');
  const [currentInput, setCurrentInput] = useState<string>(
    `${user?.currentRole || 'Professionnel'} spécialisé en ${(user?.sectorTarget || 'tech_telecom').replace('_', ' ')} basé à ${user?.countryFocus === 'sn' ? 'Dakar' : 'Abidjan'}. Titulaire d'une Licence / Master, je recherche un poste à fort impact.`
  );
  const [isOptimizing, setIsOptimizing] = useState<boolean>(false);
  const [result, setResult] = useState<SocialOptimizationResult | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const handleCopy = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    addToast({
      type: 'success',
      title: 'Copié dans le presse-papier !',
      message: 'Prêt à être collé sur vos réseaux.',
    });
    setTimeout(() => setCopiedKey(null), 2500);
  };

  const handleGenerate = async (channelOverride?: 'linkedin' | 'tiktok' | 'facebook') => {
    const channel = channelOverride || activeChannel;
    setIsOptimizing(true);
    try {
      const res = await api.optimizeSocialProfile({
        channel,
        currentInput,
        sector: user?.sectorTarget || 'tech_telecom',
        experienceLevel: user?.experienceLevel || 'junior',
      });

      setResult(res.result);
      if (user?.id) {
        await firestoreService.saveSocialOptimization(user.id, res.result);
      }

      await recordTestResult({
        type: 'social',
        score: 90,
        title: `Optimisation Personal Branding (${channel.toUpperCase()})`,
      });

      addToast({
        type: 'success',
        title: 'Optimisation prête !',
        message: `Contenus générés pour ${channel.toUpperCase()} adaptés au marché local et synchronisés.`,
      });
    } catch (err: any) {
      addToast({
        type: 'error',
        title: 'Erreur',
        message: err.message || 'Impossible de générer le profil.',
      });
    } finally {
      setIsOptimizing(false);
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-slate-900 dark:text-white font-display">
              Visibilité & Optimisation Réseaux Pro
            </h1>
            <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
              Personal Branding Afrique
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Maximisez vos opportunités en Afrique francophone grâce à LinkedIn, TikTok (Pitch Vidéo) et Facebook (Groupes d'emploi).
          </p>
        </div>
      </div>

      {/* Channel Switcher */}
      <div className="grid grid-cols-3 gap-3">
        <button
          onClick={() => {
            setActiveChannel('linkedin');
            if (!result || result.channel !== 'linkedin') handleGenerate('linkedin');
          }}
          className={`p-4 rounded-2xl border transition text-left flex items-center justify-between ${
            activeChannel === 'linkedin'
              ? 'border-blue-500 bg-blue-50/60 dark:bg-blue-950/40 text-blue-950 dark:text-blue-200 shadow-xs'
              : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/60'
          }`}
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center font-bold">
              <Linkedin className="w-5 h-5" />
            </div>
            <div>
              <div className="font-bold text-xs sm:text-sm">LinkedIn Pro</div>
              <div className="text-[11px] text-slate-500">Titre, Résumé & Post</div>
            </div>
          </div>
          <span className="text-[10px] font-bold bg-blue-100 dark:bg-blue-900/60 text-blue-800 dark:text-blue-300 px-2 py-0.5 rounded hidden sm:inline">
            B2B & Recruteurs
          </span>
        </button>

        <button
          onClick={() => {
            setActiveChannel('tiktok');
            if (!result || result.channel !== 'tiktok') handleGenerate('tiktok');
          }}
          className={`p-4 rounded-2xl border transition text-left flex items-center justify-between ${
            activeChannel === 'tiktok'
              ? 'border-fuchsia-500 bg-fuchsia-50/60 dark:bg-fuchsia-950/40 text-fuchsia-950 dark:text-fuchsia-200 shadow-xs'
              : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/60'
          }`}
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-slate-900 via-fuchsia-600 to-cyan-500 text-white flex items-center justify-center font-bold">
              <Video className="w-5 h-5" />
            </div>
            <div>
              <div className="font-bold text-xs sm:text-sm">TikTok Pitch</div>
              <div className="text-[11px] text-slate-500">Script Vidéo 45s</div>
            </div>
          </div>
          <span className="text-[10px] font-bold bg-fuchsia-100 dark:bg-fuchsia-900/60 text-fuchsia-800 dark:text-fuchsia-300 px-2 py-0.5 rounded hidden sm:inline">
            Créatifs & Tech
          </span>
        </button>

        <button
          onClick={() => {
            setActiveChannel('facebook');
            if (!result || result.channel !== 'facebook') handleGenerate('facebook');
          }}
          className={`p-4 rounded-2xl border transition text-left flex items-center justify-between ${
            activeChannel === 'facebook'
              ? 'border-indigo-500 bg-indigo-50/60 dark:bg-indigo-950/40 text-indigo-950 dark:text-indigo-200 shadow-xs'
              : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/60'
          }`}
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center font-bold">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <div className="font-bold text-xs sm:text-sm">Groupes Facebook</div>
              <div className="text-[11px] text-slate-500">Annonces & Entraide</div>
            </div>
          </div>
          <span className="text-[10px] font-bold bg-indigo-100 dark:bg-indigo-900/60 text-indigo-800 dark:text-indigo-300 px-2 py-0.5 rounded hidden sm:inline">
            Réseau Local
          </span>
        </button>
      </div>

      {isOptimizing ? (
        <LoadingSteps
          title={`Génération des contenus ${activeChannel.toUpperCase()}...`}
          steps={[
            "Analyse du positionnement et des compétences clés",
            "Rédaction selon les codes de viralité et de crédibilité",
            "Sélection des hashtags stratégiques Afrique & sous-région",
            "Mise en forme prête à copier-coller",
          ]}
          currentStepIndex={2}
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column: Context Input & Adjustments (4 cols) */}
          <div className="lg:col-span-4 space-y-4">
            <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
              <span className="text-xs font-bold text-slate-900 dark:text-white">
                Votre profil & Objectif
              </span>
              <textarea
                value={currentInput}
                onChange={(e) => setCurrentInput(e.target.value)}
                rows={6}
                placeholder="Décrivez votre expérience, vos réalisations clés et le type de poste recherché..."
                className="w-full p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-blue-500/50 resize-none leading-relaxed"
              />

              <button
                onClick={() => handleGenerate()}
                disabled={isOptimizing || !currentInput.trim()}
                className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold shadow-md shadow-blue-600/20 transition flex items-center justify-center gap-2"
              >
                <Sparkles className="w-4 h-4" />
                <span>Régénérer le Contenu Optimisé</span>
              </button>
            </div>
          </div>

          {/* Right Column: Platform Results (8 cols) */}
          <div className="lg:col-span-8 space-y-4">
            {result?.channel === 'linkedin' && result.linkedin && (
              <div className="space-y-4">
                {/* Headline Suggestions */}
                <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-3">
                  <span className="text-xs font-bold text-slate-900 dark:text-white block">
                    1. Titres de Profil LinkedIn Recommandés
                  </span>
                  <div className="space-y-2">
                    {result.linkedin.headlineSuggestions?.map((h, idx) => (
                      <div key={idx} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
                        <div className="space-y-0.5 min-w-0">
                          <div className="text-xs font-bold text-slate-900 dark:text-white">{h.title}</div>
                          <div className="text-[10px] text-slate-400">{h.formulaUsed} (Score ATS: {h.estimatedAtsScore}/100)</div>
                        </div>
                        <button
                          onClick={() => handleCopy(h.title, `head_${idx}`)}
                          className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-800 hover:bg-blue-50 text-blue-600 text-xs font-semibold shrink-0 border border-slate-200 dark:border-slate-700"
                        >
                          {copiedKey === `head_${idx}` ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* About Section */}
                <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-3">
                  <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
                    <span className="text-xs font-bold text-slate-900 dark:text-white">
                      2. Section "Infos / À Propos" Complète
                    </span>
                    <button
                      onClick={() => handleCopy(result.linkedin?.aboutSection?.fullText || '', 'about')}
                      className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-blue-50 text-blue-600 text-xs font-semibold flex items-center gap-1"
                    >
                      {copiedKey === 'about' ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copiedKey === 'about' ? 'Copié !' : 'Copier Tout'}</span>
                    </button>
                  </div>
                  <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 text-xs text-slate-800 dark:text-slate-200 whitespace-pre-line leading-relaxed font-sans">
                    {result.linkedin.aboutSection?.fullText}
                  </div>
                </div>

                {/* Keywords & Networking */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-2">
                    <span className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                      <Hash className="w-3.5 h-3.5 text-blue-600" />
                      Mots-Clés Référencement Afrique
                    </span>
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {result.linkedin.topAfricanSectorKeywords?.map((kw, i) => (
                        <span key={i} className="px-2 py-0.5 rounded-md bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-300 text-[11px] font-semibold">
                          {kw}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-2 text-xs">
                    <span className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                      <Lightbulb className="w-3.5 h-3.5 text-amber-500" />
                      Stratégie de Networking Direct
                    </span>
                    <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                      {result.linkedin.networkingStrategy}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {result?.channel === 'tiktok' && result.tiktok && (
              <div className="space-y-4">
                {/* TikTok Bio Template */}
                <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-3">
                  <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
                    <span className="text-xs font-bold text-slate-900 dark:text-white">
                      1. Bio TikTok Profil Pro
                    </span>
                    <button
                      onClick={() => handleCopy(`${result.tiktok?.bioTemplate.hookLine} | ${result.tiktok?.bioTemplate.credibilityProof}`, 'tt_bio')}
                      className="px-2.5 py-1 rounded-lg bg-fuchsia-50 dark:bg-fuchsia-950 text-fuchsia-600 text-xs font-semibold flex items-center gap-1"
                    >
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copier Bio</span>
                    </button>
                  </div>
                  <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 text-xs space-y-1">
                    <div className="font-bold text-slate-900 dark:text-white">{result.tiktok.bioTemplate?.hookLine}</div>
                    <div className="text-slate-600 dark:text-slate-400">{result.tiktok.bioTemplate?.credibilityProof}</div>
                  </div>
                </div>

                {/* Video Scripts */}
                <div className="space-y-3">
                  <span className="text-xs font-bold text-slate-900 dark:text-white block">
                    2. Scripts Vidéo "Pitch Me" Prêts à Tourner (45s)
                  </span>
                  {result.tiktok.videoHooksAndScripts?.map((v, idx) => (
                    <div key={idx} className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-3 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-fuchsia-600 dark:text-fuchsia-400 bg-fuchsia-50 dark:bg-fuchsia-950 px-2 py-0.5 rounded">
                          Concept {idx + 1} : Hook 3 Secondes
                        </span>
                        <button
                          onClick={() => handleCopy(`Hook: ${v.hook}\n\nDéroulé:\n${v.scriptOutline}\n\nVisuel:\n${v.visualAction}\n\nCall to Action:\n${v.callToAction}\n\nHashtags:\n${v.recommendedHashtags?.join(' ')}`, `v_script_${idx}`)}
                          className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-fuchsia-50 text-fuchsia-600 text-xs font-semibold flex items-center gap-1"
                        >
                          <Copy className="w-3.5 h-3.5" />
                          <span>Copier Script</span>
                        </button>
                      </div>

                      <div className="p-3 rounded-xl bg-fuchsia-50/50 dark:bg-fuchsia-950/30 border border-fuchsia-100 dark:border-fuchsia-900/40 font-bold text-slate-900 dark:text-white">
                        Accroche Visuelle/Vocale : "{v.hook}"
                      </div>

                      <div className="space-y-1 text-slate-700 dark:text-slate-300">
                        <strong>Déroulé du pitch (45s) :</strong>
                        <p className="leading-relaxed bg-slate-50 dark:bg-slate-800/40 p-3 rounded-xl">{v.scriptOutline}</p>
                      </div>

                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {v.recommendedHashtags?.map((h, hIdx) => (
                          <span key={hIdx} className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-[11px] font-semibold">
                            {h}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {result?.channel === 'facebook' && result.facebook && (
              <div className="space-y-4">
                {/* Job Post Template */}
                <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-3">
                  <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
                    <span className="text-xs font-bold text-slate-900 dark:text-white">
                      1. Publication pour Groupes Emploi & Entraide
                    </span>
                    <button
                      onClick={() => handleCopy(result.facebook?.jobHuntingPostTemplate?.body || '', 'fb_post')}
                      className="px-2.5 py-1 rounded-lg bg-indigo-50 dark:bg-indigo-950 text-indigo-600 text-xs font-semibold flex items-center gap-1"
                    >
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copier l'Annonce</span>
                    </button>
                  </div>
                  <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 text-xs text-slate-800 dark:text-slate-200 whitespace-pre-line leading-relaxed font-sans">
                    {result.facebook.jobHuntingPostTemplate?.body}
                  </div>
                  <div className="text-[11px] text-slate-400 italic">
                    Astuce créneau : {result.facebook.jobHuntingPostTemplate?.bestTimeToPost}
                  </div>
                </div>

                {/* Groups & Safety */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-2 text-xs">
                    <span className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                      <Users className="w-3.5 h-3.5 text-indigo-600" />
                      Types de Groupes Recommandés
                    </span>
                    <div className="space-y-1.5">
                      {result.facebook.recommendedGroupsToJoin?.map((g, idx) => (
                        <div key={idx} className="p-2 rounded-lg bg-slate-50 dark:bg-slate-800/40">
                          <div className="font-bold text-slate-900 dark:text-white">{g.groupType}</div>
                          <div className="text-[11px] text-slate-500">{g.howToEngage}</div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-2 text-xs">
                    <span className="font-bold text-amber-600 dark:text-amber-400 flex items-center gap-1.5">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      Sécurité & Protection
                    </span>
                    <ul className="space-y-1 text-slate-600 dark:text-slate-400">
                      {result.facebook.reputationAndSecurityAdvice?.map((adv, idx) => (
                        <li key={idx} className="flex items-start gap-1.5">
                          <span className="text-amber-500 font-bold">•</span>
                          <span>{adv}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            )}

            {!result && (
              <div className="p-12 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-center space-y-3">
                <Share2 className="w-12 h-12 text-slate-300 dark:text-slate-700 mx-auto" />
                <h3 className="text-base font-bold text-slate-900 dark:text-white">Sélectionnez un canal</h3>
                <p className="text-xs text-slate-500 max-w-sm mx-auto">
                  Choisissez LinkedIn, TikTok ou Facebook pour obtenir vos textes optimisés avec accroches et hashtags locaux.
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
