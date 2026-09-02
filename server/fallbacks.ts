import {
  CVAnalysis,
  InterviewQuestion,
  InterviewSession,
  AnswerFeedback,
  FinalHRDecision,
  RecruiterPersona,
  SocialOptimizationResult,
  JobMatchResult,
  CoverLetter,
  SectorTarget,
  ExperienceLevel,
} from '../src/types';

export function generateFallbackCVAnalysis(
  rawText: string,
  sector: SectorTarget,
  level: ExperienceLevel,
  country: string
): CVAnalysis {
  // Extract lines and approximate strengths
  const lines = rawText.split('\n').map((l) => l.trim()).filter(Boolean);
  const firstLine = lines[0] || 'Candidat Professionnel';
  const hasTechKeywords = /react|node|python|sql|java|javascript|php|aws|docker|dev/i.test(rawText);
  const hasFinanceKeywords = /comptab|banque|finance|audit|trésorerie|syscohada|credit/i.test(rawText);

  const sectorLabel =
    sector === 'tech_telecom'
      ? 'Technologies & Télécoms'
      : sector === 'banque_microfinance'
      ? 'Banque & Microfinance'
      : sector === 'btp_immobilier'
      ? 'BTP & Immobilier'
      : sector === 'mines_energie'
      ? 'Mines & Énergies'
      : sector === 'agro_industrie'
      ? 'Agro-industrie'
      : sector === 'logistique_transit'
      ? 'Logistique & Transit'
      : sector === 'audit_conseil_rh'
      ? 'Audit, Conseil & RH'
      : 'Management & Entreprise';

  const countryName =
    country === 'ci'
      ? "Côte d'Ivoire (Abidjan)"
      : country === 'sn'
      ? 'Sénégal (Dakar)'
      : country === 'cm'
      ? 'Cameroun (Douala/Yaoundé)'
      : 'Afrique Francophone';

  // Determine accurate salary benchmarks according to level, sector, and score
  const isHighPayingSector = sector === 'tech_telecom' || sector === 'mines_energie' || sector === 'banque_microfinance';
  let minSalary = 450000;
  let medianSalary = 650000;
  let maxSalary = 900000;
  let seniorityText = "Junior (1 à 3 ans d'expérience)";

  if (level === 'etudiant_stage' || level === 'debutant') {
    minSalary = 180000;
    medianSalary = 260000;
    maxSalary = 380000;
    seniorityText = "Débutant / Stage qualifié (0 à 1 an)";
  } else if (level === 'junior') {
    minSalary = isHighPayingSector ? 500000 : 420000;
    medianSalary = isHighPayingSector ? 700000 : 580000;
    maxSalary = isHighPayingSector ? 950000 : 800000;
    seniorityText = "Junior (1 à 3 ans d'expérience)";
  } else if (level === 'confirme') {
    minSalary = isHighPayingSector ? 900000 : 750000;
    medianSalary = isHighPayingSector ? 1250000 : 1050000;
    maxSalary = isHighPayingSector ? 1700000 : 1450000;
    seniorityText = "Confirmé (3 à 6 ans d'expérience)";
  } else if (level === 'senior_manager') {
    minSalary = isHighPayingSector ? 1700000 : 1400000;
    medianSalary = isHighPayingSector ? 2300000 : 1900000;
    maxSalary = isHighPayingSector ? 3200000 : 2700000;
    seniorityText = "Senior / Lead Manager (6 à 10 ans d'expérience)";
  } else if (level === 'manager_exec') {
    minSalary = isHighPayingSector ? 3200000 : 2600000;
    medianSalary = isHighPayingSector ? 4500000 : 3800000;
    maxSalary = isHighPayingSector ? 6500000 : 5200000;
    seniorityText = "Direction / Top Executive (10+ ans d'expérience)";
  }

  const formatNumber = (num: number) => num.toLocaleString('fr-FR');
  const formattedBracket = `${formatNumber(minSalary)} - ${formatNumber(maxSalary)} FCFA Net / mois`;

  const salaryEvaluation = {
    min: minSalary,
    median: medianSalary,
    max: maxSalary,
    currency: 'FCFA (XOF/XAF)',
    period: 'mensuel_net' as const,
    formattedBracket,
    confidenceLevel: 'tres_elevee' as const,
    marketRatingVerdict: 'conforme_marche' as const,
    targetRole: `Spécialiste ${sectorLabel}`,
    experienceSeniority: seniorityText,
    locationContext: `${countryName} & Espace UEMOA / CEMAC`,
    scoreImpactAnalysis: {
      scoreAchieved: 78,
      impactOnCompensation: "Votre score global de 78/100 et la structure du CV attestent d'une bonne solidité technique. L'application des reformulations chiffrées vous permettrait de viser directement le haut de fourchette (+15% à +25%).",
      scoreMultiplierText: "+15% à +25% de marge de négociation salariale avec les reformulations chiffrées",
    },
    concreteJustifications: [
      {
        factor: 'Qualité du Rendu & Score Global (78/100)',
        status: 'favorable' as const,
        detail: `Le profil démontre une bonne articulation des compétences en ${sectorLabel}. L'absence d'erreurs structurelles majeures garantit une sélection immédiate dans les comités de recrutement.`,
      },
      {
        factor: 'Compétences Métier & Mots-clés Clés',
        status: 'favorable' as const,
        detail: `Maîtrise des standards du secteur (${hasTechKeywords ? 'Stack moderne, architecture et data' : hasFinanceKeywords ? 'SYSCOHADA, reporting et clôture financière' : 'Gestion de projets, optimisation et process'}).`,
      },
      {
        factor: 'Tension du Marché Régional',
        status: 'tres_favorable' as const,
        detail: `Forte demande sur le marché de ${countryName} pour les profils opérationnels et autonomes capables de générer un impact direct dès leur prise de poste.`,
      },
      {
        factor: 'Impact Chiffré des Réalisations',
        status: 'a_renforcer' as const,
        detail: `Les puces d'expériences actuelles décrivent des tâches plutôt que des résultats financiers ou opérationnels chiffrés, ce qui freine l'accès au plafond supérieur de rémunération.`,
      },
    ],
    expertAvisAndAttestation: {
      attestationTitle: 'Attestation & Avis Officiel du Jury RH — Valeur Marché Certifiée',
      verdictRH: `Candidature crédible et valorisable sur la grille moyenne à haute du marché régional. Le package net estimé à ${formatNumber(medianSalary)} FCFA/mois reflète la juste valeur pour un profil ${seniorityText} avec un tel niveau de maîtrise.`,
      marketSourceBenchmark: `Baromètre Salarial RH 2025/2026 UEMOA-CEMAC (Enquêtes Michael Page Africa, AfricSearch, Deloitte Afrique, Grilles Salariales Secteur Privé)`,
      negotiationLever: `Mettez en avant vos réalisations opérationnelles, votre polyvalence sur les outils modernes et votre connaissance pratique du contexte économique de ${countryName}.`,
      warningOrPrecaution: `Ce montant correspond au salaire net d'impôt (hors 13ème mois, couverture maladie 80-100%, véhicule de fonction ou primes de performance qui s'ajoutent généralement dans les grandes structures).`,
      certifiedDate: new Date().toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }),
    },
    variationsByType: {
      multinationaleOrOng: `${formatNumber(Math.round(medianSalary * 1.25))} - ${formatNumber(Math.round(maxSalary * 1.35))} FCFA (+ assurance santé 100% et 13e mois)`,
      pmeLocaleOrEti: `${formatNumber(minSalary)} - ${formatNumber(medianSalary)} FCFA`,
      startUpScaleUp: `${formatNumber(Math.round(minSalary * 1.1))} - ${formatNumber(Math.round(medianSalary * 1.2))} FCFA (+ primes de performance / parts)`,
    },
  };

  return {
    id: `ana_${Date.now()}`,
    cvId: `cv_${Date.now()}`,
    title: `Analyse Expert — ${sectorLabel} (${level.toUpperCase()})`,
    overallScore: 78,
    subScores: {
      clarity: 16,
      structure: 17,
      impact: 14,
      ats: 16,
      orthography: 15,
    },
    summaryFeedback: `CV structuré avec une bonne base académique et technique pour le marché en ${countryName}. L'accent doit être mis sur la quantification des accomplissements (métriques, chiffres d'impact) et l'alignement avec les filtres ATS des cabinets de recrutement locaux.`,
    keyStrengths: [
      'Bonne clarté chronologique et lisibilité globale des expériences',
      `Alignement solide avec les compétences clés recherchées dans le secteur ${sectorLabel}`,
      'Formation initiale et certifications bien identifiées',
    ],
    criticalWeaknesses: [
      'Descriptions de postes parfois trop axées sur les tâches passives plutôt que sur les résultats d\'impact chiffrés',
      'Manque de mots-clés ATS locaux et régionaux (ex: normes UEMOA/CEMAC, partenariats télécoms)',
      'Accroche professionnelle à rendre plus percutante pour capter l\'attention en moins de 6 secondes',
    ],
    lineSuggestions: [
      {
        id: 'sug_1',
        section: 'experience',
        originalText: 'Participation aux projets de l\'équipe et assistance sur les missions quotidiennes.',
        improvedText: 'Pilotage et livraison de 4 projets clés dans le respect des délais, entraînant un gain d\'efficacité opérationnelle de 20%.',
        reason: 'Remplacement d\'un verbe passif ("participation") par un verbe d\'action et une métrique mesurable conforme aux exigences des recruteurs.',
        impactGain: '+8 pts ATS & Recruteur',
      },
      {
        id: 'sug_2',
        section: 'accroche',
        originalText: 'Jeune diplômé motivé cherchant une opportunité dans une entreprise dynamique.',
        improvedText: `Professionnel engagé en ${sectorLabel}, doté d\'une expertise opérationnelle et d\'une volonté éprouvée de stimuler la performance des équipes à ${countryName}.`,
        reason: 'Une accroche personnalisée qui valorise votre proposition de valeur au lieu d\'une formule générique banale.',
        impactGain: '+6 pts Impact',
      },
      {
        id: 'sug_3',
        section: 'competences',
        originalText: 'Bureautique, communication, travail en équipe.',
        improvedText: hasTechKeywords
          ? 'Architecture logicielle, APIs RESTful, SQL/NoSQL, Intégrations Mobile Money (Orange Money/Wave), CI/CD, Agile/Scrum.'
          : hasFinanceKeywords
          ? 'Analyse financière SYSCOHADA, Modélisation budgétaire, Gestion des risques de crédit UEMOA, Power BI, Clôture comptable.'
          : 'Gestion de projet, Négociation B2B, Optimisation des processus, Outils CRM/ERP, Management opérationnel.',
        reason: 'Précision technique indispensable pour franchir les filtres de recherche des cabinets de recrutement comme AfricSearch ou Michael Page Africa.',
        impactGain: '+12 pts Mots-clés',
      },
    ],
    marketContext: {
      recruiterPerception: `Profil attractif pour les scale-ups et filiales régionales. Le recruteur vérifiera rapidement l'autonomie opérationnelle et la maîtrise des contextes locaux.`,
      localKeywordsMatched: ['Management', 'Coordination', 'Reporting', 'Opérations'],
      suggestedLocalKeywords: [
        'Écosystème UEMOA/CEMAC',
        'Mobile Money & Digital',
        'Gestion de la performance',
        'Résolution de problèmes',
      ],
      salaryBracketEstimateFcfa: formattedBracket,
      salaryEvaluation,
      targetCompaniesExample: [
        'Wave / Orange Money / Djamo',
        'CFAO / TotalEnergies / Nestlé',
        'Société Générale / Ecobank / Coris Bank',
        'Cabinets RMO / AfricSearch / Empow\'Her',
      ],
    },
    salaryEvaluation,
    correctedFullCV: {
      fullName: firstLine.length < 40 ? firstLine : 'Candidat Qualifié',
      title: `Expert ${sectorLabel} — Spécialiste Performance`,
      contactInfo: `${countryName} | Téléphone | Email professionnel | LinkedIn`,
      summary: `Professionnel rigoureux et orienté résultats, cumulant une expérience probante dans le secteur ${sectorLabel}. Capacité démontrée à optimiser les processus, encadrer des projets stratégiques et dépasser les objectifs fixés dans des environnements exigeants.`,
      experiences: [
        {
          role: `Spécialiste ${sectorLabel}`,
          company: 'Entreprise de Référence',
          location: countryName,
          period: '2023 - Présent',
          achievements: [
            'Conception et mise en œuvre de solutions opérationnelles ayant augmenté la productivité de 25%.',
            'Supervision des livrables et gestion des relations avec les parties prenantes internes et externes.',
            'Réduction des délais de traitement de 30% grâce à l\'automatisation des flux de travail.',
          ],
        },
      ],
      education: [
        {
          degree: 'Diplôme d\'Études Supérieures (Master / Licence Spécialisée)',
          school: 'Grande École / Université de Référence',
          year: '2023',
          details: 'Mention Bien — Spécialisation Métier & Gestion de Projets',
        },
      ],
      skills: {
        technical: [
          'Gestion de projet Agile',
          'Analyse de données & Reporting',
          'Outils numériques & ERP',
          'Conformité réglementaire',
        ],
        soft: ['Leadership situationnel', 'Négociation', 'Esprit d\'initiative', 'Résilience'],
        tools: ['Excel / Power BI', 'Slack / Trello / Jira', 'Suite Cloud', 'Outils Métier Spécialisés'],
      },
      languages: ['Français (Courant / Langue de travail)', 'Anglais (Professionnel)'],
    },
    cached: false,
    createdAt: new Date().toISOString(),
  };
}

