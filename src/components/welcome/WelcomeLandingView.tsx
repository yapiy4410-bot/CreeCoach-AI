import React, { useState } from 'react';
import {
  Sparkles,
  ArrowRight,
  ShieldCheck,
  FileText,
  Mic,
  FileSignature,
  Target,
  Share2,
  HardDrive,
  CheckCircle2,
  TrendingUp,
  Award,
  Zap,
  Globe2,
  Briefcase,
  ChevronDown,
  Layers,
  Search,
  Lock,
  WifiOff,
  UserCheck,
  Building,
  GraduationCap,
  Play,
  RotateCcw,
  Sliders,
  Compass,
  Cpu,
  ChevronRight,
  HelpCircle,
  Clock,
  ThumbsUp,
  BarChart3,
  Lightbulb,
  Check,
  Star,
  Activity,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';

interface WelcomeLandingViewProps {
  onStartRegistration?: () => void;
  onStartLogin?: () => void;
}

export const WelcomeLandingView: React.FC<WelcomeLandingViewProps> = ({
  onStartRegistration,
  onStartLogin,
}) => {
  const { setCurrentView } = useApp();
  const { isAuthenticated } = useAuth();

  // Tabbed Showcase state
  const [activeFeatureTab, setActiveFeatureTab] = useState<
    'cv' | 'interview' | 'cover-letter' | 'match' | 'social'
  >('cv');

  // Interactive Live Simulator state
  const [simSector, setSimSector] = useState<'tech' | 'banque' | 'agro' | 'btp' | 'ong'>('tech');
  const [simCountry, setSimCountry] = useState<'ci' | 'sn' | 'cm' | 'cd'>('ci');

  // Accordion FAQ states
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  const handleActionClick = (targetView?: 'cv' | 'interview' | 'cover-letter' | 'match' | 'social') => {
    if (isAuthenticated) {
      if (targetView) {
        setCurrentView(targetView);
      } else {
        setCurrentView('dashboard');
      }
    } else {
      if (onStartRegistration) {
        onStartRegistration();
      }
    }
  };

  const featureTabs = [
    {
      id: 'cv' as const,
      label: 'Audit & Scoring CV ATS',
      icon: FileText,
      tag: 'Scoring ATS Panafricain',
      badgeColor: 'text-indigo-600 bg-indigo-50 border-indigo-200',
      headline: 'Transformez votre CV en un passeport d’embauche infaillible',
      description:
        'Notre moteur analyse la structure, la densité de mots-clés, les verbes d’action quantifiés et la compatibilité avec les logiciels ATS des multinationales et cabinets RH en Afrique.',
      previewData: {
        score: 88,
        status: 'Excellent profil - Éligible shortlist',
        strengths: ['Verbes d’action mesurés', 'Structure ATS fluide', 'Compétences cloud validées'],
        improvements: ['Quantifier l’impact financier', 'Ajouter la mention des normes UEMOA'],
        atsCompat: '94%',
      },
    },
    {
      id: 'interview' as const,
      label: 'Simulateur d’Entretien STAR',
      icon: Mic,
      tag: 'Simulation Vocale & RH',
      badgeColor: 'text-violet-600 bg-violet-50 border-violet-200',
      headline: 'Affrontez des recruteurs IA réalistes avec feedback immédiat',
      description:
        'Entraînez-vous à l’oral ou à l’écrit face à des profils types (DRH exigeant, Directeur technique, Recruteur d’agence). L’IA décortique votre réponse selon la méthode STAR (Situation, Tâche, Action, Résultat).',
      previewData: {
        question: '« Décrivez une situation où vous avez dû gérer un retard critique sur un déploiement client à Abidjan. »',
        starBreakdown: { S: '92%', T: '88%', A: '95%', R: '85%' },
        feedback: 'Excellente posture de leadership. Recommandation : chiffrer l’économie d’heures générée pour l’équipe.',
      },
    },
    {
      id: 'cover-letter' as const,
      label: 'Lettre de Motivation & Signature',
      icon: FileSignature,
      tag: 'Format A4 Réaliste',
      badgeColor: 'text-emerald-600 bg-emerald-50 border-emerald-200',
      headline: 'Rédigez des lettres percutantes adaptées à chaque entreprise',
      description:
        'Générez une lettre ultra-personnalisée sur feuille de papier virtuelle A4 avec respect strict des formules de politesse africaines et internationales, signature manuscrite intégrée et export PDF.',
      previewData: {
        company: 'Société Générale Côte d’Ivoire',
        role: 'Responsable de la Sécurité des SI',
        status: 'Feuille A4 Haute Résolution prête à l’envoi',
        hasSignature: true,
      },
    },
    {
      id: 'match' as const,
      label: 'Matching Offre vs CV',
      icon: Target,
      tag: 'Analyse Sémantique',
      badgeColor: 'text-sky-600 bg-sky-50 border-sky-200',
      headline: 'Mesurez instantanément vos chances avant de postuler',
      description:
        'Collez la description d’un poste pour obtenir un score de concordance précis, la liste des mots-clés manquants et une grille d’arguments de négociation salariale en FCFA ou devises.',
      previewData: {
        matchScore: '84%',
        keyMatches: ['Gestion de budget', 'Leadership', 'Architecture Microservices'],
        missingKeywords: ['Certification ITIL', 'Normes BCEAO'],
      },
    },
    {
      id: 'social' as const,
      label: 'Visibilité Réseaux Pro',
      icon: Share2,
      tag: 'LinkedIn & TikTok Pro',
      badgeColor: 'text-amber-600 bg-amber-50 border-amber-200',
      headline: 'Attirez directement les recruteurs sur LinkedIn et au-delà',
      description:
        'Optimisez votre titre, votre bio et vos publications professionnelles pour vous positionner comme une référence incontournable de votre secteur en Afrique francophone.',
      previewData: {
        hook: '« Comment j’ai réduit de 40% les pannes réseau d’un opérateur télécom à Dakar en 6 mois. »',
        engagementScore: '92/100',
        reach: '+450% de vues de profil estimées',
      },
    },
  ];

  const currentTab = featureTabs.find((t) => t.id === activeFeatureTab) || featureTabs[0];

  const simulatorPresets = {
    tech: {
      ci: {
        title: 'Lead Ingénieur Cloud & DevOps (Abidjan)',
        atsKeywords: ['AWS / GCP', 'Kubernetes', 'CI/CD Terraform', 'Sécurité FinTech'],
        typicalQuestion: 'Comment adaptez-vous votre architecture haute disponibilité aux contraintes de connectivité locales ?',
        salaryRange: '1 800 000 - 2 800 000 FCFA / mois',
        expectedImpact: '+320% de visibilité auprès des filiales bancaires et télécoms',
      },
      sn: {
        title: 'Architecte Logiciel Senior (Dakar)',
        atsKeywords: ['Microservices', 'PostgreSQL', 'Docker', 'Méthode Agile'],
        typicalQuestion: 'Quelle stratégie mettez-vous en place pour migrer une infrastructure legacy vers le Cloud sans interruption ?',
        salaryRange: '1 600 000 - 2 500 000 FCFA / mois',
        expectedImpact: '+290% de réponses positives sur LinkedIn',
      },
      cm: {
        title: 'Consultant Solutions Digitales (Douala)',
        atsKeywords: ['Transformation Digitale', 'ERP', 'Bases de données', 'API REST'],
        typicalQuestion: 'Comment gérez-vous la résistance au changement lors du déploiement d’un nouvel outil chez un grand compte ?',
        salaryRange: '1 400 000 - 2 300 000 FCFA / mois',
        expectedImpact: '+310% de shortlists en cabinet de recrutement',
      },
      cd: {
        title: 'Chef de Projet IT & Infrastructure (Kinshasa)',
        atsKeywords: ['PMP', 'Réseaux & Télécoms', 'Gouvernance SI', 'Budget IT'],
        typicalQuestion: 'Comment sécurisez-vous les liaisons inter-sites à travers la RDC ?',
        salaryRange: '3 000 - 4 500 USD / mois',
        expectedImpact: '+280% de contacts directs RH',
      },
    },
    banque: {
      ci: {
        title: 'Analyste Crédit & Risques Bancaires (Abidjan)',
        atsKeywords: ['Bâle II / III', 'Réglementation BCEAO', 'Analyse Financière', 'Scoring'],
        typicalQuestion: 'Quels critères prioritaires appliquez-vous pour l’octroi de crédits aux PME en zone UEMOA ?',
        salaryRange: '1 300 000 - 2 100 000 FCFA / mois',
        expectedImpact: '+270% de matching avec les banques de la place',
      },
      sn: {
        title: 'Contrôleur de Gestion & Conformité (Dakar)',
        atsKeywords: ['Audit Interne', 'SYSCOHADA Révisé', 'Tableaux de Bord', 'Gestion de Trésorerie'],
        typicalQuestion: 'Comment assurez-vous la conformité des flux avec les directives de la CENTIF ?',
        salaryRange: '1 200 000 - 1 900 000 FCFA / mois',
        expectedImpact: '+260% d’opportunités en cabinet d’audit',
      },
      cm: {
        title: 'Gestionnaire de Portefeuille Entreprises (Douala)',
        atsKeywords: ['Normes COBAC', 'Financement du Commerce', 'Relation Client', 'Due Diligence'],
        typicalQuestion: 'Quelle est votre démarche pour structurer un crédit de campagne cacao/café ?',
        salaryRange: '1 400 000 - 2 200 000 FCFA / mois',
        expectedImpact: '+300% de pertinence CV',
      },
      cd: {
        title: 'Responsable Audit & Conformité (Kinshasa)',
        atsKeywords: ['BCC Réglementation', 'Lutte Anti-Blanchiment', 'Contrôle Interne', 'Fiscalité RDC'],
        typicalQuestion: 'Comment structurez-vous une mission d’audit d’agence en province ?',
        salaryRange: '2 500 - 4 000 USD / mois',
        expectedImpact: '+290% de validation RH',
      },
    },
    agro: {
      ci: {
        title: 'Directeur d’Usine Agro-Industrielle (San-Pédro / Abidjan)',
        atsKeywords: ['HACCP / ISO 22000', 'Supply Chain Cacao/Anacarde', 'Lean Manufacturing', 'Management'],
        typicalQuestion: 'Comment maintenez-vous les cadences de production en période de pic de collecte ?',
        salaryRange: '2 200 000 - 3 500 000 FCFA / mois',
        expectedImpact: '+350% de conversion sur les postes de direction',
      },
      sn: {
        title: 'Responsable Qualité & Transformation (Saint-Louis / Dakar)',
        atsKeywords: ['Normes ISO', 'Traçabilité Alimentaire', 'Conditionnement', 'Agronomie'],
        typicalQuestion: 'Comment optimisez-vous le rendement matière tout en respectant les normes d’exportation ?',
        salaryRange: '1 100 000 - 1 800 000 FCFA / mois',
        expectedImpact: '+280% d’appels recruteurs',
      },
      cm: {
        title: 'Responsable Plantation & Logistique (Littoral / Ouest)',
        atsKeywords: ['Gestion Agricole', 'Transport Frigorifique', 'Export Banane/Palmier', 'Budget'],
        typicalQuestion: 'Quelle méthode déployez-vous pour réduire les pertes post-récolte ?',
        salaryRange: '1 300 000 - 2 000 000 FCFA / mois',
        expectedImpact: '+270% de réponses positives',
      },
      cd: {
        title: 'Coordinateur Projets Agro-Pastoraux (Kongo Central)',
        atsKeywords: ['Développement Rural', 'Chaîne de Valeur', 'Financement Bailleurs', 'Gestion d’Équipe'],
        typicalQuestion: 'Comment fédérez-vous les coopératives locales autour d’un calendrier de livraison ?',
        salaryRange: '2 200 - 3 800 USD / mois',
        expectedImpact: '+260% de sélection en ONG/Agri-business',
      },
    },
    btp: {
      ci: {
        title: 'Conducteur Principal de Travaux BTP (Abidjan)',
        atsKeywords: ['MS Project / AutoCAD', 'Génie Civil', 'Normes Sécurité QHSE', 'Gestion des Sous-Traitants'],
        typicalQuestion: 'Comment gérez-vous les intempéries de la saison des pluies sur le planning critique d’un chantier ?',
        salaryRange: '1 700 000 - 2 800 000 FCFA / mois',
        expectedImpact: '+310% de propositions sur les grands chantiers d’infrastructures',
      },
      sn: {
        title: 'Ingénieur Ouvrages d’Art & Voirie (Dakar)',
        atsKeywords: ['Dimensionnement Béton', 'Topographie', 'Marchés Publics', 'Coordination Chantier'],
        typicalQuestion: 'Comment optimisez-vous les coûts de remblai sur les sols sablonneux de la presqu’île ?',
        salaryRange: '1 500 000 - 2 400 000 FCFA / mois',
        expectedImpact: '+290% de validation technique',
      },
      cm: {
        title: 'Chef de Projet Bâtiment & Travaux Publics (Yaoundé)',
        atsKeywords: ['Chiffrage & Devis', 'Supervision Gros Œuvre', 'Contrôle Qualité', 'BTP Cameroun'],
        typicalQuestion: 'Comment assurez-vous la traçabilité des matériaux approvisionnés ?',
        salaryRange: '1 400 000 - 2 300 000 FCFA / mois',
        expectedImpact: '+280% de contact cabinets BTP',
      },
      cd: {
        title: 'Directeur Technique Infrastructures (Kinshasa)',
        atsKeywords: ['Grands Projets', 'Bailleur International', 'Génie Civil', 'Management'],
        typicalQuestion: 'Comment planifiez-vous la logistique lourde sur des axes routiers complexes ?',
        salaryRange: '3 500 - 5 500 USD / mois',
        expectedImpact: '+340% de conversion sur les postes seniors',
      },
    },
    ong: {
      ci: {
        title: 'Coordinateur de Programme Humanitaire / Développement',
        atsKeywords: ['Cadre Logique', 'Bailleurs USAID / UE / BAD', 'Monitoring & Évaluation', 'Gestion Budgétaire'],
        typicalQuestion: 'Comment garantissez-vous la redevabilité financière et l’impact mesurable auprès des donateurs ?',
        salaryRange: '1 800 000 - 3 000 000 FCFA / mois',
        expectedImpact: '+330% d’adéquation aux critères des agences internationales',
      },
      sn: {
        title: 'Responsable Suivi-Évaluation M&E (Dakar)',
        atsKeywords: ['KoboToolbox', 'Analyse Statistique R/SPSS', 'Rapports Bailleurs', 'Collecte de Données'],
        typicalQuestion: 'Quelle méthodologie utilisez-vous pour évaluer l’impact à long terme d’un projet d’autonomisation ?',
        salaryRange: '1 400 000 - 2 200 000 FCFA / mois',
        expectedImpact: '+300% de réponses d’ONG internationales',
      },
      cm: {
        title: 'Chef de Mission / Responsable Plaidoyer (Yaoundé)',
        atsKeywords: ['Partenariats Stratégiques', 'Communication d’Influence', 'Gestion de Crise', 'Droits Humains'],
        typicalQuestion: 'Comment négociez-vous l’accès humanitaire dans des zones à contexte sensible ?',
        salaryRange: '1 600 000 - 2 600 000 FCFA / mois',
        expectedImpact: '+290% de shortlists internationales',
      },
      cd: {
        title: 'Field Coordinator / Chef de Base (Goma / Kinshasa)',
        atsKeywords: ['Gestion de Sécurité', 'Coordination Cluster', 'Logistique Terrain', 'Management Multiculturel'],
        typicalQuestion: 'Comment gérez-vous un protocole d’évacuation tout en maintenant les activités vitales ?',
        salaryRange: '3 500 - 5 000 USD / mois',
        expectedImpact: '+360% d’opportunités sur le terrain',
      },
    },
  };

  const currentSimData =
    simulatorPresets[simSector]?.[simCountry] || simulatorPresets.tech.ci;

  const faqs = [
    {
      question: 'En quoi CareerCoach IA est-il différent des outils de CV classiques ?',
      answer:
        'Contrairement aux modèles génériques occidentaux, CareerCoach IA intègre nativement les standards de recrutement de plus de 15 pays d’Afrique francophone (Côte d’Ivoire, Sénégal, Cameroun, RDC, Maroc, etc.). Il maîtrise le SYSCOHADA, les nomenclatures OHADA, les normes bancaires BCEAO/BEAC, les exigences des multinationales implantées localement et les barèmes de salaires réels en FCFA et devises.',
    },
    {
      question: 'Comment fonctionne le simulateur d’entretien vocal ?',
      answer:
        'Le simulateur génère des questions contextuelles basées sur votre CV et le poste visé. Vous pouvez répondre directement au micro ou par écrit. L’intelligence artificielle analyse votre débit, votre clarté, votre structure argumentative selon la méthode STAR (Situation, Tâche, Action, Résultat) et vous attribue une note détaillée avec des conseils concrets pour briller le jour J.',
    },
    {
      question: 'L’application fonctionne-t-elle sans connexion Internet ou en bas débit ?',
      answer:
        'Oui, absolument ! CareerCoach IA est une Progressive Web App (PWA) de dernière génération. Vos CV, analyses, lettres et historiques sont persistés localement dans votre navigateur via IndexedDB. Même en cas de coupure de réseau ou sur une connexion 2G/3G instable, vous pouvez consulter, éditer et exporter vos documents en toute fluidité. Une synchronisation automatique s’opère dès le retour du réseau.',
    },
    {
      question: 'Comment mes données personnelles sont-elles protégées ?',
      answer:
        'Vos données sont chiffrées de bout en bout et protégées selon les normes de sécurité les plus strictes. Vous restez l’unique propriétaire de vos informations. De plus, conformément au principe du droit à l’oubli (RGPD), vous disposez d’un bouton de suppression totale en 1 clic dans votre profil qui efface instantanément et irréversiblement votre compte, vos fichiers et tous vos historiques de nos bases de données.',
    },
    {
      question: 'Qu’est-ce que l’ATS Score et pourquoi est-il crucial ?',
      answer:
        'Les ATS (Applicant Tracking Systems) sont les robots logiciels utilisés par plus de 80% des grandes entreprises et cabinets de recrutement pour filtrer automatiquement les candidatures avant le regard humain. Notre scanner teste votre CV contre ces algorithmes pour s’assurer que vos compétences, vos diplômes et vos réalisations soient parfaitement reconnus et classés en tête de liste.',
    },
    {
      question: 'Puis-je exporter mes lettres de motivation avec une signature manuscrite ?',
      answer:
        'Oui ! Notre studio de lettre de motivation intègre une feuille de papier virtuelle haute fidélité (Paper Sheet A4) avec un pavé de signature tactile ou à la souris. Vous pouvez signer électroniquement et télécharger un PDF haute résolution directement prêt à être envoyé par email ou imprimé.',
    },
  ];

  return (
    <div className="w-full space-y-20 pb-20 font-sans selection:bg-indigo-500 selection:text-white">
      {/* ========================================================================= */}
      {/* 1. HERO SECTION : ULTRA-LUMINEUX, RAYONNANT & RICHE EN ANIMATIONS        */}
      {/* ========================================================================= */}
      <section className="relative pt-6 sm:pt-12 pb-8 text-center space-y-8 max-w-5xl mx-auto px-2 sm:px-4">
        {/* Floating Animated Badges (Top Left & Right) */}
        <div className="hidden lg:flex items-center gap-2 absolute top-0 -left-6 px-3.5 py-2 rounded-2xl bg-white/90 backdrop-blur-md border border-indigo-100 shadow-lg shadow-indigo-500/10 text-xs font-bold text-slate-800 animate-float-slow">
          <div className="w-7 h-7 rounded-xl bg-amber-100 text-amber-600 flex items-center justify-center">
            <Zap className="w-4 h-4" />
          </div>
          <div className="text-left">
            <div className="text-[10px] text-slate-400 font-semibold">Moteur IA</div>
            <div className="text-indigo-600 font-extrabold">Gemini 3.7 Flash</div>
          </div>
        </div>

        <div className="hidden lg:flex items-center gap-2 absolute top-8 -right-6 px-3.5 py-2 rounded-2xl bg-white/90 backdrop-blur-md border border-emerald-100 shadow-lg shadow-emerald-500/10 text-xs font-bold text-slate-800 animate-float-reverse">
          <div className="w-7 h-7 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center">
            <CheckCircle2 className="w-4 h-4" />
          </div>
          <div className="text-left">
            <div className="text-[10px] text-slate-400 font-semibold">Compatibilité</div>
            <div className="text-emerald-600 font-extrabold">ATS Panafricain 98%</div>
          </div>
        </div>

        {/* Central Luminous Context Pill */}
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-linear-to-r from-indigo-50 via-violet-50 to-sky-50 border border-indigo-200/90 text-indigo-700 text-xs sm:text-sm font-bold shadow-md shadow-indigo-500/5 hover:scale-105 transition-transform duration-300">
          <Sparkles className="w-4 h-4 text-indigo-600 animate-pulse" />
          <span>Plateforme IA #1 pour l'Accélération de Carrière en Afrique Francophone</span>
          <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-ping" />
        </div>

        {/* Hero Title & Radiance */}
        <div className="space-y-4 relative">
          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-slate-900 font-display leading-[1.15]">
            Multipliez vos opportunités d'embauche avec{' '}
            <span className="bg-linear-to-r from-indigo-600 via-violet-600 to-indigo-700 bg-clip-text text-transparent underline decoration-indigo-200 decoration-wavy decoration-2">
              l'Intelligence RH Avancée
            </span>
          </h1>
          <p className="text-base sm:text-xl text-slate-600 max-w-3xl mx-auto leading-relaxed font-normal">
            De l'audit chirurgical de votre CV aux simulations d'entretiens vocaux STAR :
            maximisez votre employabilité à <strong>Abidjan</strong>, <strong>Dakar</strong>,{' '}
            <strong>Douala</strong>, <strong>Kinshasa</strong>, <strong>Casablanca</strong> et à
            l'international.
          </p>
        </div>

        {/* Primary Call to Actions with Glowing Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5 pt-2">
          <button
            onClick={() => handleActionClick()}
            className="w-full sm:w-auto px-8 py-4 rounded-2xl bg-linear-to-r from-indigo-600 via-indigo-700 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-extrabold text-sm sm:text-base shadow-xl shadow-indigo-600/30 flex items-center justify-center gap-2.5 transition-all hover:scale-105 active:scale-95 cursor-pointer relative overflow-hidden group"
          >
            {/* Shimmer sweep effect */}
            <span className="absolute top-0 -left-full w-full h-full bg-linear-to-r from-transparent via-white/25 to-transparent group-hover:translate-x-full transition-transform duration-700" />
            <Sparkles className="w-4 h-4 animate-spin" />
            <span>{isAuthenticated ? 'Accéder à mon Tableau de Bord' : 'Créer mon Profil Gratuitement'}</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </button>

          {!isAuthenticated && onStartLogin && (
            <button
              onClick={onStartLogin}
              className="w-full sm:w-auto px-6 py-4 rounded-2xl bg-white hover:bg-slate-50 text-slate-800 font-bold text-sm sm:text-base border border-slate-200 shadow-md shadow-slate-200/50 transition-all hover:scale-105 flex items-center justify-center gap-2 cursor-pointer"
            >
              <Lock className="w-4 h-4 text-indigo-600" />
              <span>Se Connecter</span>
            </button>
          )}

          <a
            href="#demonstration"
            className="w-full sm:w-auto px-6 py-4 rounded-2xl bg-indigo-50/90 hover:bg-indigo-100/90 text-indigo-700 font-bold text-sm sm:text-base border border-indigo-200 shadow-xs transition-all hover:scale-105 flex items-center justify-center gap-2"
          >
            <Sliders className="w-4 h-4 text-indigo-600" />
            <span>Tester le Simulateur</span>
          </a>
        </div>

        {/* Live Trust Metrics Bar (Radiant Cards) */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5 pt-6 max-w-4xl mx-auto">
          <div className="p-4 sm:p-5 rounded-2xl bg-linear-to-b from-indigo-50/70 to-white border border-indigo-100 shadow-md shadow-indigo-500/5 text-center space-y-1 hover:-translate-y-1 hover:shadow-lg transition-all duration-300">
            <div className="text-2xl sm:text-3xl font-extrabold text-indigo-600 font-display">
              +350%
            </div>
            <div className="text-xs font-bold text-slate-600">
              Taux de Rappel RH
            </div>
          </div>

          <div className="p-4 sm:p-5 rounded-2xl bg-linear-to-b from-emerald-50/70 to-white border border-emerald-100 shadow-md shadow-emerald-500/5 text-center space-y-1 hover:-translate-y-1 hover:shadow-lg transition-all duration-300">
            <div className="text-2xl sm:text-3xl font-extrabold text-emerald-600 font-display">
              100%
            </div>
            <div className="text-xs font-bold text-slate-600">
              Prêt Hors-Ligne & PWA
            </div>
          </div>

          <div className="p-4 sm:p-5 rounded-2xl bg-linear-to-b from-violet-50/70 to-white border border-violet-100 shadow-md shadow-violet-500/5 text-center space-y-1 hover:-translate-y-1 hover:shadow-lg transition-all duration-300">
            <div className="text-2xl sm:text-3xl font-extrabold text-violet-600 font-display">
              15+
            </div>
            <div className="text-xs font-bold text-slate-600">
              Pays Africains Calibrés
            </div>
          </div>

          <div className="p-4 sm:p-5 rounded-2xl bg-linear-to-b from-sky-50/70 to-white border border-sky-100 shadow-md shadow-sky-500/5 text-center space-y-1 hover:-translate-y-1 hover:shadow-lg transition-all duration-300">
            <div className="text-2xl sm:text-3xl font-extrabold text-sky-600 font-display">
              RGPD
            </div>
            <div className="text-xs font-bold text-slate-600">
              Droit à l'Oubli & Purge 1-Clic
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 2. INTERACTIVE UI SHOWCASE : DÉMONSTRATION EN DIRECT DES 5 STUDIOS         */}
      {/* ========================================================================= */}
      <section className="space-y-6 max-w-5xl mx-auto px-2 sm:px-4">
        <div className="text-center space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-700 text-xs font-bold uppercase tracking-wider">
            <Layers className="w-3.5 h-3.5 text-indigo-600" />
            <span>Visite Guidée des Studios IA</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-display">
            Une suite complète d'outils calibrés pour chaque étape du recrutement
          </h2>
          <p className="text-sm text-slate-600 max-w-2xl mx-auto">
            Cliquez sur les onglets ci-dessous pour tester en temps réel les capacités de chaque studio.
          </p>
        </div>

        {/* Feature Tabs Selector (Vibrant Light Buttons) */}
        <div className="flex items-center justify-start sm:justify-center gap-2 overflow-x-auto pb-2 scrollbar-none">
          {featureTabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeFeatureTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveFeatureTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-3 rounded-2xl text-xs sm:text-sm font-bold shrink-0 transition-all duration-300 cursor-pointer ${
                  isActive
                    ? 'bg-linear-to-r from-indigo-600 to-violet-600 text-white shadow-lg shadow-indigo-600/25 scale-[1.03] ring-2 ring-indigo-400/30'
                    : 'bg-white hover:bg-indigo-50/60 text-slate-700 border border-slate-200 hover:border-indigo-200 shadow-2xs'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-indigo-600'}`} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Active Studio Card Display (Luminous Glass & Radiant Card) */}
        <div className="p-6 sm:p-8 rounded-3xl bg-linear-to-br from-white via-indigo-50/20 to-violet-50/20 border border-indigo-100 shadow-2xl shadow-indigo-500/5 relative overflow-hidden transition-all duration-300">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Left Description Column */}
            <div className="lg:col-span-6 space-y-4">
              <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${currentTab.badgeColor}`}>
                <Sparkles className="w-3.5 h-3.5" />
                <span>{currentTab.tag}</span>
              </div>

              <h3 className="text-xl sm:text-2xl font-extrabold text-slate-900 font-display leading-snug">
                {currentTab.headline}
              </h3>

              <p className="text-sm text-slate-600 leading-relaxed">
                {currentTab.description}
              </p>

              <div className="pt-2">
                <button
                  onClick={() => handleActionClick(currentTab.id)}
                  className="px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs sm:text-sm flex items-center gap-2 shadow-md shadow-indigo-600/20 hover:scale-105 active:scale-95 transition-all cursor-pointer"
                >
                  <span>{isAuthenticated ? `Ouvrir ${currentTab.label}` : 'Tester ce studio'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Right Interactive Mockup Column (Crisp Luminous Frame) */}
            <div className="lg:col-span-6">
              <div className="p-5 sm:p-6 rounded-2xl bg-white border border-indigo-100 shadow-xl shadow-indigo-500/10 space-y-4 font-mono text-xs relative">
                {/* Mockup Header */}
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                    <span className="ml-2 font-sans font-semibold text-slate-600 text-[11px]">
                      Aperçu Rendu IA en Direct
                    </span>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 text-[10px] font-bold border border-indigo-200">
                    Gemini 3.7 Flash
                  </span>
                </div>

                {/* Dynamic Content based on Tab */}
                {activeFeatureTab === 'cv' && (
                  <div className="space-y-3 font-sans">
                    <div className="flex items-center justify-between p-3.5 rounded-xl bg-linear-to-r from-emerald-50 to-teal-50 border border-emerald-200">
                      <div>
                        <div className="text-[11px] font-bold text-emerald-800">
                          Score Global ATS Panafricain
                        </div>
                        <div className="text-2xl font-extrabold text-emerald-700 flex items-center gap-2">
                          <span>88 / 100</span>
                          <span className="text-xs font-semibold px-2 py-0.5 rounded-md bg-emerald-600 text-white">Top 5%</span>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white text-[10px] font-bold shadow-xs">
                          Éligible Shortlist
                        </span>
                        <div className="text-[10px] text-emerald-700 font-semibold mt-1">Compatibilité 94%</div>
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <div className="text-[11px] font-bold text-slate-800">
                        Points forts identifiés :
                      </div>
                      {currentTab.previewData.strengths?.map((s, i) => (
                        <div key={i} className="flex items-center gap-2 text-xs text-slate-700 bg-slate-50 p-1.5 rounded-lg border border-slate-100">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                          <span>{s}</span>
                        </div>
                      ))}
                    </div>

                    <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-[11px] text-amber-900 flex items-start gap-2">
                      <Lightbulb className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                      <div>
                        <strong>Recommandation IA :</strong> {currentTab.previewData.improvements?.[0]}
                      </div>
                    </div>
                  </div>
                )}

                {activeFeatureTab === 'interview' && (
                  <div className="space-y-3 font-sans">
                    <div className="p-3 rounded-xl bg-linear-to-r from-indigo-50 to-violet-50 border border-indigo-200 text-xs text-indigo-950 font-medium italic relative">
                      {currentTab.previewData.question}
                      {/* Audio waveform visualization */}
                      <div className="flex items-center gap-1 pt-2">
                        <span className="w-1 h-3 bg-indigo-500 rounded-full animate-pulse" />
                        <span className="w-1 h-5 bg-indigo-600 rounded-full animate-pulse" />
                        <span className="w-1 h-2 bg-indigo-400 rounded-full animate-pulse" />
                        <span className="w-1 h-6 bg-violet-600 rounded-full animate-pulse" />
                        <span className="w-1 h-4 bg-indigo-500 rounded-full animate-pulse" />
                        <span className="text-[10px] text-indigo-600 font-sans font-bold not-italic ml-2">
                          Simulation Vocale Active
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-4 gap-2 text-center">
                      <div className="p-2 rounded-xl bg-slate-50 border border-slate-200">
                        <div className="text-[10px] font-bold text-slate-500">S (Situation)</div>
                        <div className="text-sm font-extrabold text-indigo-600">92%</div>
                      </div>
                      <div className="p-2 rounded-xl bg-slate-50 border border-slate-200">
                        <div className="text-[10px] font-bold text-slate-500">T (Tâche)</div>
                        <div className="text-sm font-extrabold text-indigo-600">88%</div>
                      </div>
                      <div className="p-2 rounded-xl bg-slate-50 border border-slate-200">
                        <div className="text-[10px] font-bold text-slate-500">A (Action)</div>
                        <div className="text-sm font-extrabold text-emerald-600">95%</div>
                      </div>
                      <div className="p-2 rounded-xl bg-slate-50 border border-slate-200">
                        <div className="text-[10px] font-bold text-slate-500">R (Résultat)</div>
                        <div className="text-sm font-extrabold text-indigo-600">85%</div>
                      </div>
                    </div>

                    <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-[11px] text-slate-700">
                      <strong className="text-indigo-700">Feedback RH :</strong> {currentTab.previewData.feedback}
                    </div>
                  </div>
                )}

                {activeFeatureTab === 'cover-letter' && (
                  <div className="space-y-3 font-sans">
                    <div className="p-4 rounded-xl bg-amber-50/40 border border-amber-200/80 shadow-xs space-y-2.5">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="font-bold text-slate-900">
                          {currentTab.previewData.company}
                        </span>
                        <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold text-[10px]">
                          Prêt à l'envoi
                        </span>
                      </div>
                      <p className="text-xs text-slate-700 italic leading-relaxed">
                        « Madame, Monsieur la Direction du Recrutement, Titulaire d'une expertise confirmée en gouvernance des systèmes d'information en zone UEMOA... »
                      </p>
                      <div className="pt-2 border-t border-amber-200/60 flex items-center justify-between text-[11px] text-slate-600">
                        <span className="font-semibold text-emerald-700">✓ Signature tactile intégrée</span>
                        <span className="font-serif italic text-indigo-700 text-sm font-bold">F. Traoré</span>
                      </div>
                    </div>
                  </div>
                )}

                {activeFeatureTab === 'match' && (
                  <div className="space-y-3 font-sans">
                    <div className="flex items-center justify-between p-3.5 rounded-xl bg-sky-50 border border-sky-200">
                      <div>
                        <div className="text-[11px] font-bold text-sky-900">
                          Taux d'adéquation sémantique avec l'offre
                        </div>
                        <div className="text-2xl font-extrabold text-sky-700">
                          84%
                        </div>
                      </div>
                      <span className="px-3 py-1 rounded-xl bg-sky-600 text-white font-bold text-xs shadow-xs">
                        Forte compatibilité
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900">
                        <div className="font-bold text-[10px] mb-1 text-emerald-800">Mots-clés Validés</div>
                        {currentTab.previewData.keyMatches?.map((k, i) => (
                          <div key={i} className="truncate font-medium">• {k}</div>
                        ))}
                      </div>
                      <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-900">
                        <div className="font-bold text-[10px] mb-1 text-rose-800">Mots-clés à Valoriser</div>
                        {currentTab.previewData.missingKeywords?.map((m, i) => (
                          <div key={i} className="truncate font-medium">• {m}</div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {activeFeatureTab === 'social' && (
                  <div className="space-y-3 font-sans">
                    <div className="p-3.5 rounded-xl bg-indigo-50/50 border border-indigo-200 space-y-2">
                      <div className="text-[10px] font-bold text-indigo-700 uppercase tracking-wider">
                        Accroche LinkedIn Optimisée
                      </div>
                      <p className="text-xs text-slate-900 font-semibold leading-relaxed">
                        {currentTab.previewData.hook}
                      </p>
                      <div className="flex items-center justify-between text-[11px] text-slate-600 pt-1 border-t border-indigo-100">
                        <span className="font-bold text-indigo-700">Score d'impact : 92/100</span>
                        <span className="text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                          +450% de vues
                        </span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 3. COMMENT ÇA MARCHE : MÉTHODOLOGIE EN 4 ÉTAPES CLAIRES                   */}
      {/* ========================================================================= */}
      <section className="space-y-8 max-w-5xl mx-auto px-2 sm:px-4">
        <div className="text-center space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-700 text-xs font-bold uppercase tracking-wider">
            <Compass className="w-3.5 h-3.5" />
            <span>Processus Transparent</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-display">
            Comment fonctionne l'accélération de carrière en 4 étapes
          </h2>
          <p className="text-sm text-slate-600 max-w-xl mx-auto">
            Une méthode éprouvée pour passer du statut de candidat invisible à celui de profil prioritaire.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Step 1 */}
          <div className="p-6 rounded-3xl bg-white border border-slate-200/80 shadow-md shadow-slate-200/40 space-y-3 relative group hover:-translate-y-1.5 hover:border-indigo-300 hover:shadow-xl transition-all duration-300">
            <div className="w-10 h-10 rounded-2xl bg-linear-to-br from-indigo-500 to-indigo-600 text-white font-extrabold flex items-center justify-center text-sm font-display shadow-md shadow-indigo-500/25 group-hover:scale-110 transition-transform">
              01
            </div>
            <h3 className="text-base font-bold text-slate-900 font-display">
              Calibrage de Profil
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Définissez votre pays cible (CI, SN, CM, RDC...), votre secteur d'activité et votre niveau de séniorité pour adapter les algorithmes RH.
            </p>
          </div>

          {/* Step 2 */}
          <div className="p-6 rounded-3xl bg-white border border-slate-200/80 shadow-md shadow-slate-200/40 space-y-3 relative group hover:-translate-y-1.5 hover:border-indigo-300 hover:shadow-xl transition-all duration-300">
            <div className="w-10 h-10 rounded-2xl bg-linear-to-br from-violet-500 to-violet-600 text-white font-extrabold flex items-center justify-center text-sm font-display shadow-md shadow-violet-500/25 group-hover:scale-110 transition-transform">
              02
            </div>
            <h3 className="text-base font-bold text-slate-900 font-display">
              Audit & Restructuration CV
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Importez votre CV en PDF ou DOCX. L'IA applique les règles ATS, injecte des verbes d'action quantifiés et corrige la mise en page.
            </p>
          </div>

          {/* Step 3 */}
          <div className="p-6 rounded-3xl bg-white border border-slate-200/80 shadow-md shadow-slate-200/40 space-y-3 relative group hover:-translate-y-1.5 hover:border-indigo-300 hover:shadow-xl transition-all duration-300">
            <div className="w-10 h-10 rounded-2xl bg-linear-to-br from-emerald-500 to-emerald-600 text-white font-extrabold flex items-center justify-center text-sm font-display shadow-md shadow-emerald-500/25 group-hover:scale-110 transition-transform">
              03
            </div>
            <h3 className="text-base font-bold text-slate-900 font-display">
              Candidature Chirurgicale
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Générez une lettre sur-mesure sur feuille Paper Sheet A4, signez directement à l'écran et exportez votre dossier en PDF haute qualité.
            </p>
          </div>

          {/* Step 4 */}
          <div className="p-6 rounded-3xl bg-white border border-slate-200/80 shadow-md shadow-slate-200/40 space-y-3 relative group hover:-translate-y-1.5 hover:border-indigo-300 hover:shadow-xl transition-all duration-300">
            <div className="w-10 h-10 rounded-2xl bg-linear-to-br from-sky-500 to-sky-600 text-white font-extrabold flex items-center justify-center text-sm font-display shadow-md shadow-sky-500/25 group-hover:scale-110 transition-transform">
              04
            </div>
            <h3 className="text-base font-bold text-slate-900 font-display">
              Simulation Orale & Débrief
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Répondez aux questions vocales de recruteurs virtuels aux tempéraments variés et recevez un bilan STAR avec grille de notation RH.
            </p>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 4. SIMULATEUR INTERACTIF EN DIRECT : LUMINEUX & INSTANTANÉ                */}
      {/* ========================================================================= */}
      <section id="demonstration" className="space-y-6 max-w-5xl mx-auto px-2 sm:px-4">
        <div className="p-6 sm:p-8 rounded-3xl bg-linear-to-br from-white via-indigo-50/40 to-violet-50/30 text-slate-900 shadow-2xl shadow-indigo-500/10 border border-indigo-200/90 relative overflow-hidden">
          {/* Subtle Ambient Light Orb inside simulator */}
          <div className="absolute top-0 right-0 w-80 h-80 bg-indigo-300/15 rounded-full blur-3xl pointer-events-none" />

          <div className="space-y-6 relative z-10">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-indigo-100 pb-5">
              <div>
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-100 text-indigo-800 text-xs font-bold">
                  <Cpu className="w-3.5 h-3.5 text-indigo-600" />
                  <span>Simulateur Contextuel en Direct</span>
                </div>
                <h3 className="text-xl sm:text-2xl font-extrabold font-display text-slate-900 mt-2">
                  Testez les exigences RH selon votre marché local
                </h3>
              </div>

              {/* Country Picker */}
              <div className="flex items-center gap-1 bg-white p-1.5 rounded-2xl border border-indigo-200 shadow-xs">
                <button
                  onClick={() => setSimCountry('ci')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    simCountry === 'ci'
                      ? 'bg-indigo-600 text-white shadow-xs scale-105'
                      : 'text-slate-600 hover:text-indigo-600 hover:bg-indigo-50'
                  }`}
                >
                  🇨🇮 Côte d'Ivoire
                </button>
                <button
                  onClick={() => setSimCountry('sn')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    simCountry === 'sn'
                      ? 'bg-indigo-600 text-white shadow-xs scale-105'
                      : 'text-slate-600 hover:text-indigo-600 hover:bg-indigo-50'
                  }`}
                >
                  🇸🇳 Sénégal
                </button>
                <button
                  onClick={() => setSimCountry('cm')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    simCountry === 'cm'
                      ? 'bg-indigo-600 text-white shadow-xs scale-105'
                      : 'text-slate-600 hover:text-indigo-600 hover:bg-indigo-50'
                  }`}
                >
                  🇨🇲 Cameroun
                </button>
                <button
                  onClick={() => setSimCountry('cd')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    simCountry === 'cd'
                      ? 'bg-indigo-600 text-white shadow-xs scale-105'
                      : 'text-slate-600 hover:text-indigo-600 hover:bg-indigo-50'
                  }`}
                >
                  🇨🇩 RDC
                </button>
              </div>
            </div>

            {/* Sector Picker */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
              <button
                onClick={() => setSimSector('tech')}
                className={`px-4 py-2.5 rounded-xl text-xs font-bold shrink-0 transition-all cursor-pointer ${
                  simSector === 'tech'
                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20'
                    : 'bg-white text-slate-700 hover:bg-indigo-50 border border-slate-200'
                }`}
              >
                💻 Tech & Digital
              </button>
              <button
                onClick={() => setSimSector('banque')}
                className={`px-4 py-2.5 rounded-xl text-xs font-bold shrink-0 transition-all cursor-pointer ${
                  simSector === 'banque'
                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20'
                    : 'bg-white text-slate-700 hover:bg-indigo-50 border border-slate-200'
                }`}
              >
                🏦 Banque & Finance
              </button>
              <button
                onClick={() => setSimSector('agro')}
                className={`px-4 py-2.5 rounded-xl text-xs font-bold shrink-0 transition-all cursor-pointer ${
                  simSector === 'agro'
                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20'
                    : 'bg-white text-slate-700 hover:bg-indigo-50 border border-slate-200'
                }`}
              >
                🌾 Agro-industrie
              </button>
              <button
                onClick={() => setSimSector('btp')}
                className={`px-4 py-2.5 rounded-xl text-xs font-bold shrink-0 transition-all cursor-pointer ${
                  simSector === 'btp'
                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20'
                    : 'bg-white text-slate-700 hover:bg-indigo-50 border border-slate-200'
                }`}
              >
                🏗️ BTP & Génie Civil
              </button>
              <button
                onClick={() => setSimSector('ong')}
                className={`px-4 py-2.5 rounded-xl text-xs font-bold shrink-0 transition-all cursor-pointer ${
                  simSector === 'ong'
                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20'
                    : 'bg-white text-slate-700 hover:bg-indigo-50 border border-slate-200'
                }`}
              >
                🌍 ONG & Bailleurs
              </button>
            </div>

            {/* Simulated Output Box (Bright Card) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-5 sm:p-6 rounded-2xl bg-white border border-indigo-100 shadow-md">
              <div className="space-y-3">
                <div className="text-xs font-bold text-indigo-700 uppercase tracking-wider">
                  Poste Cible & Mots-Clés ATS Obligatoires
                </div>
                <div className="text-base font-extrabold text-slate-900">
                  {currentSimData.title}
                </div>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {currentSimData.atsKeywords.map((kw, i) => (
                    <span
                      key={i}
                      className="px-2.5 py-1 rounded-lg bg-indigo-50 border border-indigo-200 text-indigo-700 text-[11px] font-bold"
                    >
                      {kw}
                    </span>
                  ))}
                </div>
                <div className="pt-2 text-xs text-slate-700">
                  <span className="font-bold text-indigo-900">Fourchette de Salaire Observée :</span>{' '}
                  <span className="font-mono font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">{currentSimData.salaryRange}</span>
                </div>
              </div>

              <div className="space-y-3 border-t md:border-t-0 md:border-l border-indigo-100 pt-3 md:pt-0 md:pl-5">
                <div className="text-xs font-bold text-indigo-700 uppercase tracking-wider">
                  Exemple de Question d'Entretien IA
                </div>
                <div className="p-3.5 rounded-xl bg-slate-50 border border-indigo-100 text-xs italic text-slate-800 leading-relaxed">
                  « {currentSimData.typicalQuestion} »
                </div>
                <div className="text-xs text-emerald-700 font-semibold flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{currentSimData.expectedImpact}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 5. POURQUOI CAREERCOACH IA EST UNIQUE : LES 4 PILIERS                     */}
      {/* ========================================================================= */}
      <section className="space-y-8 max-w-5xl mx-auto px-2 sm:px-4">
        <div className="text-center space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-700 text-xs font-bold uppercase tracking-wider">
            <ShieldCheck className="w-3.5 h-3.5 text-indigo-600" />
            <span>Excellence & Sécurité</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-display">
            Conçu spécifiquement pour les réalités du marché africain
          </h2>
          <p className="text-sm text-slate-600 max-w-2xl mx-auto">
            Une technologie de pointe pensée pour surmonter les obstacles concrets d'infrastructure et de sélection.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Pillar 1 */}
          <div className="p-6 sm:p-7 rounded-3xl bg-white border border-indigo-100 shadow-md shadow-indigo-500/5 space-y-3 hover:-translate-y-1 hover:shadow-xl transition-all duration-300">
            <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center shadow-xs">
              <Globe2 className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 font-display">
              Expertise Régionale & Juridique OHADA
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              L'IA maîtrise les nomenclatures professionnelles, conventions collectives, codes du travail et réalités sectorielles de la zone UEMOA, CEMAC et du Maghreb.
            </p>
          </div>

          {/* Pillar 2 */}
          <div className="p-6 sm:p-7 rounded-3xl bg-white border border-emerald-100 shadow-md shadow-emerald-500/5 space-y-3 hover:-translate-y-1 hover:shadow-xl transition-all duration-300">
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center shadow-xs">
              <WifiOff className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 font-display">
              Résilience Réseau & Mode Hors-Ligne (PWA)
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Base de données locale IndexedDB et compression des requêtes. Travaillez sur vos candidatures même en cas de coupure de courant ou de faible débit internet.
            </p>
          </div>

          {/* Pillar 3 */}
          <div className="p-6 sm:p-7 rounded-3xl bg-white border border-violet-100 shadow-md shadow-violet-500/5 space-y-3 hover:-translate-y-1 hover:shadow-xl transition-all duration-300">
            <div className="w-12 h-12 rounded-2xl bg-violet-50 text-violet-600 flex items-center justify-center shadow-xs">
              <Lock className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 font-display">
              Confidentialité Totale & Droit à l'Oubli (RGPD)
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Chiffrement de vos fichiers et bouton de suppression irréversible en 1 clic. Vos données ne sont jamais vendues ni utilisées sans votre accord.
            </p>
          </div>

          {/* Pillar 4 */}
          <div className="p-6 sm:p-7 rounded-3xl bg-white border border-amber-100 shadow-md shadow-amber-500/5 space-y-3 hover:-translate-y-1 hover:shadow-xl transition-all duration-300">
            <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center shadow-xs">
              <Zap className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 font-display">
              Moteur Gemini 3.7 & Zéro Latence
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Génération ultra-rapide avec bascule automatique de secours pour garantir 100% de disponibilité lors de vos sessions intensives de candidature.
            </p>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 6. FOIRE AUX QUESTIONS (FAQ) APPROFONDIE                                   */}
      {/* ========================================================================= */}
      <section className="space-y-6 max-w-4xl mx-auto px-2 sm:px-4">
        <div className="text-center space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-700 text-xs font-bold uppercase tracking-wider">
            <HelpCircle className="w-3.5 h-3.5 text-indigo-600" />
            <span>Foire Aux Questions</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-display">
            Tout ce que vous devez savoir avant de commencer
          </h2>
        </div>

        <div className="space-y-3 pt-2">
          {faqs.map((faq, index) => {
            const isOpen = openFaqIndex === index;
            return (
              <div
                key={index}
                className="rounded-2xl bg-white border border-slate-200/90 overflow-hidden shadow-xs hover:border-indigo-200 transition-all"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaqIndex(isOpen ? null : index)}
                  className="w-full p-4 sm:p-5 flex items-center justify-between gap-4 text-left font-bold text-slate-900 text-xs sm:text-sm cursor-pointer hover:bg-indigo-50/40 transition"
                >
                  <span>{faq.question}</span>
                  <ChevronDown
                    className={`w-4 h-4 text-slate-400 shrink-0 transition-transform duration-200 ${
                      isOpen ? 'rotate-180 text-indigo-600' : ''
                    }`}
                  />
                </button>

                {isOpen && (
                  <div className="px-4 sm:px-5 pb-5 text-xs sm:text-sm text-slate-600 leading-relaxed border-t border-slate-100 pt-3 animate-in fade-in duration-150">
                    {faq.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 7. BANDEAU D'ACTION FINAL (CTA) : VIBRANT & RAYONNANT                      */}
      {/* ========================================================================= */}
      <section className="max-w-5xl mx-auto px-2 sm:px-4">
        <div className="p-8 sm:p-12 rounded-3xl bg-linear-to-r from-indigo-600 via-indigo-700 to-violet-700 text-white text-center space-y-6 shadow-2xl shadow-indigo-600/30 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-96 h-96 bg-white/10 rounded-full blur-3xl pointer-events-none" />

          <div className="space-y-3 relative z-10 max-w-2xl mx-auto">
            <h2 className="text-2xl sm:text-4xl font-extrabold font-display tracking-tight">
              Prêt à propulser votre carrière au niveau supérieur ?
            </h2>
            <p className="text-sm sm:text-base text-indigo-100 leading-relaxed">
              Rejoignez des milliers de professionnels et étudiants qui transforment leur recherche d'emploi avec CareerCoach IA.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5 pt-2 relative z-10">
            <button
              onClick={() => handleActionClick()}
              className="w-full sm:w-auto px-8 py-4 rounded-2xl bg-white hover:bg-slate-50 text-indigo-950 font-extrabold text-sm sm:text-base shadow-xl transition-all hover:scale-105 active:scale-95 cursor-pointer flex items-center justify-center gap-2"
            >
              <span>{isAuthenticated ? 'Accéder à mes outils' : 'Commencer Mon Audit Gratuit'}</span>
              <ArrowRight className="w-4 h-4 text-indigo-600" />
            </button>

            {!isAuthenticated && onStartLogin && (
              <button
                onClick={onStartLogin}
                className="w-full sm:w-auto px-6 py-4 rounded-2xl bg-indigo-800/80 hover:bg-indigo-800 text-white font-bold text-sm sm:text-base border border-indigo-400/30 transition cursor-pointer"
              >
                <span>J'ai déjà un compte</span>
              </button>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};
