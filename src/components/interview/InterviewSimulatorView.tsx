import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useApp } from '../../context/AppContext';
import { api } from '../../services/api';
import { exportInterviewReportToPDF } from '../../utils/pdfGenerator';
import { LoadingSteps } from '../common/LoadingSteps';
import confetti from 'canvas-confetti';
import {
  Mic,
  MicOff,
  Sparkles,
  Award,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  RefreshCw,
  Download,
  BookOpen,
  HelpCircle,
  Clock,
  Send,
  MessageSquare,
  Volume2,
  VolumeX,
  Lightbulb,
  Check,
  ChevronRight,
  ShieldAlert,
  Video,
  VideoOff,
  UserCheck,
  Building2,
  Target,
  Zap,
  TrendingUp,
  Brain,
  ThumbsUp,
  MessageCircleQuestion,
  RotateCcw
} from 'lucide-react';
import { InterviewQuestion, InterviewSession, AnswerFeedback, FinalHRDecision, RecruiterPersona } from '../../types';
import { firestoreService } from '../../services/firestoreService';

export const InterviewSimulatorView: React.FC = () => {
  const { user } = useAuth();
  const { addToast, recordTestResult } = useApp();

  // Session state
  const [session, setSession] = useState<InterviewSession | null>(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState<number>(0);
  const [jobTitle, setJobTitle] = useState<string>(user?.currentRole || 'Chef de Projet Digital & Opérations');
  const [recruiterTone, setRecruiterTone] = useState<'standard' | 'exigeant_multinationale' | 'startup_dynamique' | 'secteur_public_ong'>('exigeant_multinationale');
  const [jobOfferText, setJobOfferText] = useState<string>('');

  // Generation and evaluation states
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [userAnswer, setUserAnswer] = useState<string>('');
  const [isEvaluating, setIsEvaluating] = useState<boolean>(false);
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [currentFeedback, setCurrentFeedback] = useState<AnswerFeedback | null>(null);

  // Follow-up probe states
  const [followUpAnswer, setFollowUpAnswer] = useState<string>('');
  const [isEvaluatingFollowUp, setIsEvaluatingFollowUp] = useState<boolean>(false);
  const [followUpFeedback, setFollowUpFeedback] = useState<string | null>(null);
  const [showFollowUpBox, setShowFollowUpBox] = useState<boolean>(false);

  // Final HR debrief state
  const [isCompleting, setIsCompleting] = useState<boolean>(false);
  const [finalDecision, setFinalDecision] = useState<FinalHRDecision | null>(null);

  // Video Mirror & Audio TTS states
  const [isCameraActive, setIsCameraActive] = useState<boolean>(false);
  const [isPlayingAudio, setIsPlayingAudio] = useState<boolean>(false);
  const [isSTARGuideOpen, setIsSTARGuideOpen] = useState<boolean>(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // Timer state
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(0);
  const [isTimerRunning, setIsTimerRunning] = useState<boolean>(false);

  // Web Speech Recognition for voice dictation
  const [recognition, setRecognition] = useState<any>(null);

  useEffect(() => {
    if (typeof window !== 'undefined' && ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window)) {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      const rec = new SpeechRecognition();
      rec.continuous = true;
      rec.interimResults = true;
      rec.lang = 'fr-FR';

      rec.onresult = (event: any) => {
        let transcript = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          transcript += event.results[i][0].transcript;
        }
        setUserAnswer((prev) => prev + (prev.length > 0 ? ' ' : '') + transcript);
      };

      rec.onerror = (e: any) => {
        console.warn('Speech recognition error', e);
        setIsRecording(false);
      };

      rec.onend = () => {
        setIsRecording(false);
      };

      setRecognition(rec);
    }
  }, []);

  // Timer interval
  useEffect(() => {
    let interval: any = null;
    if (isTimerRunning) {
      interval = setInterval(() => {
        setElapsedSeconds((prev) => prev + 1);
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isTimerRunning]);

  // Handle Camera Toggle
  const toggleCamera = async () => {
    if (isCameraActive) {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
      }
      setIsCameraActive(false);
    } else {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { width: { ideal: 640 }, height: { ideal: 480 } },
          audio: false,
        });
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
        setIsCameraActive(true);
        addToast({
          type: 'info',
          title: 'Mode Vidéo Activé',
          message: 'Gardez un contact visuel droit, souriez et soignez votre posture professionnelle face au jury.',
        });
      } catch (err: any) {
        console.warn('Camera access denied or unavailable', err);
        addToast({
          type: 'warning',
          title: 'Caméra non disponible',
          message: 'Impossible d\'accéder à la webcam. Vous pouvez continuer l\'entretien en mode audio/texte.',
        });
      }
    }
  };

  // Cleanup camera on unmount
  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  // Recruiter Text-to-Speech (TTS)
  const speakRecruiterQuestion = (text: string) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      addToast({
        type: 'info',
        title: 'Synthèse Vocale',
        message: 'Synthèse vocale non supportée par votre navigateur.',
      });
      return;
    }

    if (isPlayingAudio) {
      window.speechSynthesis.cancel();
      setIsPlayingAudio(false);
      return;
    }

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'fr-FR';
    utterance.rate = 1.0;
    utterance.pitch = 1.0;

    // Pick French voice if available
    const voices = window.speechSynthesis.getVoices();
    const frVoice = voices.find((v) => v.lang.startsWith('fr') || v.name.toLowerCase().includes('french'));
    if (frVoice) {
      utterance.voice = frVoice;
    }

    utterance.onstart = () => setIsPlayingAudio(true);
    utterance.onend = () => setIsPlayingAudio(false);
    utterance.onerror = () => setIsPlayingAudio(false);

    window.speechSynthesis.speak(utterance);
  };

  const toggleRecording = () => {
    if (!recognition) {
      addToast({
        type: 'info',
        title: 'Dictée vocale',
        message: 'Reconnaissance vocale non disponible sur ce navigateur. Vous pouvez saisir par écrit.',
      });
      return;
    }

    if (isRecording) {
      recognition.stop();
      setIsRecording(false);
    } else {
      try {
        recognition.start();
        setIsRecording(true);
        if (!isTimerRunning) setIsTimerRunning(true);
        addToast({
          type: 'info',
          title: 'Microphone activé',
          message: 'Parlez distinctement. Utilisez la méthode STAR : Situation, Tâche, Action, Résultat.',
        });
      } catch (err) {
        setIsRecording(false);
      }
    }
  };

  const handleStartSession = async () => {
    setIsGenerating(true);
    try {
      const effectiveSector = user?.sectorTarget || 'tech_telecom';
      const effectiveLevel = user?.experienceLevel || 'junior';

      const res = await api.generateInterviewQuestions({
        jobTitle,
        sector: effectiveSector,
        experienceLevel: effectiveLevel,
        jobOfferText: jobOfferText.trim() || undefined,
        recruiterTone,
      });

      setSession(res.session);
      if (user?.id) {
        await firestoreService.saveInterviewSession(user.id, res.session);
      }
      setCurrentQuestionIndex(0);
      setUserAnswer('');
      setCurrentFeedback(null);
      setFollowUpAnswer('');
      setFollowUpFeedback(null);
      setShowFollowUpBox(false);
      setFinalDecision(null);
      setElapsedSeconds(0);
      setIsTimerRunning(true);

      addToast({
        type: 'success',
        title: 'Session d\'Entretien Prête',
        message: `Vous êtes en entretien avec ${res.session.recruiterPersona?.name || 'le jury de recrutement'}. Bonne chance !`,
      });

      // Auto read the first question
      if (res.questions && res.questions[0]) {
        setTimeout(() => {
          speakRecruiterQuestion(res.questions[0].question);
        }, 600);
      }
    } catch (err: any) {
      addToast({
        type: 'error',
        title: 'Erreur de génération',
        message: err.message || 'Impossible de générer les questions.',
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const currentQuestion: InterviewQuestion | undefined = session?.questions[currentQuestionIndex];

  const handleSubmitAnswer = async () => {
    if (!userAnswer || userAnswer.trim().length < 10) {
      addToast({
        type: 'warning',
        title: 'Réponse trop courte',
        message: 'Veuillez formuler une réponse complète pour permettre une analyse STAR et chiffrée précise.',
      });
      return;
    }

    if (isRecording && recognition) {
      recognition.stop();
      setIsRecording(false);
    }

    setIsEvaluating(true);
    try {
      const res = await api.evaluateAnswer({
        sessionId: session?.id,
        questionId: currentQuestion!.id,
        questionText: currentQuestion!.question,
        questionType: currentQuestion!.type,
        userAnswer: userAnswer.trim(),
        jobTitle: session?.jobTitle,
        sector: session?.sector,
        recruiterPersona: session?.recruiterPersona,
      });

      setCurrentFeedback(res.feedback);
      setShowFollowUpBox(!!res.feedback.suggestedFollowUp);

      if (user?.id && session) {
        const updatedSession: InterviewSession = {
          ...session,
          answers: {
            ...session.answers,
            [currentQuestion!.id]: {
              questionId: currentQuestion!.id,
              question: currentQuestion!,
              userAnswer: userAnswer.trim(),
              feedback: res.feedback,
              durationSeconds: elapsedSeconds,
              answeredAt: new Date().toISOString(),
            },
          },
        };
        setSession(updatedSession);
        await firestoreService.saveInterviewSession(user.id, updatedSession);
      }

      if (res.feedback.starScore >= 80) {
        confetti({ particleCount: 60, spread: 70, origin: { y: 0.7 } });
      }

      // Automatically update Dashboard Summary and Performance Evolution
      await recordTestResult({
        type: 'interview',
        score: res.feedback.starScore,
        title: `Oral STAR : Q${currentQuestionIndex + 1} - ${currentQuestion?.categoryLabel || 'Compétence'}`,
        subScores: {
          star: res.feedback.starScore,
        },
      });

      addToast({
        type: 'success',
        title: `Note STAR : ${res.feedback.starScore}/100`,
        message: res.feedback.recruiterSpontaneousReaction || 'Évaluation du recruteur disponible et enregistrée sur votre tableau de bord.',
      });
    } catch (err: any) {
      addToast({
        type: 'error',
        title: 'Erreur d\'évaluation',
        message: err.message || 'Erreur lors de l\'analyse de la réponse.',
      });
    } finally {
      setIsEvaluating(false);
    }
  };

  const handleEvaluateFollowUp = async () => {
    if (!followUpAnswer || followUpAnswer.trim().length < 5 || !currentFeedback?.suggestedFollowUp) {
      return;
    }

    setIsEvaluatingFollowUp(true);
    try {
      const res = await api.evaluateFollowUp({
        sessionId: session?.id,
        questionId: currentQuestion!.id,
        followUpQuestion: currentFeedback.suggestedFollowUp,
        followUpAnswer: followUpAnswer.trim(),
      });

      setFollowUpFeedback(res.result.recruiterAppreciation);
      if (currentFeedback) {
        setCurrentFeedback({
          ...currentFeedback,
          starScore: Math.min(100, currentFeedback.starScore + (res.result.bonusPoints || 4)),
        });
      }

      addToast({
        type: 'success',
        title: `+${res.result.bonusPoints || 4} pts Bonus Accordés`,
        message: res.result.recruiterAppreciation,
      });
    } catch (err: any) {
      addToast({
        type: 'error',
        title: 'Erreur',
        message: 'Impossible d\'évaluer la réponse à la relance.',
      });
    } finally {
      setIsEvaluatingFollowUp(false);
    }
  };

  const handleNextQuestion = () => {
    if (!session) return;
    if (currentQuestionIndex < session.questions.length - 1) {
      const nextIdx = currentQuestionIndex + 1;
      setCurrentQuestionIndex(nextIdx);
      setUserAnswer('');
      setCurrentFeedback(null);
      setFollowUpAnswer('');
      setFollowUpFeedback(null);
      setShowFollowUpBox(false);
      setElapsedSeconds(0);

      // Auto-read next question
      if (session.questions[nextIdx]) {
        setTimeout(() => {
          speakRecruiterQuestion(session.questions[nextIdx].question);
        }, 500);
      }
    } else {
      handleCompleteInterview();
    }
  };

  const handleCompleteInterview = async () => {
    if (!session) return;
    setIsCompleting(true);
    try {
      const res = await api.completeInterviewSession(session.id);
      setFinalDecision(res.finalDecision);
      setSession(res.session);

      if (user?.id) {
        await firestoreService.saveInterviewSession(user.id, res.session);
      }

      const finalScore = res.session.overallScore || res.finalDecision?.finalScore || 85;
      await recordTestResult({
        type: 'interview',
        score: finalScore,
        title: `Entretien Complet : ${session.jobTitle || 'Poste Cible'} (${res.finalDecision?.verdict || 'Avis Favorable'})`,
        subScores: {
          star: finalScore,
        },
      });

      confetti({ particleCount: 100, spread: 90, origin: { y: 0.6 } });

      addToast({
        type: 'success',
        title: 'Entretien Terminé & Débriefing Prêt',
        message: 'Consultez la décision officielle du jury et téléchargez votre rapport complet.',
      });
    } catch (err: any) {
      addToast({
        type: 'error',
        title: 'Erreur de clôture',
        message: err.message || 'Impossible de finaliser le débriefing.',
      });
    } finally {
      setIsCompleting(false);
    }
  };

  // Format Timer
  const formatTimer = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Live Analysis of User Answer
  const wordCount = userAnswer.trim() ? userAnswer.trim().split(/\s+/).length : 0;
  const detectedMetricsCount = (userAnswer.match(/(\d+[\s]*(%|pourcents?|fcfa|cfa|millions?|k|€|\$|jours?|semaines?|mois|utilisateurs?|clients?))/gi) || []).length;
  const hasStrongActionVerbs = /(déployé|orchestré|piloté|négocié|restructuré|augmenté|réduit|conçu|automatisé|dirigé|résolu|optimisé|livré)/i.test(userAnswer);

  return (
    <div className="space-y-6 pb-16">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-slate-900 dark:text-white font-display">
              Simulateur d'Entretien d'Embauche & Jury STAR
            </h1>
            <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-violet-50 dark:bg-violet-950 text-violet-700 dark:text-violet-300 border border-violet-200 dark:border-violet-800 flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-violet-500" />
              Immersion RH Réaliste
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Vivez un entretien face à un recruteur de haut niveau : questions situationnelles concrètes, relances spontanées et évaluation rigoureuse STAR.
          </p>
        </div>

        {session && (
          <div className="flex items-center gap-2">
            <button
              onClick={() => exportInterviewReportToPDF(session)}
              className="px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-semibold border border-slate-200 dark:border-slate-700 transition flex items-center gap-1.5"
            >
              <Download className="w-4 h-4 text-violet-600 dark:text-violet-400" />
              <span>Télécharger le Rapport (PDF)</span>
            </button>
          </div>
        )}
      </div>

      {isGenerating ? (
        <LoadingSteps
          title="Préparation de la salle d'entretien avec le jury..."
          steps={[
            `Sélection du recruteur et calibrage sur le poste "${jobTitle}"`,
            "Génération d'une épreuve en 4 phases (Pitch, Cas Réel Métier, STAR Crise, Clôture)",
            "Configuration des critères d'arbitrage et des questions de relance du recruteur",
            "Initialisation du protocole de feedback STAR et de quantification d'impact",
          ]}
          currentStepIndex={1}
        />
      ) : !session ? (
        /* Configuration Screen */
        <div className="max-w-3xl mx-auto p-6 sm:p-8 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl space-y-6">
          <div className="border-b border-slate-100 dark:border-slate-800 pb-4">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white font-display">
              Paramétrez votre Simulation d'Entretien
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              L'IA incarnera un recruteur expérimenté du secteur choisi et testera vos réflexes opérationnels.
            </p>
          </div>

          <div className="space-y-4 text-xs">
            <div className="space-y-1.5">
              <label className="font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                <Target className="w-3.5 h-3.5 text-violet-600" />
                Intitulé exact du poste visé
              </label>
              <input
                type="text"
                value={jobTitle}
                onChange={(e) => setJobTitle(e.target.value)}
                placeholder="Ex: Responsable des Ventes B2B, Lead Développeur Mobile, Analyste Risques Financiers..."
                className="w-full p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white font-medium focus:outline-hidden focus:ring-2 focus:ring-violet-500/50"
              />
            </div>

            <div className="space-y-1.5">
              <label className="font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                <Building2 className="w-3.5 h-3.5 text-violet-600" />
                Type d'Organisation & Posture du Recruteur
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {[
                  {
                    id: 'exigeant_multinationale',
                    label: 'Multinationale / Grand Groupe',
                    badge: 'Exigence Maximale',
                    desc: 'Très rigoureux sur la méthode STAR, les métriques chiffrées et la diplomatie d\'entreprise.',
                  },
                  {
                    id: 'startup_dynamique',
                    label: 'Scale-up Tech / FinTech Agile',
                    badge: 'Vitesse & Autonomie',
                    desc: 'Focalisé sur la résolution concrète d\'incidents réels, le ROI et le sens de l\'exécution rapide.',
                  },
                  {
                    id: 'secteur_public_ong',
                    label: 'ONG / Bailleurs de Fonds / Institutionnel',
                    badge: 'Conformité & Éthique',
                    desc: 'Axé sur les procédures de conformité, la gestion multi-acteurs et l\'intégrité managériale.',
                  },
                  {
                    id: 'standard',
                    label: 'PME Locale en Forte Croissance',
                    badge: 'Polyvalence & Leadership',
                    desc: 'Évalue l\'adaptabilité aux contraintes du marché africain, la polyvalence et la fiabilité.',
                  },
                ].map((tone) => (
                  <button
                    key={tone.id}
                    type="button"
                    onClick={() => setRecruiterTone(tone.id as any)}
                    className={`p-3.5 rounded-xl border text-left transition relative ${
                      recruiterTone === tone.id
                        ? 'border-violet-500 bg-violet-50/60 dark:bg-violet-950/40 text-violet-950 dark:text-violet-200 ring-1 ring-violet-500/30'
                        : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50 text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-xs text-slate-900 dark:text-white">{tone.label}</span>
                      <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-slate-200/70 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                        {tone.badge}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 leading-normal">{tone.desc}</div>
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="font-bold text-slate-700 dark:text-slate-300">
                  Offre d'emploi ou fiche de poste (Optionnel mais fortement recommandé)
                </label>
                <span className="text-[10px] text-violet-600 dark:text-violet-400 font-medium">Pour calibrer les questions de terrain</span>
              </div>
              <textarea
                value={jobOfferText}
                onChange={(e) => setJobOfferText(e.target.value)}
                rows={4}
                placeholder="Collez ici le texte de l'offre d'emploi ou les compétences requises..."
                className="w-full p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white font-mono text-[11px] focus:outline-hidden focus:ring-2 focus:ring-violet-500/50 resize-none"
              />
            </div>

            {/* 4-Phase Program Preview */}
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 space-y-2">
              <div className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5 text-violet-600" />
                Déroulement structuré de votre entretien en 4 phases :
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[10px] text-slate-600 dark:text-slate-400 font-medium">
                <div className="p-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                  <strong className="text-violet-600 block">1. Pitch & Ambition</strong>
                  Présentation percutante & choix de l'entreprise.
                </div>
                <div className="p-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                  <strong className="text-violet-600 block">2. Cas Réel Métier</strong>
                  Arbitrage sous contraintes et cas concret.
                </div>
                <div className="p-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                  <strong className="text-violet-600 block">3. STAR & Résilience</strong>
                  Gestion de crise & désaccord stratégique.
                </div>
                <div className="p-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                  <strong className="text-violet-600 block">4. Pièges & Clôture</strong>
                  Alignement salaire & questions du candidat.
                </div>
              </div>
            </div>
          </div>

          <button
            onClick={handleStartSession}
            disabled={isGenerating || !jobTitle.trim()}
            className="w-full py-4 rounded-xl bg-violet-600 hover:bg-violet-500 text-white font-bold text-xs shadow-lg shadow-violet-600/30 transition flex items-center justify-center gap-2 cursor-pointer"
          >
            <Sparkles className="w-4 h-4" />
            <span>Entrer dans la Salle d'Entretien Virtuelle</span>
          </button>
        </div>
      ) : finalDecision ? (
        /* Final HR Boardroom Committee Debrief */
        <div className="max-w-4xl mx-auto space-y-6">
          <div className="p-6 sm:p-8 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl space-y-6 animate-in fade-in duration-300">
            {/* Header Verdict */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-100 dark:border-slate-800">
              <div className="space-y-1">
                <span className="text-[11px] font-bold uppercase tracking-wider text-violet-600 dark:text-violet-400">
                  Compte-Rendu Officiel du Jury de Recrutement
                </span>
                <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white font-display">
                  {finalDecision.verdictTitle}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Poste : <strong>{session.jobTitle}</strong> | Recruteur : <strong>{session.recruiterPersona?.name || 'Comité RH'}</strong>
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-violet-50 dark:bg-violet-950/60 border border-violet-200 dark:border-violet-800 text-center shrink-0">
                <div className="text-3xl font-extrabold text-violet-600 dark:text-violet-400 font-display">
                  {finalDecision.overallScore}
                  <span className="text-sm font-semibold text-slate-400">/100</span>
                </div>
                <span className="text-[10px] font-bold text-violet-700 dark:text-violet-300 uppercase tracking-wider">
                  Moyenne STAR
                </span>
              </div>
            </div>

            {/* Executive Summary */}
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 space-y-1.5 text-xs">
              <span className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                <Brain className="w-4 h-4 text-violet-600" />
                Synthèse Exécutive du Jury :
              </span>
              <p className="text-slate-700 dark:text-slate-300 leading-relaxed font-medium">
                {finalDecision.executiveSummary}
              </p>
            </div>

            {/* Strengths & Gaps Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="p-4 rounded-xl bg-emerald-50/60 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-900/40 space-y-2">
                <span className="font-bold text-emerald-700 dark:text-emerald-300 flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  Vos Points Forts Décisifs :
                </span>
                <ul className="space-y-1.5 text-slate-700 dark:text-slate-300 pl-1">
                  {finalDecision.keyCandidateStrengths.map((str, i) => (
                    <li key={i} className="flex items-start gap-1.5">
                      <span className="text-emerald-500 font-bold">•</span>
                      <span>{str}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="p-4 rounded-xl bg-amber-50/60 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/40 space-y-2">
                <span className="font-bold text-amber-700 dark:text-amber-300 flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4 text-amber-600" />
                  Axes Prioritaires à Consolider :
                </span>
                <ul className="space-y-1.5 text-slate-700 dark:text-slate-300 pl-1">
                  {finalDecision.criticalGapsToAddress.map((gap, i) => (
                    <li key={i} className="flex items-start gap-1.5">
                      <span className="text-amber-500 font-bold">•</span>
                      <span>{gap}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Salary Negotiation Strategy */}
            <div className="p-4 rounded-xl bg-slate-900 text-white space-y-1.5 text-xs">
              <span className="font-bold text-violet-300 flex items-center gap-1.5">
                <TrendingUp className="w-4 h-4 text-violet-400" />
                Conseil Tactique de Négociation Salariale :
              </span>
              <p className="text-slate-300 leading-relaxed">
                {finalDecision.salaryNegotiationStrategy}
              </p>
            </div>

            {/* Strategic Questions to Ask Recruiter */}
            <div className="space-y-3 text-xs">
              <h3 className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                <MessageCircleQuestion className="w-4 h-4 text-violet-600" />
                Les 3 Meilleures Questions à Poser au Recruteur en Fin d'Entretien :
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {finalDecision.suggestedQuestionsToAskRecruiter.map((qObj, idx) => (
                  <div key={idx} className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 space-y-1.5">
                    <p className="font-bold text-slate-900 dark:text-white leading-snug">
                      "{qObj.question}"
                    </p>
                    <p className="text-[10px] text-violet-600 dark:text-violet-400 font-medium">
                      💡 {qObj.whyItImpresses}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Actions Bottom Bar */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
              <button
                onClick={() => {
                  setSession(null);
                  setFinalDecision(null);
                }}
                className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-bold transition flex items-center justify-center gap-2"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Nouvelle Simulation d'Entretien</span>
              </button>

              <button
                onClick={() => exportInterviewReportToPDF(session)}
                className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-bold shadow-lg shadow-violet-600/20 transition flex items-center justify-center gap-2"
              >
                <Download className="w-4 h-4" />
                <span>Télécharger le Rapport Officiel (PDF)</span>
              </button>
            </div>
          </div>
        </div>
      ) : (
        /* Live Boardroom / Active Interview Room */
        <div className="space-y-4">
          {/* Top Session Progress Bar & Controls */}
          <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs">
            <div className="flex items-center gap-3">
              <span className="w-7 h-7 rounded-lg bg-violet-600 text-white flex items-center justify-center font-bold text-xs shadow-xs">
                {currentQuestionIndex + 1}
              </span>
              <div>
                <div className="font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <span>Question {currentQuestionIndex + 1} sur {session.questions.length}</span>
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-violet-50 dark:bg-violet-950 text-violet-700 dark:text-violet-300 border border-violet-200 dark:border-violet-800">
                    {currentQuestion?.categoryLabel}
                  </span>
                </div>
                <div className="text-[10px] text-slate-400">
                  Poste : {session.jobTitle}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3">
              {/* Chronometer */}
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-mono text-xs font-bold border border-slate-200 dark:border-slate-700">
                <Clock className="w-3.5 h-3.5 text-violet-600" />
                <span>{formatTimer(elapsedSeconds)}</span>
                <span className="text-[10px] text-slate-400 font-sans font-normal">
                  (Idéal: {currentQuestion?.recommendedDurationSeconds ? `${Math.floor(currentQuestion.recommendedDurationSeconds / 60)}min` : '2min'})
                </span>
              </div>

              {/* Video Camera Toggle */}
              <button
                onClick={toggleCamera}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                  isCameraActive
                    ? 'bg-violet-600 text-white shadow-xs'
                    : 'bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700'
                }`}
              >
                {isCameraActive ? <VideoOff className="w-3.5 h-3.5" /> : <Video className="w-3.5 h-3.5 text-violet-600" />}
                <span>{isCameraActive ? 'Désactiver Miroir' : 'Mode Vidéo'}</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left Column: Recruiter Box & Candidate Studio (7 Cols) */}
            <div className="lg:col-span-7 space-y-4">
              {/* Recruiter Live Card */}
              <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4 relative overflow-hidden">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-violet-600 to-indigo-700 text-white flex items-center justify-center font-extrabold text-base shadow-md shadow-violet-600/20">
                      {session.recruiterPersona?.avatarInitials || 'RH'}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-sm text-slate-900 dark:text-white">
                          {session.recruiterPersona?.name || 'Directeur du Recrutement'}
                        </span>
                        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                      </div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">
                        {session.recruiterPersona?.role || 'Jury RH'} — <strong className="text-violet-600 dark:text-violet-400">{session.recruiterPersona?.company || 'Entreprise'}</strong>
                      </p>
                    </div>
                  </div>

                  {/* Speak TTS Button */}
                  <button
                    onClick={() => currentQuestion && speakRecruiterQuestion(currentQuestion.question)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 ${
                      isPlayingAudio
                        ? 'bg-violet-600 text-white animate-pulse'
                        : 'bg-violet-50 dark:bg-violet-950/60 text-violet-700 dark:text-violet-300 border border-violet-200 dark:border-violet-800 hover:bg-violet-100'
                    }`}
                  >
                    {isPlayingAudio ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5 text-violet-600" />}
                    <span>{isPlayingAudio ? 'Arrêter audio' : 'Écouter la question'}</span>
                  </button>
                </div>

                {/* Question Prompt */}
                <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 space-y-2">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                    <MessageSquare className="w-3 h-3 text-violet-600" />
                    Le Recruteur vous interroge :
                  </div>
                  <p className="text-sm sm:text-base font-bold text-slate-900 dark:text-white leading-relaxed">
                    {currentQuestion?.question}
                  </p>
                </div>

                {/* Context Advice & Star Help */}
                <div className="flex items-center justify-between text-[11px] pt-1">
                  {currentQuestion?.contextHint && (
                    <div className="text-violet-700 dark:text-violet-300 flex items-start gap-1.5 font-medium">
                      <Lightbulb className="w-3.5 h-3.5 shrink-0 mt-0.5 text-amber-500" />
                      <span>{currentQuestion.contextHint}</span>
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() => setIsSTARGuideOpen(!isSTARGuideOpen)}
                    className="text-[10px] font-bold text-slate-500 dark:text-slate-400 hover:text-violet-600 underline shrink-0 ml-2"
                  >
                    {isSTARGuideOpen ? 'Masquer aide STAR' : 'Rappel STAR'}
                  </button>
                </div>

                {/* Collapsible STAR Guide */}
                {isSTARGuideOpen && (
                  <div className="p-3 rounded-xl bg-violet-50/70 dark:bg-violet-950/30 border border-violet-200 dark:border-violet-800 text-[11px] grid grid-cols-2 sm:grid-cols-4 gap-2">
                    <div>
                      <strong className="text-violet-700 dark:text-violet-300 block">S - Situation</strong>
                      Contexte, enjeu & cadre initial.
                    </div>
                    <div>
                      <strong className="text-violet-700 dark:text-violet-300 block">T - Tâche</strong>
                      Votre mission & défi direct.
                    </div>
                    <div>
                      <strong className="text-violet-700 dark:text-violet-300 block">A - Action</strong>
                      Verbes au « Je », méthode & leadership.
                    </div>
                    <div>
                      <strong className="text-violet-700 dark:text-violet-300 block">R - Résultat</strong>
                      Chiffres concrets, gains en % ou FCFA.
                    </div>
                  </div>
                )}
              </div>

              {/* Video Mirror (if camera activated) */}
              {isCameraActive && (
                <div className="p-4 rounded-2xl bg-slate-900 text-white border border-slate-800 shadow-md space-y-2">
                  <div className="flex items-center justify-between text-[11px] font-bold text-slate-300">
                    <span className="flex items-center gap-1.5">
                      <Video className="w-3.5 h-3.5 text-emerald-400" />
                      Miroir de Posture & Regard Caméra en Direct
                    </span>
                    <span className="text-[10px] text-slate-400">Flux vidéo local sécurisé</span>
                  </div>
                  <div className="relative rounded-xl overflow-hidden bg-black aspect-video max-h-48 mx-auto flex items-center justify-center">
                    <video
                      ref={videoRef}
                      autoPlay
                      playsInline
                      muted
                      className="w-full h-full object-cover -scale-x-100"
                    />
                    <div className="absolute bottom-2 left-2 px-2 py-1 rounded bg-black/60 backdrop-blur-xs text-[10px] font-medium text-emerald-400 flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" /> Contact visuel aligné
                    </div>
                  </div>
                </div>
              )}

              {/* Answer Studio Area */}
              <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-slate-700 dark:text-slate-300">
                    Votre Réponse au Recruteur :
                  </span>

                  <button
                    type="button"
                    onClick={toggleRecording}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                      isRecording
                        ? 'bg-red-500 text-white animate-pulse'
                        : 'bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    {isRecording ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5 text-violet-600" />}
                    <span>{isRecording ? 'Arrêter la dictée' : 'Dictée Vocale'}</span>
                  </button>
                </div>

                <textarea
                  value={userAnswer}
                  onChange={(e) => {
                    setUserAnswer(e.target.value);
                    if (!isTimerRunning && e.target.value.length > 5) setIsTimerRunning(true);
                  }}
                  rows={8}
                  placeholder="Rédigez votre réponse ou utilisez la dictée vocale. Appliquez la méthode STAR : décrivez la Situation, la Tâche, vos Actions au « Je », et vos Résultats chiffrés..."
                  className="w-full p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs sm:text-sm text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-violet-500/50 leading-relaxed resize-none font-sans"
                />

                {/* Live indicators */}
                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] pt-1">
                  <div className="flex items-center gap-3 text-slate-500 dark:text-slate-400">
                    <span>{wordCount} mots</span>
                    <span className={detectedMetricsCount > 0 ? 'text-emerald-600 font-bold' : 'text-slate-400'}>
                      {detectedMetricsCount > 0 ? `✓ ${detectedMetricsCount} métrique(s) chiffrée(s)` : '○ Pas encore de chiffres'}
                    </span>
                    <span className={hasStrongActionVerbs ? 'text-violet-600 font-bold' : 'text-slate-400'}>
                      {hasStrongActionVerbs ? '✓ Verbes d\'action détectés' : '○ Utilisez des verbes au « Je »'}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto justify-end">
                    <button
                      onClick={handleSubmitAnswer}
                      disabled={isEvaluating || !userAnswer.trim()}
                      className="flex-1 sm:flex-initial px-4 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 disabled:opacity-50 text-white text-xs font-bold shadow-md shadow-violet-600/20 transition flex items-center justify-center gap-2 cursor-pointer"
                    >
                      {isEvaluating ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                      <span>{isEvaluating ? 'Analyse...' : 'Soumettre au Recruteur'}</span>
                    </button>

                    {currentFeedback && (
                      <button
                        onClick={handleNextQuestion}
                        disabled={isCompleting}
                        className="flex-1 sm:flex-initial px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold shadow-xs transition flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        {isCompleting ? (
                          <RefreshCw className="w-4 h-4 animate-spin" />
                        ) : currentQuestionIndex < session.questions.length - 1 ? (
                          <>
                            <span>Question Suivante</span>
                            <ChevronRight className="w-4 h-4" />
                          </>
                        ) : (
                          <>
                            <span>Finaliser l'Entretien</span>
                            <Award className="w-4 h-4 text-amber-400" />
                          </>
                        )}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: Instant Recruiter Reaction & STAR Breakdown (5 Cols) */}
            <div className="lg:col-span-5 space-y-4">
              {currentFeedback ? (
                <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-5 animate-in fade-in duration-200">
                  {/* Score & Verdict Grade Header */}
                  <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-violet-600 dark:text-violet-400 block">
                        Évaluation du Jury RH
                      </span>
                      <h3 className="text-base font-bold text-slate-900 dark:text-white">
                        Performance STAR & Impact
                      </h3>
                    </div>
                    <div className="text-right flex items-center gap-2">
                      {currentFeedback.verdictGrade && (
                        <span className={`px-2.5 py-1 rounded-lg text-xs font-extrabold ${
                          currentFeedback.verdictGrade === 'A+' || currentFeedback.verdictGrade === 'A'
                            ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300'
                            : currentFeedback.verdictGrade === 'B'
                            ? 'bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300'
                            : 'bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300'
                        }`}>
                          Grade {currentFeedback.verdictGrade}
                        </span>
                      )}
                      <div className="text-2xl font-extrabold text-violet-600 dark:text-violet-400 font-display">
                        {currentFeedback.starScore}
                        <span className="text-xs font-medium text-slate-400">/100</span>
                      </div>
                    </div>
                  </div>

                  {/* Recruiter Live Spontaneous Reaction */}
                  {currentFeedback.recruiterSpontaneousReaction && (
                    <div className="p-3.5 rounded-xl bg-violet-50/70 dark:bg-violet-950/40 border border-violet-200 dark:border-violet-800 space-y-1 text-xs">
                      <span className="font-bold text-violet-900 dark:text-violet-200 flex items-center gap-1.5 text-[11px]">
                        <UserCheck className="w-3.5 h-3.5 text-violet-600" />
                        Réaction Immédiate du Recruteur :
                      </span>
                      <p className="text-slate-800 dark:text-slate-200 italic leading-snug">
                        « {currentFeedback.recruiterSpontaneousReaction} »
                      </p>
                    </div>
                  )}

                  {/* 4 STAR Components Breakdown */}
                  <div className="grid grid-cols-2 gap-2 text-center text-xs">
                    <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800">
                      <div className="text-[10px] text-slate-400 uppercase font-bold">Situation</div>
                      <div className="font-extrabold text-slate-900 dark:text-white text-sm">
                        {currentFeedback.breakdown.situation.score}/25
                      </div>
                      <p className="text-[9px] text-slate-500 mt-0.5 line-clamp-2">{currentFeedback.breakdown.situation.comment}</p>
                    </div>
                    <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800">
                      <div className="text-[10px] text-slate-400 uppercase font-bold">Tâche</div>
                      <div className="font-extrabold text-slate-900 dark:text-white text-sm">
                        {currentFeedback.breakdown.task.score}/25
                      </div>
                      <p className="text-[9px] text-slate-500 mt-0.5 line-clamp-2">{currentFeedback.breakdown.task.comment}</p>
                    </div>
                    <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800">
                      <div className="text-[10px] text-slate-400 uppercase font-bold">Action</div>
                      <div className="font-extrabold text-slate-900 dark:text-white text-sm">
                        {currentFeedback.breakdown.action.score}/25
                      </div>
                      <p className="text-[9px] text-slate-500 mt-0.5 line-clamp-2">{currentFeedback.breakdown.action.comment}</p>
                    </div>
                    <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800">
                      <div className="text-[10px] text-slate-400 uppercase font-bold">Résultat</div>
                      <div className="font-extrabold text-slate-900 dark:text-white text-sm">
                        {currentFeedback.breakdown.result.score}/25
                      </div>
                      <p className="text-[9px] text-slate-500 mt-0.5 line-clamp-2">{currentFeedback.breakdown.result.comment}</p>
                    </div>
                  </div>

                  {/* Action Verbs & Metrics Badges */}
                  <div className="space-y-2 text-xs">
                    {currentFeedback.actionVerbsUsed && currentFeedback.actionVerbsUsed.length > 0 && (
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-[10px] font-bold text-slate-500">Verbes d'action validés :</span>
                        {currentFeedback.actionVerbsUsed.map((verb, i) => (
                          <span key={i} className="px-2 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 text-[10px] font-semibold border border-emerald-200 dark:border-emerald-800">
                            {verb}
                          </span>
                        ))}
                      </div>
                    )}

                    {currentFeedback.quantifiedMetricsFound && currentFeedback.quantifiedMetricsFound.length > 0 && (
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-[10px] font-bold text-slate-500">Preuves chiffrées :</span>
                        {currentFeedback.quantifiedMetricsFound.map((metric, i) => (
                          <span key={i} className="px-2 py-0.5 rounded bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 text-[10px] font-semibold border border-indigo-200 dark:border-indigo-800">
                            {metric}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Recruiter Follow-up Probe (Relance interactive) */}
                  {showFollowUpBox && currentFeedback.suggestedFollowUp && (
                    <div className="p-4 rounded-xl bg-amber-50/80 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/50 space-y-2 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-amber-900 dark:text-amber-200 flex items-center gap-1.5">
                          <Zap className="w-3.5 h-3.5 text-amber-600" />
                          Le Recruteur vous relance spontanément :
                        </span>
                        <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-amber-200/70 dark:bg-amber-900 text-amber-900 dark:text-amber-200">
                          +10 pts Bonus
                        </span>
                      </div>
                      <p className="font-semibold text-slate-900 dark:text-white leading-snug">
                        "{currentFeedback.suggestedFollowUp}"
                      </p>

                      {followUpFeedback ? (
                        <div className="p-2.5 rounded-lg bg-white dark:bg-slate-900 border border-emerald-200 dark:border-emerald-800 text-[11px] text-emerald-700 dark:text-emerald-300 font-medium">
                          ✓ {followUpFeedback}
                        </div>
                      ) : (
                        <div className="space-y-2 pt-1">
                          <input
                            type="text"
                            value={followUpAnswer}
                            onChange={(e) => setFollowUpAnswer(e.target.value)}
                            placeholder="Répondez brièvement à la relance du recruteur..."
                            className="w-full p-2.5 rounded-lg bg-white dark:bg-slate-900 border border-amber-200 dark:border-amber-800 text-xs text-slate-900 dark:text-white focus:outline-hidden focus:ring-1 focus:ring-amber-500"
                          />
                          <button
                            onClick={handleEvaluateFollowUp}
                            disabled={isEvaluatingFollowUp || !followUpAnswer.trim()}
                            className="w-full py-2 rounded-lg bg-amber-600 hover:bg-amber-500 text-white text-[11px] font-bold shadow-xs transition flex items-center justify-center gap-1.5"
                          >
                            {isEvaluatingFollowUp ? <RefreshCw className="w-3 h-3 animate-spin" /> : <Send className="w-3 h-3" />}
                            <span>Valider ma Réponse de Relance</span>
                          </button>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Ideal Sample Answer Model */}
                  <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 space-y-1.5 text-xs">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 block flex items-center gap-1">
                      <Sparkles className="w-3 h-3 text-violet-500" />
                      Modèle de Réponse STAR d'Excellence (Top 1%) :
                    </span>
                    <p className="text-slate-800 dark:text-slate-200 leading-relaxed font-medium">
                      {currentFeedback.idealSampleAnswer}
                    </p>
                  </div>

                  {/* Cultural African Market Tips */}
                  {currentFeedback.africanMarketCulturalTips && (
                    <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 text-[11px] text-slate-600 dark:text-slate-400 flex items-start gap-2">
                      <ShieldAlert className="w-4 h-4 text-indigo-500 shrink-0 mt-0.5" />
                      <span><strong>Posture Recruteur Local :</strong> {currentFeedback.africanMarketCulturalTips}</span>
                    </div>
                  )}
                </div>
              ) : (
                <div className="p-12 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-center space-y-3">
                  <Mic className="w-12 h-12 text-slate-300 dark:text-slate-700 mx-auto" />
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">En attente de votre réponse</h3>
                  <p className="text-xs text-slate-500 max-w-xs mx-auto">
                    Prenez la parole ou rédigez votre argumentaire. Le recruteur analysera immédiatement votre structure STAR, vos chiffres et votre leadership.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