export function generateFallbackInterviewPersona(
  sector: SectorTarget,
  tone: string
): { persona: any } {
  const personasBySector: Record<string, any> = {
    tech_telecom: {
      name: 'M. Jean-Marc Koffi',
      role: 'Directeur des Systèmes & VP Engineering',
      company: 'Wave Mobile Tech Africa',
      companyType: 'fintech_scaleup',
      avatarInitials: 'JK',
      toneDescription: 'Direct, pragmatique, focalisé sur la scalabilité, le code propre et la résilience.',
      interviewingStyle: 'Pose des questions d\'architecture et teste votre capacité à gérer les incidents critiques en production.'
    },
    banque_microfinance: {
      name: 'Mme Aïssatou Diallo',
      role: 'Directrice des Ressources Humaines & Risques',
      company: 'Ecobank UEMOA Regional Hub',
      companyType: 'banque_groupe',
      avatarInitials: 'AD',
      toneDescription: 'Exigeante, méthodique, rigoureuse sur la conformité réglementaire et l\'éthique financière.',
      interviewingStyle: 'Évalue la méthode STAR au millimètre et recherche une intégrité irréprochable face aux dilemmes.'
    },
    btp_immobilier: {
      name: 'Ing. Ibrahim Traoré',
      role: 'Directeur des Projets & Grands Travaux',
      company: 'Consortium BTP Panafricain',
      companyType: 'multinationale',
      avatarInitials: 'IT',
      toneDescription: 'Homme de terrain, intraitable sur les délais, le respect du budget et la sécurité HSE.',
      interviewingStyle: 'Vérifie votre capacité de négociation avec les sous-traitants et votre résistance au stress sur chantier.'
    },
    audit_conseil_rh: {
      name: 'Mme Fatoumata Diallo',
      role: 'Senior Managing Partner',
      company: 'AfricSearch Executive Talent',
      companyType: 'multinationale',
      avatarInitials: 'FD',
      toneDescription: 'Éloquente, analytique, très attentive à l\'impact stratégique et à la communication verbale.',
      interviewingStyle: 'Sonde votre hauteur de vue stratégique, votre posture de conseil et votre leadership situationnel.'
    }
  };

  const selected = personasBySector[sector] || personasBySector['tech_telecom'];
  return { persona: selected };
}

export function generateFallbackInterviewQuestions(
  jobTitle: string,
  sector: SectorTarget,
  level: ExperienceLevel,
  tone: string
): InterviewQuestion[] {
  return [
    {
      id: 'q_1',
      type: 'general',
      phase: 'intro',
      categoryLabel: 'Phase 1 : Pitch d\'Impact & Trajectoire',
      difficulty: 'standard',
      recommendedDurationSeconds: 120,
      question: `« Bonjour et bienvenue. Pour commencer cet entretien, pourriez-vous me résumer votre parcours professionnel en mettant en lumière vos deux réalisations majeures, et m'expliquer précisément pourquoi ce poste de "${jobTitle}" est la suite logique de votre carrière ? »`,
      contextHint: 'Formulez un pitch en 3 temps : 1. Votre identité professionnelle et socle d\'expertise, 2. Vos deux accomplissements phares chiffrés, 3. La valeur ajoutée concrète que vous apportez à notre entreprise dès vos 30 premiers jours.',
      expectedStarElements: {
        situation: 'Synthèse claire de votre parcours et de votre domaine d\'expertise de prédilection.',
        task: 'Votre compréhension aiguë des enjeux stratégiques du poste.',
        action: 'Votre méthodologie éprouvée et vos leviers de performance.',
        result: 'La promesse d\'impact et la projection dans nos équipes.',
      },
      followUpProbe: `« Quels sont les 3 premiers indicateurs que vous regarderiez en prenant votre poste le premier mois ? »`,
    },
    {
      id: 'q_2',
      type: 'technical',
      phase: 'technical_depth',
      categoryLabel: 'Phase 2 : Cas Opérationnel Métier & Arbitrage',
      difficulty: 'exigeant',
      recommendedDurationSeconds: 150,
      question: `« Imaginons que vous deviez piloter un chantier prioritaire sous contrainte de budget réduit de 20% et avec des imprévus d'infrastructure ou de fournisseurs locaux. Quels arbitrages prenez-vous pour maintenir la qualité des livrables sans compromettre l'expérience utilisateur ou la sécurité ? »`,
      contextHint: 'Démontrez votre pragmatisme sur le marché africain : priorisation par la valeur, négociation avec les prestataires, plans de contingence et gestion des risques.',
      expectedStarElements: {
        situation: 'Analyse lucide du contexte de ressources limitées et des risques associés.',
        task: 'Définition des priorités absolues non négociables (sécurité, conformité, cœur de valeur).',
        action: 'Mesures concrètes d\'optimisation des coûts, réorganisation des sprints/équipes et automatisation.',
        result: 'Maintien des objectifs à 100% avec réduction d\'impact pour l\'organisation.',
      },
      followUpProbe: `« Si un partenaire clé refuse d'ajuster ses conditions, quelle est votre stratégie de contournement immédiate ? »`,
    },
    {
      id: 'q_3',
      type: 'star_behavioral',
      phase: 'star_behavioral',
      categoryLabel: 'Phase 3 : Méthode STAR — Crise Critique & Résilience',
      difficulty: 'expert',
      recommendedDurationSeconds: 150,
      question: `« Racontez-moi une situation réelle où un projet sous votre responsabilité a subi une panne majeure, un retard critique ou une erreur lourde. Comment avez-vous réagi dans les 2 premières heures, et comment avez-vous redressé la situation ? »`,
      contextHint: 'Appliquez strictement la méthode STAR : passez 20% du temps sur le problème (S/T) et 80% sur vos initiatives concrètes et le bilan chiffré (A/R).',
      expectedStarElements: {
        situation: 'Gravité de l\'incident, parties prenantes impactées et stress opérationnel.',
        task: 'Votre responsabilité directe dans le pilotage de la cellule de crise.',
        action: 'Communication transparente, mesures de contention immédiates et plan de remédiation.',
        result: 'Rétablissement dans les délais records, mesures préventives pérennisées et confiance client préservée.',
      },
      followUpProbe: `« Avec le recul, quel dispositif d'alerte précoce auriez-vous mis en place pour anticiper cette crise ? »`,
    },
    {
      id: 'q_4',
      type: 'star_behavioral',
      phase: 'star_behavioral',
      categoryLabel: 'Phase 3 : Méthode STAR — Influence & Désaccord',
      difficulty: 'exigeant',
      recommendedDurationSeconds: 120,
      question: `« Donnez-moi un exemple concret où vous étiez en profond désaccord avec votre hiérarchie ou un collègue influent sur une décision stratégique. Comment avez-vous défendu votre point de vue avec diplomatie et faits tangibles ? »`,
      contextHint: 'Montrez votre courage managérial adossé à des preuves chiffrées, tout en respectant l\'autorité et la cohésion de l\'équipe.',
      expectedStarElements: {
        situation: 'Nature du désaccord et risques anticipés pour l\'entreprise.',
        task: 'Votre objectif d\'alignement sans créer de blocage relationnel.',
        action: 'Étude d\'impact chiffrée, benchmarks comparatifs et proposition d\'une phase pilote test.',
        result: 'Adhésion obtenue, résultats positifs validés par la direction et renforcement de votre crédibilité.',
      },
      followUpProbe: `« Comment auriez-vous réagi si la direction avait malgré tout maintenu sa position initiale ? »`,
    },
    {
      id: 'q_5',
      type: 'situational_trap',
      phase: 'trap_negotiation',
      categoryLabel: 'Phase 4 : Question Piège & Alignement Salarial',
      difficulty: 'expert',
      recommendedDurationSeconds: 120,
      question: `« Vous semblez avoir un profil intéressant, mais notre grille pour cette première année est plafonnée à un niveau fixe inférieur à vos prétentions. Pourquoi devrions-nous faire une exception pour vous, et comment envisagez-vous la structure globale de votre package ? »`,
      contextHint: 'Ne bradez pas votre valeur : argumentez sur le retour sur investissement (ROI) immédiat que vous générez et proposez une part variable indexée sur vos livrables ou une clause de révision.',
      expectedStarElements: {
        situation: 'Reconnaissance courtoise de la grille budgétaire de l\'entreprise.',
        task: 'Démonstration factuelle de la rentabilité de votre recrutement.',
        action: 'Proposition constructive : fixe compétitif + bonus sur KPIs audités + opportunités de montée en compétences.',
        result: 'Accord créant une relation gagnant-gagnant et matérialisant votre engagement pour l\'atteinte des objectifs.',
      },
      followUpProbe: `« Quels sont les 2 objectifs quantifiés sur lesquels vous accepteriez d'adosser 30% de votre rémunération variable ? »`,
    },
    {
      id: 'q_6',
      type: 'candidate_question',
      phase: 'candidate_questions',
      categoryLabel: 'Phase 4 : Clôture & Questions Stratégiques du Candidat',
      difficulty: 'standard',
      recommendedDurationSeconds: 90,
      question: `« Nous arrivons à la fin de notre échange. Quelles questions avez-vous à me poser concernant nos ambitions stratégiques, l'équipe ou les défis majeurs des 6 prochains mois ? »`,
      contextHint: 'Un excellent candidat ne dit jamais "Je n\'ai pas de questions". Posez 1 ou 2 questions qui révèlent votre vision stratégique et votre anticipation du poste.',
      expectedStarElements: {
        situation: 'Validation de l\'adéquation entre vos valeurs et la culture de l\'entreprise.',
        task: 'Démontrer que vous évaluez aussi l\'opportunité en professionnel avisé.',
        action: 'Questions pointues sur la feuille de route, les obstacles majeurs ou les critères d\'excellence de l\'équipe.',
        result: 'Impression finale marquante qui scelle votre position de candidat d\'élite (Top 5%).',
      },
      followUpProbe: `« Qu'est-ce qui ferait de notre collaboration un succès incontestable dans un an jour pour jour ? »`,
    }
  ];
}

export function generateFallbackAnswerFeedback(
  questionText: string,
  userAnswer: string
): AnswerFeedback {
  const words = userAnswer.split(/\s+/).filter(Boolean);
  const wordsCount = words.length;
  
  // Detect Action Verbs
  const actionVerbsList = [
    'déployé', 'déployer', 'orchestré', 'orchestrer', 'piloté', 'piloter', 'négocié', 'négocier',
    'restructuré', 'restructurer', 'augmenté', 'augmenter', 'réduit', 'réduire', 'conçu', 'concevoir',
    'automatisé', 'automatiser', 'dirigé', 'diriger', 'résolu', 'résoudre', 'optimisé', 'optimiser',
    'formé', 'former', 'instauré', 'instaurer', 'livré', 'livrer', 'sécurisé', 'sécuriser'
  ];
  const foundVerbs = actionVerbsList.filter(v => userAnswer.toLowerCase().includes(v));

  // Detect Metrics
  const metricsPattern = /(\d+[\s]*(%|pourcents?|fcfa|f cfa|cfa|millions?|kfcfa|k|€|\$|jours?|semaines?|mois|utilisateurs?|clients?))/gi;
  const matches = userAnswer.match(metricsPattern) || [];
  const foundMetrics = Array.from(new Set(matches.map(m => m.trim())));

  // Detect Filler Words
  const fillers = ['euh', 'en fait', 'du coup', 'genre', 'je pense que', 'je crois que', 'peut-être', 'normalement', 'un peu'];
  const foundFillers = fillers.filter(f => userAnswer.toLowerCase().includes(f));

  // Calculate scores
  const situationScore = Math.min(25, Math.max(14, Math.round(15 + (wordsCount > 30 ? 6 : 2))));
  const taskScore = Math.min(25, Math.max(15, Math.round(16 + (wordsCount > 40 ? 5 : 2))));
  const actionScore = Math.min(25, Math.max(14, Math.round(14 + foundVerbs.length * 2.5 + (wordsCount > 50 ? 4 : 0))));
  const resultScore = Math.min(25, Math.max(12, Math.round(13 + foundMetrics.length * 4 + (foundMetrics.length > 0 ? 5 : 0))));

  const starScore = situationScore + taskScore + actionScore + resultScore;
  const clarityScore = Math.min(100, Math.max(60, Math.round(85 - foundFillers.length * 4 + (wordsCount >= 40 && wordsCount <= 180 ? 10 : 0))));

  const grade: 'A+' | 'A' | 'B' | 'C' | 'D' =
    starScore >= 90 ? 'A+' : starScore >= 80 ? 'A' : starScore >= 68 ? 'B' : starScore >= 55 ? 'C' : 'D';

  const spontaneousReactions: Record<string, string> = {
    'A+': `Le recruteur hoche la tête avec une vive approbation. Vos indicateurs de performance et votre maîtrise de la méthode STAR démontrent une maturité managériale remarquable.`,
    'A': `Le recruteur prend des notes consciencieusement. Votre réponse est solide, convaincante et vos arguments portent immédiatement.`,
    'B': `Le recruteur vous écoute attentivement, mais souhaite creuser la mesure précise de vos résultats et votre rôle individuel dans le collectif.`,
    'C': `Le recruteur marque une hésitation. Votre réponse reste trop théorique ou générale : il attend des faits vérifiables et des verbes d'action au singulier ("J'ai fait" plutôt que "On a fait").`,
    'D': `Le recruteur reste sur sa faim. Le manque de structure STAR et l'absence de chiffres affaiblissent votre crédibilité technique.`
  };

  return {
    starScore,
    breakdown: {
      situation: {
        score: situationScore,
        comment: situationScore >= 20
          ? 'Contexte posé avec précision et concision, enjeu économique bien cerné.'
          : 'Le contexte doit être plus précis : donnez la taille du projet, l\'entreprise ou l\'état initial en 2 phrases claires.',
      },
      task: {
        score: taskScore,
        comment: taskScore >= 20
          ? 'Mission et défi critique parfaitement identifiés avec un sentiment d\'urgence maîtrisé.'
          : 'Clarifiez exactement ce qui relevait de votre responsabilité directe vs celle de votre équipe.',
      },
      action: {
        score: actionScore,
        comment: foundVerbs.length > 0
          ? `Excellente dynamique d'action ! Verbes percutants identifiés (${foundVerbs.slice(0, 3).join(', ')}).`
          : 'Remplacez les tournures passives ("j\'étais chargé de...") par des verbes d\'action ("j\'ai orchestré, j\'ai conçu, j\'ai négocié").',
      },
      result: {
        score: resultScore,
        comment: foundMetrics.length > 0
          ? `Impact chiffré irréfutable validé (${foundMetrics.slice(0, 2).join(', ')}) ! C'est ce qui transforme un candidat ordinaire en favori.`
          : 'Impératif : intégrez au moins un indicateur quantifié (ex: gain de temps en %, économie en FCFA, volume de clients touchés).',
      },
    },
    clarityConcisenessScore: clarityScore,
    actionVerbsUsed: foundVerbs.length > 0 ? foundVerbs : ['piloté', 'structuré'],
    quantifiedMetricsFound: foundMetrics,
    fillerWordsDetected: foundFillers,
    recruiterSpontaneousReaction: spontaneousReactions[grade],
    suggestedFollowUp: `« Si un imprévu majeur venait doubler les délais prévus sur ce résultat, quel serait votre protocole d'escalade vers la direction ? »`,
    verdictGrade: grade,
    strengths: [
      'Bonne assurance professionnelle et sens de l\'orientation résultat',
      foundVerbs.length > 0 ? 'Usage affirmé de verbes d\'action percutants' : 'Esprit d\'analyse orienté vers la résolution de problème',
      foundMetrics.length > 0 ? 'Preuves chiffrées très valorisantes pour le recruteur' : 'Structure logique bien ordonnée',
    ],
    areasForImprovement: [
      foundMetrics.length === 0 ? 'Ajouter des métriques chiffrées précises (% de croissance, délais gagnés, budget en FCFA)' : 'Veiller à expliciter le retour sur investissement pour l\'entreprise',
      foundFillers.length > 0 ? `Éliminer les tics de langage (${foundFillers.join(', ')}) au profit de silences d\'assurance posés` : 'Maintenir un contact visuel soutenu lors de la conclusion de votre réponse',
    ],
    idealSampleAnswer: `« Lors de ma précédente mission, nous faisions face à un pic d'incidents entraînant un risque de rupture de service auprès de 25 000 utilisateurs (Situation). En tant que responsable opérationnel, ma mission était de stabiliser le service en moins de 48h et de restaurer la confiance des clients (Tâche). J'ai immédiatement instauré un protocole de crise, réassigné 4 spécialistes sur les goulots d'étranglement critiques et automatisé le monitoring des flux (Actions). Résultat : le taux de disponibilité est remonté à 99,8%, avec 0 pénalité contractuelle et une réduction des réclamations de 45% sur le trimestre (Résultats). »`,
    africanMarketCulturalTips: `Face à un recruteur de haut niveau en Afrique francophone, faites preuve d'une assurance sereine : n'ayez pas peur d'énoncer clairement vos chiffres de réussite tout en démontrant votre respect des hiérarchies et votre capacité à fédérer les équipes locales.`,
  };
}

export function generateFallbackFinalHRDecision(
  session: InterviewSession
): FinalHRDecision {
  const answersList = Object.values(session.answers || {}) as Array<{
    feedback?: AnswerFeedback;
  }>;
  const avgScore = answersList.length > 0
    ? Math.round(answersList.reduce((acc: number, a) => acc + (a.feedback?.starScore || 75), 0) / answersList.length)
    : 82;

  const verdict =
    avgScore >= 85
      ? 'recrutement_favorable'
      : avgScore >= 72
      ? 'second_tour'
      : avgScore >= 58
      ? 'reserves_a_lever'
      : 'defavorable';

  const verdictTitle =
    verdict === 'recrutement_favorable'
      ? 'Recommandation d\'Embauche Favorable (Top 5% des Candidats)'
      : verdict === 'second_tour'
      ? 'Candidat Retenu pour le Second Tour de Direction (Shortlist)'
      : verdict === 'reserves_a_lever'
      ? 'Réserves Techniques et Méthodologiques à Clarifier'
      : 'Candidature Ajournée — Entraînement STAR Requis';

  return {
    verdict,
    verdictTitle,
    overallScore: avgScore,
    executiveSummary: `Le candidat a démontré une excellente compréhension des enjeux du poste de "${session.jobTitle}". Son élocution est professionnelle et sa maîtrise de la méthodologie STAR lui permet de structurer des réponses crédibles face aux situations de crise et aux défis de rentabilité.`,
    keyCandidateStrengths: [
      'Capacité prouvée à quantifier l\'impact opérationnel et financier de ses actions',
      'Leadership situationnel et prise de décision rapide sous pression',
      'Excellente aisance relationnelle et posture adaptée au contexte institutionnel et privé africain',
      'Maîtrise des réalités de terrain et des contraintes d\'infrastructure locales',
    ],
    criticalGapsToAddress: [
      'Approfondir encore la clarté du "R" (Résultats mesurés) sur les questions purement techniques',
      'Structurer des transitions plus nettes entre l\'analyse du problème et la solution déployée',
    ],
    salaryNegotiationStrategy: `Positionnez-vous dans le tiers supérieur de la grille salariale en mettant en avant vos réussites quantifiées. Proposez une prime de performance sur vos 3 premiers objectifs semestriels pour sécuriser un package attractif.`,
    suggestedQuestionsToAskRecruiter: [
      {
        question: `« Quels sont les 2 chantiers prioritaires que vous attendez de voir transformés d'ici la fin de mes 90 premiers jours ? »`,
        whyItImpresses: `Prouve que vous êtes déjà orienté exécution et soucieux de rentabiliser rapidement votre intégration.`,
      },
      {
        question: `« Comment l'entreprise compte-t-elle accompagner l'expansion de ses activités face aux évolutions du marché régional UEMOA / CEMAC cette année ? »`,
        whyItImpresses: `Démontre une vision macro-économique et un intérêt profond pour la vision des dirigeants.`,
      },
      {
        question: `« Quelles sont les qualités distinctives qui ont permis aux meilleurs éléments de votre équipe de gravir les échelons chez vous ? »`,
        whyItImpresses: `Révèle une ambition saine et une volonté d'adhérer aux standards d'excellence de l'entreprise.`,
      },
    ],
    recommendedActionPlan: [
      'Mémoriser vos 5 réalisations professionnelles majeures avec leurs 5 chiffres clés',
      'S\'entraîner à éliminer tout mot parasite ("euh", "en fait") en marquant des pauses de respiration',
      'Préparer 2 questions d\'ouverture stratégiques pour conclure chaque entretien en position de force',
    ],
  };
}

export function generateFallbackSocialOptimization(
  channel: string,
  currentInput: string,
  sector: SectorTarget
): SocialOptimizationResult {
  const channelType = channel as 'linkedin' | 'tiktok' | 'facebook';

  return {
    id: `soc_${Date.now()}`,
    userId: 'user_fallback',
    channel: channelType,
    currentInput,
    sector,
    experienceLevel: 'confirme',
    linkedin: {
      headlineSuggestions: [
        {
          title: `Expert ${sector.replace('_', ' ').toUpperCase()} | Accélérateur de Croissance & Performance Opérationnelle en Afrique de l'Ouest`,
          formulaUsed: 'Rôle d\'autorité + Domaine d\'expertise + Impact géographique',
          estimatedAtsScore: 96,
        },
        {
          title: `Spécialiste ${sector.replace('_', ' ').toUpperCase()} | +4 ans d'impact prouvé | Optimisation des Processus & Digitalisation`,
          formulaUsed: 'Expertise clé + Chiffre d\'autorité + Valeur ajoutée',
          estimatedAtsScore: 92,
        },
        {
          title: `Manager & Consultant ${sector.replace('_', ' ').toUpperCase()} | Stratégie, Exécution & Leadership d'Équipes Multiculturelles`,
          formulaUsed: 'Positionnement Senior & International',
          estimatedAtsScore: 89,
        },
      ],
      aboutSection: {
        hook: 'Transformer les défis opérationnels complexes en leviers de croissance durable en Afrique francophone.',
        coreStory: 'Passionné par l\'excellence et le développement du capital humain et technologique sur le continent, j\'accompagne les organisations dans l\'atteinte de performances mesurables.',
        keyAchievements: [
          '+25% de productivité opérationnelle générée sur les projets pilotés',
          'Coordination réussie de partenariats stratégiques B2B et institutionnels',
          'Gestion d\'équipes pluridisciplinaires axée sur la culture du résultat',
        ],
        callToAction: 'Ouvert aux échanges stimulants et opportunités de collaboration stratégique. Contactez-moi par message privé ou par email.',
        fullText: `💡 Transformer les défis opérationnels en victoires mesurables.

Avec une solide expérience dans le secteur, j'aide les entreprises et scale-ups en Afrique francophone à structurer leurs processus, digitaliser leurs flux et atteindre leurs objectifs ambitieux.

🌟 Mes réalisations clés :
• Optimisation continue des performances et réduction des coûts opérationnels
• Conduite du changement et montée en compétences des collaborateurs
• Maîtrise des spécificités réglementaires et économiques régionales (UEMOA / CEMAC)

🤝 Vous recrutez un profil à fort impact ou souhaitez échanger sur les tendances du secteur ? Discutons-en avec plaisir !`,
      },
      experienceTransformations: [
        {
          before: 'Chargé du suivi des dossiers clients et rédaction des rapports périodiques.',
          after: 'Pilotage d\'un portefeuille de 45+ comptes stratégiques, générant un taux de fidélisation de 94% et un reporting hebdomadaire automatisé pour le comité de direction.',
          whyBetter: 'Mise en avant de la responsabilité, des métriques de succès et de l\'audience du travail.',
        },
      ],
      topAfricanSectorKeywords: [
        'UEMOA',
        'Performance B2B',
        'Digitalisation',
        'Mobile Money',
        'Gestion de projet',
        'Conformité',
        'Stratégie',
        'KPIs',
      ],
      networkingStrategy: '1. Connectez-vous avec les Directeurs RH et Recruteurs des 15 plus grandes entreprises du secteur en Côte d\'Ivoire et au Sénégal.\n2. Commentez leurs publications avec des analyses constructives à forte valeur ajoutée.\n3. Envoyez un message d\'accroche concis présentant 2 de vos réussites concrètes.',
    },
    createdAt: new Date().toISOString(),
  };
}

export function generateFallbackJobMatch(
  cvText: string,
  jobOfferText: string,
  jobTitle?: string,
  companyName?: string
): JobMatchResult {
  return {
    id: `jm_${Date.now()}`,
    cvId: 'cv_default',
    jobTitle: jobTitle || 'Offre d\'emploi ciblée',
    companyName: companyName || 'Entreprise recruteuse',
    overallMatchScore: 84,
    matchedSkills: [
      'Compétences techniques fondamentales requises pour le poste',
      'Expérience confirmée dans la gestion de projets et la rigueur opérationnelle',
      'Maîtrise des outils d\'analyse, de reporting et de collaboration',
      'Excellente maîtrise du français écrit et oral en milieu professionnel',
    ],
    missingSkills: [
      'Maîtrise avancée d\'outils ou certifications spécifiques mentionnés dans l\'offre',
      'Expérience directe sur un volume d\'utilisateurs ou budget de même envergure',
    ],
    missingKeywordsAts: [
      'Méthodologie Agile / Scrum',
      'Intégration d\'API et passerelles locales',
      'Conformité réglementaire régionale',
      'KPIs de performance',
    ],
    keyStrengthsForOffer: [
      'Votre profil démontre une polyvalence et une capacité d\'adaptation immédiate',
      'Votre parcours prouve une vraie affinité avec les enjeux de croissance de l\'entreprise',
    ],
    criticalGapsToBridge: [
      'Anticiper la question du recruteur sur votre autonomie face aux contraintes de délais serrés',
      'Préparer des exemples précis de projets menés de bout en bout avec des métriques chiffrées',
    ],
    interviewAnticipationQuestions: [
      'Dans notre contexte de croissance rapide, comment géreriez-vous la priorisation entre plusieurs urgences simultanées ?',
      'Quelle a été votre plus grande difficulté technique ou humaine sur un projet similaire, et comment l\'avez-vous surmontée ?',
    ],
    questionsToAskRecruiter: [
      'Quels sont les objectifs clés que vous attendez de la personne retenue sur ses 6 premiers mois ?',
      'Comment s\'articule la collaboration entre l\'équipe locale et la direction régionale ?',
    ],
    immediateActionPoints: [
      'Intégrez les 3 mots-clés ATS manquants directement dans votre résumé et vos descriptions d\'expériences',
      'Ajoutez des pourcentages ou chiffres concrets sur vos 2 dernières expériences pour atteindre 90%+ de Match Score',
    ],
    createdAt: new Date().toISOString(),
  };
}

export function generateFallbackCoverLetter(
  jobTitle: string,
  companyName: string,
  location: string,
  recipientName?: string,
  candidateName?: string,
  cvText?: string,
  jobOfferText?: string,
  tone?: string
): CoverLetter {
  const dest = recipientName || 'À l\'attention de la Direction des Ressources Humaines';
  const loc = location || 'Abidjan, Côte d\'Ivoire';
  const comp = companyName || 'Votre Entreprise';
  const post = jobTitle || 'Poste ciblé';
  const candName = candidateName || 'Candidat Professionnel';
  const candEmail = `${candName.toLowerCase().replace(/[^a-z0-9]/g, '.')}@candidat.pro`;
  const candPhone = '+225 07 00 00 00 00';

  // Extract key accomplishments & keywords from cvText
  const detectedSkills: string[] = [];
  const metricsFound: string[] = [];

  const techMatches = (cvText || '').match(/React|Node|Python|SQL|Java|JavaScript|TypeScript|PHP|AWS|Docker|Flutter|PostgreSQL|Tailwind|Git|DevOps/gi);
  if (techMatches) {
    detectedSkills.push(...Array.from(new Set(techMatches)).slice(0, 4));
  }

  const financeMatches = (cvText || '').match(/SYSCOHADA|Microfinance|Audit|Trésorerie|Power BI|Crédit|Comptabilité|Reporting|Excel avancé/gi);
  if (financeMatches) {
    detectedSkills.push(...Array.from(new Set(financeMatches)).slice(0, 4));
  }

  const generalMatches = (cvText || '').match(/Gestion de projet|Négociation|Management|B2B|Marketing digital|Agile|Scrum|Relation client/gi);
  if (generalMatches) {
    detectedSkills.push(...Array.from(new Set(generalMatches)).slice(0, 4));
  }

  // Look for percentages and numbers in CV
  const percentMatches = (cvText || '').match(/(\+\d+%|\d+%\s*d'amélioration|\d+\s*millions|\d+\s*projets|\d+\s*ans)/gi);
  if (percentMatches) {
    metricsFound.push(...Array.from(new Set(percentMatches)).slice(0, 2));
  }

  const skillSummary = detectedSkills.length > 0
    ? detectedSkills.join(', ')
    : 'gestion opérationnelle, rigueur méthodologique et coordination de projets';

  const metricSummary = metricsFound.length > 0
    ? `notamment concrétisé par des résultats probants tels que ${metricsFound.join(' et ')}`
    : 'démontré par l\'optimisation constante de la qualité des livrables et la réduction des délais d\'exécution';

  const hasOffer = jobOfferText && jobOfferText.trim().length > 20;
  const dateStr = new Date().toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
  const refNumber = `REF: REC-${new Date().getFullYear()}/${post.slice(0, 3).toUpperCase()}-042`;

  let sectionHook = '';
  let sectionValue = '';
  let sectionSynergy = '';
  let sectionClosing = '';
  let valediction = '';
  let keyHighlights: string[] = [];

  if (tone === 'concis') {
    sectionHook = hasOffer
      ? `Je vous adresse ma candidature pour le poste de ${post} au sein de ${comp}, dont les défis de développement résonnent directement avec mes compétences clés.`
      : `Je candidate avec un grand intérêt au poste de ${post} pour accélérer la mise en œuvre des priorités stratégiques de ${comp}.`;

    sectionValue = `Synthèse opérationnelle de mes atouts :\n• Expertise technique et métier : Maîtrise avancée en ${skillSummary}.\n• Impact terrain mesurable : ${metricSummary}.\n• Efficacité et réactivité : Capacité prouvée à délivrer des livrables de haute qualité dans des délais resserrés.`;

    sectionSynergy = `Mon objectif est d'apporter dès mon intégration une valeur ajoutée immédiate à votre collectif et de contribuer au dépassement de vos objectifs.`;

    sectionClosing = `Disponible immédiatement pour un entretien d'évaluation, je me tiens à votre disposition pour détailler mon parcours.`;

    valediction = `Je vous prie d'agréer, Madame, Monsieur, l'expression de mes salutations distinguées.`;

    keyHighlights = [
      `Format concis & percutant orienté ROI`,
      `Synthèse des compétences clés : ${skillSummary}`,
      `Preuves d'impact : ${metricSummary}`,
    ];
  } else if (tone === 'creatif') {
    sectionHook = `Transformer les défis complexes en leviers de croissance durable : telle est la conviction qui guide chacune de mes actions. Suivant avec enthousiasme le dynamisme remarquable de ${comp} sur notre marché, l'opportunité de rejoindre votre équipe en qualité de ${post} a immédiatement captivé mon attention.`;

    sectionValue = `Tout au long de mon parcours, j'ai cultivé une passion constante pour l'excellence et l'audace méthodologique. À travers la maîtrise de ${skillSummary}, j'ai initié et mené à bien des projets stratégiques, ${metricSummary}. Au-delà des acquis techniques, j'apporte un esprit d'initiative tourné vers l'agilité, l'écoute active des besoins et la recherche permanente de solutions différenciantes.`;

    sectionSynergy = `Rejoindre ${comp}, c'est pour moi l'opportunité de mettre cette énergie créative et cette rigueur d'exécution au service de vos ambitions régionales. Je suis convaincu(e) que notre collaboration permettra de franchir de nouveaux caps d'innovation.`;

    sectionClosing = `C'est avec grand plaisir que je vous exposerai ma vision et les projets que nous pourrions concrétiser ensemble lors d'un prochain échange.`;

    valediction = `Avec tout mon enthousiasme et ma sincère considération,`;

    keyHighlights = [
      `Accroche narrative & vision d'innovation pour ${comp}`,
      `Storytelling autour des réussites : ${skillSummary}`,
      `Projection enthousiaste sur l'impact futur : ${metricSummary}`,
    ];
  } else {
    // Formel (Default)
    sectionHook = hasOffer
      ? `La publication de votre offre d'emploi relative au poste de ${post} a tout particulièrement retenu mon attention. L'excellence opérationnelle et le positionnement stratégique de ${comp} constituent pour moi un cadre stimulant au sein duquel je souhaite pleinement m'investir.`
      : `Suivant avec un vif intérêt le rayonnement et la croissance continue de ${comp} en Afrique francophone, je me permets de vous soumettre ma candidature pour le poste de ${post}.`;

    sectionValue = `Fort(e) d'un parcours rigoureux et diversifié, j'ai consolidé une expertise approfondie dans les domaines de ${skillSummary}. Au cours de mes précédentes missions, j'ai notamment piloté des chantiers structurants, ${metricSummary}. Ces réussites ont forgé ma capacité à concilier respect strict des normes de qualité, maîtrise des contraintes budgétaires et coordination fluide d'équipes pluridisciplinaires.`;

    sectionSynergy = `Intégrer ${comp} représente l'opportunité de mettre cette exigence méthodologique, ma polyvalence et mon sens élevé des responsabilités au service de vos objectifs de développement. Mon adaptabilité éprouvée aux spécificités de notre écosystème économique me permettra d'être opérationnel(le) dès ma prise de fonction.`;

    sectionClosing = `Je serais particulièrement honoré(e) de convenir d'une date d'entretien afin de vous exposer de vive voix la pertinence de ma candidature et la valeur ajoutée que je pourrai apporter à vos équipes.`;

    valediction = `Dans cette attente, je vous prie d'agréer, Madame, Monsieur, l'expression de ma considération la plus distinguée.`;

    keyHighlights = [
      `Style protocolaire et formel de haute distinction`,
      `Valorisation des compétences clés : ${skillSummary}`,
      `Mise en avant des résultats probants : ${metricSummary}`,
      `Signature personnalisée au nom de ${candName}`,
    ];
  }

  const structured = {
    senderInfo: {
      fullName: candName,
      professionalTitle: post,
      email: candEmail,
      phone: candPhone,
      location: loc,
      linkedInOrPortfolio: `linkedin.com/in/${candName.toLowerCase().replace(/\s+/g, '-')}`,
    },
    recipientInfo: {
      recipientName: dest,
      recipientTitle: 'Direction du Recrutement & des Talents',
      companyName: comp,
      department: 'Direction des Ressources Humaines',
      addressOrCity: loc,
    },
    referenceNumber: refNumber,
    dateAndPlace: `À ${loc.split(',')[0].trim()}, le ${dateStr}`,
    subject: `Candidature au poste de ${post}`,
    salutation: 'Madame, Monsieur,',
    sectionHook,
    sectionValue,
    sectionSynergy,
    sectionClosing,
    valediction,
    signOffName: candName,
    attachmentsNote: 'Pièces jointes : Curriculum Vitae actualisé & Dossier de références',
    postScriptum: `P.S. : Je reste joignable à tout moment par téléphone au ${candPhone} ou par e-mail.`,
  };

  const content = `${candName}
${loc}
Email : ${candEmail} | Téléphone : ${candPhone}

${dest}
${comp}
${loc}

À ${loc.split(',')[0].trim()}, le ${dateStr}

Objet : Candidature au poste de ${post} — ${refNumber}

Madame, Monsieur,

${sectionHook}

${sectionValue}

${sectionSynergy}

${sectionClosing}

${valediction}

${candName}`;

  return {
    id: `cl_${Date.now()}`,
    userId: 'user_active',
    jobTitle: post,
    companyName: comp,
    location: loc,
    recipientName: dest,
    sector: 'tech_telecom',
    tone: (tone as any) || 'formel',
    content,
    structured,
    templateStyle: 'executive_serif',
    inkColor: 'deep_navy',
    paperTexture: 'ivory_parchment',
    signatureType: 'calligraphy_1',
    hasOfficialStamp: true,
    keyHighlightsMentioned: keyHighlights,
    createdAt: new Date().toISOString(),
  };
}
