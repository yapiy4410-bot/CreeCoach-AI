import express, { Request, Response } from 'express';
import path from 'path';
import crypto from 'crypto';
import { createServer as createViteServer } from 'vite';
import {
  ai,
  DEFAULT_MODEL,
  FALLBACK_MODELS,
  SYSTEM_AFRICAN_CAREER_COACH,
  callGeminiWithResilience,
  cleanAndParseJson,
} from './server/gemini';
import {
  generateFallbackCVAnalysis,
  generateFallbackInterviewQuestions,
  generateFallbackInterviewPersona,
  generateFallbackAnswerFeedback,
  generateFallbackFinalHRDecision,
  generateFallbackSocialOptimization,
  generateFallbackJobMatch,
  generateFallbackCoverLetter,
} from './server/fallbacks';
import { aiCache } from './server/cache';
import { store } from './server/store';
import { observability } from './server/observability';
import { dbPool } from './server/dbPool';
import {
  CVAnalysis,
  InterviewQuestion,
  InterviewSession,
  RecruiterPersona,
  FinalHRDecision,
  StoredCV,
  AnswerFeedback,
  SocialOptimizationResult,
  JobMatchResult,
  CoverLetter,
  User,
  SectorTarget,
  ExperienceLevel
} from './src/types';

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true, limit: '10mb' }));

  // Observability & Structured Request Logger Middleware
  app.use((req, res, next) => {
    const startTime = Date.now();
    const requestId = `req_${crypto.randomBytes(4).toString('hex')}`;
    res.setHeader('X-Request-Id', requestId);

    res.on('finish', () => {
      const latencyMs = Date.now() - startTime;

      if (req.path.startsWith('/api')) {
        observability.recordRequest({
          timestamp: new Date().toISOString(),
          requestId,
          method: req.method,
          path: req.path,
          statusCode: res.statusCode,
          latencyMs,
          clientCountry: (req.headers['cf-ipcountry'] as string) || 'CI',
          networkType: (req.headers['downlink'] as string) || '4g',
        });
      }
    });

    next();
  });

  // Health check
  app.get('/api/health', (req: Request, res: Response) => {
    res.json({
      status: 'ok',
      timestamp: new Date().toISOString(),
      cache: aiCache.getStats(),
      pool: dbPool.getStats(),
    });
  });

  // ==========================================
  // AUTH & USER ROUTES (Sécurité & Authentification Renforcée)
  // ==========================================
  app.get('/api/v1/auth/check-deleted', (req: Request, res: Response) => {
    const email = (req.query.email as string || '').toLowerCase().trim();
    const userId = (req.query.userId as string || '').trim();
    const isDeleted = store.isDeleted(email, userId);
    res.json({ isDeleted });
  });

  app.get('/api/v1/auth/me', (req: Request, res: Response) => {
    if (!store.currentUser) {
      return res.status(401).json({ error: 'Non authentifié', user: null });
    }
    if (store.isDeleted(store.currentUser.email, store.currentUser.id)) {
      store.currentUser = null;
      return res.status(403).json({
        error: 'Accès refusé : Ce compte a été définitivement supprimé.',
        user: null,
        blocked: true,
      });
    }
    res.json({ user: store.currentUser });
  });

  app.post('/api/v1/auth/login', (req: Request, res: Response) => {
    const { email, password } = req.body;
    if (!email) {
      return res.status(400).json({ error: 'Adresse email obligatoire.' });
    }

    const emailNorm = email.toLowerCase().trim();

    // 1. Check permanent blacklist / deleted accounts registry
    if (store.isDeleted(emailNorm)) {
      return res.status(403).json({
        error: "Accès refusé : Ce compte a été définitivement supprimé par son titulaire. La reconnexion à cet ancien compte est strictement rejetée par le système de sécurité. Pour réaccéder à l'application, vous devez créer un nouveau compte (vous pouvez utiliser votre adresse email).",
        blocked: true,
        isDeletedAccount: true,
      });
    }

    const existing = store.findByEmail(emailNorm);
    if (existing) {
      if (existing.password && password && existing.password !== password) {
        return res.status(401).json({ error: 'Mot de passe incorrect pour ce compte.' });
      }
      store.currentUser = existing.user;
      return res.json({
        token: `jwt_session_${Date.now()}_${existing.user.id}`,
        user: existing.user,
        message: 'Connexion sécurisée réussie',
      });
    }

    return res.status(401).json({
      error: 'Identifiants incorrects ou compte inexistant. Si vous aviez supprimé votre compte, veuillez en créer un nouveau.',
    });
  });

  app.post('/api/v1/auth/register', (req: Request, res: Response) => {
    const {
      name,
      email,
      password,
      city,
      countryFocus,
      currentRole,
      sectorTarget,
      experienceLevel,
      careerGoal,
      phone,
    } = req.body;

    if (!name || !email) {
      return res.status(400).json({ error: 'Le nom et l’adresse email sont obligatoires pour créer votre profil.' });
    }

    const emailNorm = email.toLowerCase().trim();

    try {
      // Create new account (automatically lifts previous deletion for this email)
      const newUser = store.register({
        name,
        email: emailNorm,
        password,
        city,
        countryFocus,
        currentRole,
        sectorTarget,
        experienceLevel,
        careerGoal,
        phone,
      });

      res.json({
        token: `jwt_session_${Date.now()}_${newUser.id}`,
        user: newUser,
        message: 'Votre nouveau compte a été créé et sécurisé avec succès.',
      });
    } catch (err: any) {
      return res.status(400).json({
        error: err.message || "Erreur lors de la création du compte.",
      });
    }
  });

  app.post('/api/v1/auth/unmark-deleted', (req: Request, res: Response) => {
    const { email, userId } = req.body || {};
    store.unmarkDeleted(email, userId);
    res.json({ success: true, message: 'Marqueur de suppression réinitialisé pour la création du nouveau compte.' });
  });

  app.post('/api/v1/auth/logout', (req: Request, res: Response) => {
    store.currentUser = null;
    res.json({ message: 'Déconnexion réussie.' });
  });

  app.post('/api/v1/auth/delete-account', (req: Request, res: Response) => {
    const { userId, email } = req.body || {};
    const effectiveUserId = userId || store.currentUser?.id;
    const effectiveEmail = email || store.currentUser?.email;

    store.purgeUserData(effectiveUserId, effectiveEmail);
    aiCache.clear();

    console.log(`[Account Deletion] Total purge executed and tombstone registered on server for user: ${effectiveUserId} (${effectiveEmail})`);
    res.json({
      success: true,
      message: 'Compte et ensemble des données définitivement supprimés. Reconnexion bloquée.',
    });
  });

  app.put('/api/v1/auth/profile', (req: Request, res: Response) => {
    const updates = req.body as Partial<User>;
    if (!store.currentUser) {
      store.currentUser = store.register(updates);
    } else {
      store.currentUser = { ...store.currentUser, ...updates };
      store.users.set(store.currentUser.email.toLowerCase(), {
        user: store.currentUser,
      });
    }
    res.json({ user: store.currentUser, message: 'Profil mis à jour' });
  });

  // ==========================================
  // CV ANALYSIS & CORRECTION ROUTES
  // ==========================================
  app.get('/api/v1/cv/list', (req: Request, res: Response) => {
    res.json({ cvs: store.cvs });
  });

  app.get('/api/v1/cv/:id', (req: Request, res: Response) => {
    const cv = store.cvs.find(c => c.id === req.params.id);
    if (!cv) {
      return res.status(404).json({ error: 'CV non trouvé' });
    }
    res.json({ cv });
  });

  // Full Analysis with SHA-256 Redis-like Caching
  app.post('/api/v1/cv/analyze', async (req: Request, res: Response) => {
    try {
      const { rawText, fileName, sectorTarget, experienceLevel } = req.body;
      if (!rawText || rawText.trim().length < 20) {
        return res.status(400).json({ error: 'Le contenu du CV est trop court pour être analysé.' });
      }

      const effectiveSector = (sectorTarget || store.currentUser?.sectorTarget || 'tech_telecom') as SectorTarget;
      const effectiveLevel = (experienceLevel || store.currentUser?.experienceLevel || 'junior') as ExperienceLevel;
      const countryFocus = store.currentUser?.countryFocus || 'ci';

      // 1. Calculate Cache Key with SHA-256
      const cacheKey = aiCache.generateHash('cv_analysis', {
        rawText: rawText.trim(),
        sector: effectiveSector,
        level: effectiveLevel,
        country: countryFocus,
      });

      const cachedResult = aiCache.get<CVAnalysis>(cacheKey);
      if (cachedResult) {
        console.log(`[CACHE HIT] Serving CV Analysis from cache: ${cacheKey}`);
        return res.json({ analysis: { ...cachedResult, cached: true } });
      }

      console.log(`[CACHE MISS] Generating new CV Analysis via Gemini...`);

      // 2. Build targeted prompt for African Job Market
      const prompt = `Analyse ce CV pour un poste dans le secteur "${effectiveSector}" avec un niveau d'expérience "${effectiveLevel}" sur le marché de l'emploi en Afrique francophone (focus pays: ${countryFocus}).

Voici le texte extrait du CV :
"""
${rawText}
"""

Fournis une analyse ultra-précise et structurée en JSON selon ce schéma :
{
  "title": "Titre du poste ciblé / résumé",
  "overallScore": number (0 à 100),
  "subScores": {
    "clarity": number (0 à 20),
    "structure": number (0 à 20),
    "impact": number (0 à 20),
    "ats": number (0 à 20),
    "orthography": number (0 à 20)
  },
  "summaryFeedback": "Synthèse critique bienveillante et percutante (2-3 phrases)",
  "keyStrengths": ["force 1", "force 2", "force 3"],
  "criticalWeaknesses": ["faiblesse 1", "faiblesse 2", "faiblesse 3"],
  "lineSuggestions": [
    {
      "id": "sug_1",
      "section": "accroche" | "experience" | "formation" | "competences" | "langues_interets",
      "originalText": "Texte exact ou partiel extrait du CV",
      "improvedText": "Reformulation ultra-impactante avec verbes d'action et métriques",
      "reason": "Explication pédagogique pour les recruteurs africains",
      "impactGain": "+10 pts impact"
    }
  ],
  "marketContext": {
    "recruiterPerception": "Comment un recruteur de grand groupe / PME / scale-up africain perçoit ce profil",
    "localKeywordsMatched": ["mot-clé 1", "mot-clé 2"],
    "suggestedLocalKeywords": ["mot-clé recommandé 1", "mot-clé recommandé 2", "mot-clé recommandé 3"],
    "salaryBracketEstimateFcfa": "Fourchette salariale estimée en FCFA net mensuel pour ce niveau",
    "targetCompaniesExample": ["Entreprise 1", "Entreprise 2", "Entreprise 3"]
  },
  "salaryEvaluation": {
    "min": number (montant minimum net mensuel en FCFA ou devise locale, ex: 650000),
    "median": number (montant médian net mensuel, ex: 950000),
    "max": number (montant maximum net mensuel, ex: 1400000),
    "currency": "FCFA (XOF/XAF)" | "EUR" | "USD",
    "period": "mensuel_net",
    "formattedBracket": "Ex: 650 000 - 1 400 000 FCFA Net / mois",
    "confidenceLevel": "tres_elevee" | "elevee" | "moderee",
    "marketRatingVerdict": "haut_de_fourchette" | "conforme_marche" | "expert_premium" | "debut_de_grille",
    "targetRole": "Intitulé exact et valorisant du poste évalué",
    "experienceSeniority": "Niveau de séniorité exact basé sur le CV (ex: Confirmé - 4 ans d'expérience)",
    "locationContext": "Zone géographique marché (ex: Abidjan / Dakar / UEMOA-CEMAC)",
    "scoreImpactAnalysis": {
      "scoreAchieved": number (note globale /100),
      "impactOnCompensation": "Explication concrète de l'impact direct du score et de la qualité du rendu final sur la valeur marchande du candidat",
      "scoreMultiplierText": "Impact en % sur la négociation face au bas de grille"
    },
    "concreteJustifications": [
      {
        "factor": "Qualité du Rendu & Note Globale",
        "status": "tres_favorable" | "favorable" | "neutre" | "a_renforcer",
        "detail": "Justification honnête, concrète et véridique liée à la structure et aux scores obtenus"
      },
      {
        "factor": "Expertise Métier & Mots-clés Clés",
        "status": "tres_favorable" | "favorable" | "neutre" | "a_renforcer",
        "detail": "Justification basée sur les compétences et outils détectés"
      },
      {
        "factor": "Tension & Dynamique du Marché Local",
        "status": "tres_favorable" | "favorable" | "neutre" | "a_renforcer",
        "detail": "Justification sur la demande réelle des recruteurs dans ce secteur"
      },
      {
        "factor": "Impact Chiffré & Réalisations",
        "status": "tres_favorable" | "favorable" | "neutre" | "a_renforcer",
        "detail": "Justification sur la présence ou le manque de métriques tangibles"
      }
    ],
    "expertAvisAndAttestation": {
      "attestationTitle": "Attestation & Avis Officiel du Jury RH — Valeur Marché Certifiée",
      "verdictRH": "Avis honnête, rigoureux et argumenté du recruteur RH sur ce profil",
      "marketSourceBenchmark": "Baromètre Salarial RH 2025/2026 UEMOA-CEMAC (AfricSearch, Michael Page Africa, Deloitte & Grilles Salariales réelles)",
      "negotiationLever": "Argument clé vérifiable et imparable à avancer en entretien",
      "warningOrPrecaution": "Précision honnête sur le net d'impôt vs brut, 13ème mois, primes et avantages en nature",
      "certifiedDate": "Date de l'analyse"
    },
    "variationsByType": {
      "multinationaleOrOng": "Fourchette réaliste en Multinationale / Grande Banque / ONG internationale",
      "pmeLocaleOrEti": "Fourchette réaliste en PME locale / ETI régionale",
      "startUpScaleUp": "Fourchette réaliste en Start-up / Scale-up tech (+ intéressement)"
    }
  },
  "correctedFullCV": {
    "fullName": "Nom complet du candidat",
    "title": "Titre professionnel valorisant",
    "contactInfo": "Ville, Pays | Téléphone | Email | LinkedIn",
    "summary": "Résumé percutant de 3-4 lignes",
    "experiences": [
      {
        "role": "Intitulé du poste",
        "company": "Nom de l'entreprise",
        "location": "Ville, Pays",
        "period": "Dates",
        "achievements": [
          "Réalisation 1 avec verbe d'action et chiffre",
          "Réalisation 2 avec verbe d'action et métrique"
        ]
      }
    ],
    "education": [
      {
        "degree": "Diplôme",
        "school": "Établissement",
        "year": "Année",
        "details": "Mention ou projet notable"
      }
    ],
    "skills": {
      "technical": ["compétence 1", "compétence 2"],
      "soft": ["soft skill 1", "soft skill 2"],
      "tools": ["outil 1", "outil 2"]
    },
    "languages": ["Français", "Autre langue"]
  }
}`;

      const parsedData = await callGeminiWithResilience<any>({
        prompt,
        systemInstruction: SYSTEM_AFRICAN_CAREER_COACH,
        responseMimeType: 'application/json',
        temperature: 0.3,
        fallbackGenerator: () => generateFallbackCVAnalysis(rawText, effectiveSector, effectiveLevel, countryFocus),
      });

      const fallbackSalary = generateFallbackCVAnalysis(rawText, effectiveSector, effectiveLevel, countryFocus).salaryEvaluation;
      const effectiveSalaryEvaluation = parsedData.salaryEvaluation || parsedData.marketContext?.salaryEvaluation || fallbackSalary;

      const analysis: CVAnalysis = {
        id: `ana_${Date.now()}`,
        cvId: `cv_${Date.now()}`,
        title: parsedData.title || 'Analyse de CV',
        overallScore: Math.min(100, Math.max(0, parsedData.overallScore || 75)),
        subScores: parsedData.subScores || { clarity: 15, structure: 15, impact: 14, ats: 15, orthography: 15 },
        summaryFeedback: parsedData.summaryFeedback || 'Analyse effectuée avec succès.',
        keyStrengths: parsedData.keyStrengths || [],
        criticalWeaknesses: parsedData.criticalWeaknesses || [],
        lineSuggestions: parsedData.lineSuggestions || [],
        marketContext: {
          recruiterPerception: parsedData.marketContext?.recruiterPerception || 'Profil à fort potentiel pour le marché régional.',
          localKeywordsMatched: parsedData.marketContext?.localKeywordsMatched || [],
          suggestedLocalKeywords: parsedData.marketContext?.suggestedLocalKeywords || [],
          salaryBracketEstimateFcfa: effectiveSalaryEvaluation?.formattedBracket || parsedData.marketContext?.salaryBracketEstimateFcfa || '500 000 - 850 000 FCFA',
          targetCompaniesExample: parsedData.marketContext?.targetCompaniesExample || [],
          salaryEvaluation: effectiveSalaryEvaluation,
        },
        salaryEvaluation: effectiveSalaryEvaluation,
        correctedFullCV: parsedData.correctedFullCV || {
          fullName: 'Candidat',
          title: 'Professionnel',
          contactInfo: 'Abidjan, Côte d\'Ivoire',
          summary: '',
          experiences: [],
          education: [],
          skills: { technical: [], soft: [], tools: [] },
          languages: [],
        },
        cached: false,
        createdAt: new Date().toISOString(),
      };

      // Save to cache
      aiCache.set(cacheKey, analysis);

      // Save to store
      const storedCV: any = {
        id: analysis.cvId,
        userId: store.currentUser?.id || 'usr_current',
        fileName: fileName || 'Mon_CV.pdf',
        rawText,
        sectorTarget: effectiveSector,
        experienceLevel: effectiveLevel,
        analysis,
        createdAt: new Date().toISOString(),
      };
      store.cvs.unshift(storedCV);

      res.json({ analysis, cvId: storedCV.id });
    } catch (error: any) {
      console.error('[CV Analysis Error]:', error);
      res.status(500).json({ error: 'Erreur lors de l\'analyse du CV.', details: error.message });
    }
  });

  // Server-Sent Events (SSE) Streaming for CV Analysis
  app.get('/api/v1/cv/stream-analyze', async (req: Request, res: Response) => {
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');

    const rawText = (req.query.rawText as string) || '';
    const sector = ((req.query.sector as string) || 'tech_telecom') as SectorTarget;

    const sendEvent = (event: string, data: any) => {
      res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
    };

    if (!rawText || rawText.length < 20) {
      sendEvent('error', { message: 'Texte de CV insuffisant' });
      return res.end();
    }

    try {
      sendEvent('step', { step: 1, label: 'Extraction et parsing sémantique du document...' });
      await new Promise(r => setTimeout(r, 300));

      sendEvent('step', { step: 2, label: 'Vérification du cache intelligent...' });
      const cacheKey = aiCache.generateHash('cv_analysis', { rawText: rawText.trim(), sector });
      const cached = aiCache.get<CVAnalysis>(cacheKey);

      if (cached) {
        sendEvent('step', { step: 3, label: 'Résultat instantané chargé depuis le cache !' });
        sendEvent('complete', { analysis: { ...cached, cached: true } });
        return res.end();
      }

      sendEvent('step', { step: 3, label: 'Évaluation des mots-clés ATS et normes du marché africain...' });
      sendEvent('step', { step: 4, label: 'Calcul des scores STAR et reformulations ligne par ligne...' });

      // Generate analysis with resilient model fallback
      const fullAnalysis = await callGeminiWithResilience<CVAnalysis>({
        prompt: `Analyse ce CV en profondeur pour le secteur ${sector} sur le marché africain :
"""${rawText}"""
Renvoie un JSON complet avec: title, overallScore, subScores, summaryFeedback, keyStrengths, criticalWeaknesses, lineSuggestions, marketContext, salaryEvaluation, correctedFullCV.`,
        systemInstruction: SYSTEM_AFRICAN_CAREER_COACH,
        responseMimeType: 'application/json',
        fallbackGenerator: () => generateFallbackCVAnalysis(rawText, sector, 'junior', 'ci'),
      });

      if (!fullAnalysis.salaryEvaluation && fullAnalysis.marketContext?.salaryEvaluation) {
        fullAnalysis.salaryEvaluation = fullAnalysis.marketContext.salaryEvaluation;
      }
      if (!fullAnalysis.salaryEvaluation) {
        fullAnalysis.salaryEvaluation = generateFallbackCVAnalysis(rawText, sector, 'junior', 'ci').salaryEvaluation;
      }

      aiCache.set(cacheKey, fullAnalysis);
      sendEvent('complete', { analysis: fullAnalysis });
      res.end();
    } catch (err: any) {
      console.error('[SSE Stream Error]:', err);
      // Fallback directly on error so user is never blocked
      const fallbackAnalysis = generateFallbackCVAnalysis(rawText, sector, 'junior', 'ci');
      sendEvent('complete', { analysis: fallbackAnalysis });
      res.end();
    }
  });

  // ==========================================
  // INTERVIEW SIMULATOR ROUTES
  // ==========================================
  app.post('/api/v1/interview/generate-questions', async (req: Request, res: Response) => {
    try {
      const { jobTitle, sector, experienceLevel, jobOfferText, recruiterTone } = req.body;
      const effectiveTitle = jobTitle || 'Candidat';
      const effectiveSector = (sector || store.currentUser?.sectorTarget || 'tech_telecom') as SectorTarget;
      const effectiveLevel = (experienceLevel || store.currentUser?.experienceLevel || 'junior') as ExperienceLevel;
      const effectiveTone = recruiterTone || 'exigeant_multinationale';

      // Check Cache
      const cacheKey = aiCache.generateHash('interview_questions_v2', {
        jobTitle: effectiveTitle,
        sector: effectiveSector,
        level: effectiveLevel,
        offer: jobOfferText ? jobOfferText.slice(0, 300) : '',
        tone: effectiveTone,
      });

      const cached = aiCache.get<{ questions: InterviewQuestion[]; persona: RecruiterPersona }>(cacheKey);
      if (cached) {
        console.log('[CACHE HIT] Interview questions & persona from cache');
        const session: InterviewSession = {
          id: `int_${Date.now()}`,
          userId: store.currentUser?.id || 'usr_anonymous',
          jobTitle: effectiveTitle,
          sector: effectiveSector,
          experienceLevel: effectiveLevel,
          jobOfferText,
          recruiterTone: effectiveTone,
          recruiterPersona: cached.persona,
          questions: cached.questions,
          answers: {},
          createdAt: new Date().toISOString(),
        };
        store.interviewSessions.unshift(session);
        return res.json({ session, questions: cached.questions, recruiterPersona: cached.persona, cached: true });
      }

      console.log('[CACHE MISS] Generating Authentic Professional Interview with Gemini...');

      const prompt = `Tu es un Directeur du Recrutement / VP Talent Acquisition de premier plan en Afrique francophone.
Construis une simulation d'entretien d'embauche immersive, hautement réaliste, sérieuse, authentique et sans langue de bois pour le poste : "${effectiveTitle}" (Secteur: "${effectiveSector}", Niveau: "${effectiveLevel}", Profil recruteur: "${effectiveTone}").
${jobOfferText ? `Offre d'emploi réelle fournie par le candidat :\n"""${jobOfferText}"""` : ''}

Tu dois générer :
1. "persona" : L'identité complète et authentique du recruteur qui mène l'entretien (Nom francophone/africain réaliste, titre exact, nom d'entreprise prestigieuse réelle ou plausible du secteur en Afrique comme Wave, Orange, Ecobank, CFAO, PwC Africa, Sitarail, etc., style d'entretien).
2. "questions" : Une séquence de 6 questions chronologiques réparties rigoureusement selon les 4 phases réelles d'un grand oral d'embauche :
   - Phase 1 (1 question intro) : "Pitch d'Impact & Trajectoire" (brise-glace pro, trajectoire et raison du choix de l'entreprise).
   - Phase 2 (1 question technique/métier) : "Cas Opérationnel Métier & Arbitrage" (problématique terrain concrète du secteur avec arbitrage sous contrainte réelle : budget, pannes, retards, etc.).
   - Phase 3 (2 questions STAR comportementales) :
     * Question 1 : "Gestion de Crise Critique & Résilience" (incident majeur, stress, délais dépassés).
     * Question 2 : "Influence & Désaccord Stratégique" (négociation avec la hiérarchie ou un client difficile).
   - Phase 4 (2 questions clôture) :
     * Question 1 : "Question Piège & Alignement Salarial" (objection sur le package salarial ou pourquoi choisir ce candidat).
     * Question 2 : "Questions Stratégiques du Candidat" (invitation à poser les questions finales au recruteur).

Chaque question doit inclure :
- "question" : Formulée directement au candidat à la 2e personne du pluriel (« Bonjour... », « Racontez-moi... »).
- "contextHint" : Conseil concret de méthodologie STAR.
- "followUpProbe" : Une question de relance spontanée et acérée du recruteur pour tester si le candidat a vraiment vécu l'expérience.
- "difficulty" : "standard" | "exigeant" | "expert".
- "recommendedDurationSeconds" : 90 à 150.

Format JSON STRICTEMENT attendu :
{
  "persona": {
    "name": "Mme Aïssatou Diallo",
    "role": "Directrice des Ressources Humaines & Talents",
    "company": "Ecobank UEMOA Regional Hub",
    "companyType": "banque_groupe",
    "avatarInitials": "AD",
    "toneDescription": "Rationnelle, exigeante, focalisée sur la méthode STAR et les résultats chiffrés.",
    "interviewingStyle": "Écoute avec acuité, détecte immédiatement les réponses vagues et attend des métriques précises."
  },
  "questions": [
    {
      "id": "q_1",
      "type": "general",
      "phase": "intro",
      "categoryLabel": "Phase 1 : Pitch d'Impact & Trajectoire",
      "question": "Texte complet...",
      "contextHint": "Conseil STAR...",
      "followUpProbe": "Relance acérée...",
      "difficulty": "standard",
      "recommendedDurationSeconds": 120,
      "expectedStarElements": {
        "situation": "Attendu Situation",
        "task": "Attendu Tâche",
        "action": "Attendu Action",
        "result": "Attendu Résultat"
      }
    }
  ]
}`;

      const generatedData = await callGeminiWithResilience<{ persona: RecruiterPersona; questions: InterviewQuestion[] }>({
        prompt,
        systemInstruction: SYSTEM_AFRICAN_CAREER_COACH,
        responseMimeType: 'application/json',
        temperature: 0.35,
        fallbackGenerator: () => {
          const { persona } = generateFallbackInterviewPersona(effectiveSector, effectiveTone);
          const questions = generateFallbackInterviewQuestions(effectiveTitle, effectiveSector, effectiveLevel, effectiveTone);
          return { persona, questions };
        },
      });

      aiCache.set(cacheKey, generatedData);

      const session: InterviewSession = {
        id: `int_${Date.now()}`,
        userId: store.currentUser?.id || 'usr_current',
        jobTitle: effectiveTitle,
        sector: effectiveSector,
        experienceLevel: effectiveLevel,
        jobOfferText,
        recruiterTone: effectiveTone,
        recruiterPersona: generatedData.persona,
        questions: generatedData.questions,
        answers: {},
        createdAt: new Date().toISOString(),
      };
      store.interviewSessions.unshift(session);

      res.json({ session, questions: generatedData.questions, recruiterPersona: generatedData.persona, cached: false });
    } catch (error: any) {
      console.error('[Interview Questions Error]:', error);
      res.status(500).json({ error: 'Erreur lors de la génération des questions', details: error.message });
    }
  });

  // Evaluate Answer with deep STAR metrics, action verbs, quantified proofs and recruiter live reactions
  app.post('/api/v1/interview/evaluate-answer', async (req: Request, res: Response) => {
    try {
      const { sessionId, questionId, questionText, questionType, userAnswer, jobTitle, sector, recruiterPersona } = req.body;
      if (!userAnswer || userAnswer.trim().length < 5) {
        return res.status(400).json({ error: 'Votre réponse est trop brève pour être évaluée.' });
      }

      const cacheKey = aiCache.generateHash('interview_feedback_v2', {
        questionText,
        userAnswer: userAnswer.trim(),
        jobTitle,
        sector,
      });

      const cached = aiCache.get<AnswerFeedback>(cacheKey);
      if (cached) {
        return res.json({ feedback: cached, cached: true });
      }

      const prompt = `Tu es un jury d'entretien d'embauche de haut niveau (RH & Dirigeants) évaluant un candidat pour le poste de "${jobTitle || 'Professionnel'}" (Secteur: "${sector || 'Général'}").
${recruiterPersona ? `Tu incarnes la posture de : ${recruiterPersona.name}, ${recruiterPersona.role} chez ${recruiterPersona.company}.` : ''}

QUESTION POSÉE : "${questionText}" (Type: ${questionType})
RÉPONSE ORALE/ÉCRITE DU CANDIDAT :
"""${userAnswer}"""

Analyse la réponse avec une exigence professionnelle totale selon la méthodologie STAR :
1. "starScore" (0-100) : note globale rigoureuse.
2. "breakdown" :
   - situation (0-25) : Le contexte initial, le cadre et l'enjeu sont-ils posés clairement sans digression ?
   - task (0-25) : La mission précise du candidat et le défi personnel à relever sont-ils bien délimités ?
   - action (0-25) : Le candidat a-t-il employé des verbes d'action au "Je" montrant son leadership, sa méthode et son autonomie ?
   - result (0-25) : Le candidat fournit-il des PREUVES CHIFFRÉES (pourcentages, délais, FCFA, volume, satisfaction) ? Si AUCUN chiffre n'est fourni, plafonne cette note à 15/25 max.
3. "actionVerbsUsed" : Liste des verbes d'action forts trouvés dans la réponse (ex: Déployé, Négocié, Restructuré, Piloté, Résolu).
4. "quantifiedMetricsFound" : Liste des données chiffrées identifiées (ex: +25%, 3 semaines, 4 millions FCFA, 50 clients).
5. "fillerWordsDetected" : Tics de langage détectés s'il y en a (ex: "euh", "en fait", "du coup", "je pense que", "un peu").
6. "recruiterSpontaneousReaction" : La réaction spontanée, humaine et authentique du recruteur qui écoute la réponse (ex: "Le recruteur hoche la tête avec intérêt devant vos métriques, mais note que vous n'avez pas précisé le budget alloué.").
7. "suggestedFollowUp" : La question de relance directe et acérée que le recruteur pose immédiatement pour creuser un point d'ombre.
8. "idealSampleAnswer" : La réponse modèle concrète, magistrale et percutante (100-150 mots) qu'un candidat du Top 1% aurait formulée avec la méthode STAR et des chiffres.
9. "africanMarketCulturalTips" : Conseil pragmatique sur l'attitude, l'éloquence ou les usages en Afrique francophone.
10. "verdictGrade" : "A+" | "A" | "B" | "C" | "D".

Format JSON STRICTEMENT attendu :
{
  "starScore": 84,
  "breakdown": {
    "situation": { "score": 21, "comment": "..." },
    "task": { "score": 22, "comment": "..." },
    "action": { "score": 20, "comment": "..." },
    "result": { "score": 21, "comment": "..." }
  },
  "clarityConcisenessScore": 86,
  "actionVerbsUsed": ["piloté", "négocié", "déployé"],
  "quantifiedMetricsFound": ["+35%", "2 semaines"],
  "fillerWordsDetected": [],
  "recruiterSpontaneousReaction": "...",
  "suggestedFollowUp": "...",
  "strengths": ["...", "..."],
  "areasForImprovement": ["...", "..."],
  "idealSampleAnswer": "...",
  "africanMarketCulturalTips": "...",
  "verdictGrade": "A"
}`;

      const feedback = await callGeminiWithResilience<AnswerFeedback>({
        prompt,
        systemInstruction: SYSTEM_AFRICAN_CAREER_COACH,
        responseMimeType: 'application/json',
        temperature: 0.3,
        fallbackGenerator: () => generateFallbackAnswerFeedback(questionText, userAnswer),
      });

      aiCache.set(cacheKey, feedback);

      // If sessionId provided, update session in store
      if (sessionId) {
        const session = store.interviewSessions.find(s => s.id === sessionId);
        if (session) {
          session.answers[questionId] = {
            questionId,
            question: session.questions.find(q => q.id === questionId) || {
              id: questionId,
              type: questionType || 'general',
              phase: 'intro',
              categoryLabel: 'Question',
              question: questionText,
              contextHint: ''
            },
            userAnswer,
            feedback,
            answeredAt: new Date().toISOString(),
          };
        }
      }

      res.json({ feedback, cached: false });
    } catch (error: any) {
      console.error('[Interview Evaluation Error]:', error);
      res.status(500).json({ error: 'Erreur lors de l\'évaluation de la réponse', details: error.message });
    }
  });

  // Evaluate Follow-up response (when candidate answers the recruiter's follow-up probe)
  app.post('/api/v1/interview/evaluate-follow-up', async (req: Request, res: Response) => {
    try {
      const { sessionId, questionId, followUpQuestion, followUpAnswer } = req.body;
      if (!followUpAnswer || followUpAnswer.trim().length < 5) {
        return res.status(400).json({ error: 'Réponse de relance trop brève.' });
      }

      const prompt = `Le recruteur a posé cette relance lors d'un entretien :
« ${followUpQuestion} »

Le candidat répond :
« ${followUpAnswer} »

Donne un retour d'impact court (2-3 phrases) en JSON :
{
  "comment": "Analyse de la pertinence de la relance",
  "bonusPoints": number (0 à 10 points bonus accordés sur la maîtrise),
  "recruiterAppreciation": "Commentaire de clôture du recruteur"
}`;

      const evalFollowUp = await callGeminiWithResilience<any>({
        prompt,
        systemInstruction: SYSTEM_AFRICAN_CAREER_COACH,
        responseMimeType: 'application/json',
        temperature: 0.3,
        fallbackGenerator: () => ({
          comment: 'Vous avez su apporter des précisions opérationnelles sans paniquer.',
          bonusPoints: 6,
          recruiterAppreciation: 'Le recruteur apprécie votre réactivité et valide votre maîtrise du sujet.'
        }),
      });

      if (sessionId) {
        const session = store.interviewSessions.find(s => s.id === sessionId);
        if (session && session.answers[questionId]) {
          session.answers[questionId].followUpAnswer = followUpAnswer;
          session.answers[questionId].followUpFeedback = evalFollowUp.recruiterAppreciation;
          if (session.answers[questionId].feedback) {
            session.answers[questionId].feedback!.starScore = Math.min(100, session.answers[questionId].feedback!.starScore + (evalFollowUp.bonusPoints || 4));
          }
        }
      }

      res.json({ result: evalFollowUp });
    } catch (error: any) {
      res.status(500).json({ error: 'Erreur lors de l\'évaluation de la relance', details: error.message });
    }
  });

  // Complete session & Generate Full HR Committee Boardroom Debrief
  app.post('/api/v1/interview/complete-session', async (req: Request, res: Response) => {
    try {
      const { sessionId } = req.body;
      const session = store.interviewSessions.find(s => s.id === sessionId);
      if (!session) {
        return res.status(404).json({ error: 'Session introuvable' });
      }

      const answersArray = Object.values(session.answers || {});
      const avgScore = answersArray.length > 0
        ? Math.round(answersArray.reduce((acc, a) => acc + (a.feedback?.starScore || 75), 0) / answersArray.length)
        : 80;

      session.overallScore = avgScore;
      session.completedAt = new Date().toISOString();

      // Generate Final HR Decision
      const prompt = `Tu es le président du Comité de Recrutement.
Fais le débriefing exécutif officiel de la simulation d'entretien d'embauche pour le candidat au poste de "${session.jobTitle}" (Secteur: "${session.sector}", Niveau: "${session.experienceLevel}").
Score moyen STAR obtenu : ${avgScore}/100 sur ${answersArray.length} questions.

Génère en JSON :
{
  "verdict": "recrutement_favorable" | "second_tour" | "reserves_a_lever" | "defavorable",
  "verdictTitle": "Titre officiel du verdict (ex: Recommandation d'Embauche Favorable - Top 5%)",
  "overallScore": ${avgScore},
  "executiveSummary": "Synthèse globale d'évaluation en 3-4 phrases percutantes sur le candidat",
  "keyCandidateStrengths": ["Force 1", "Force 2", "Force 3"],
  "criticalGapsToAddress": ["Point d'amélioration 1", "Point d'amélioration 2"],
  "salaryNegotiationStrategy": "Conseil tactique pour négocier son salaire et son package en position de force",
  "suggestedQuestionsToAskRecruiter": [
    { "question": "Question 1 à poser au recruteur", "whyItImpresses": "Pourquoi cette question fait la différence" },
    { "question": "Question 2 à poser au recruteur", "whyItImpresses": "Pourquoi cette question fait la différence" },
    { "question": "Question 3 à poser au recruteur", "whyItImpresses": "Pourquoi cette question fait la différence" }
  ],
  "recommendedActionPlan": ["Action 1", "Action 2", "Action 3"]
}`;

      const finalDecision = await callGeminiWithResilience<FinalHRDecision>({
        prompt,
        systemInstruction: SYSTEM_AFRICAN_CAREER_COACH,
        responseMimeType: 'application/json',
        temperature: 0.3,
        fallbackGenerator: () => generateFallbackFinalHRDecision(session),
      });

      session.finalDecision = finalDecision;

      res.json({ session, finalDecision, message: 'Entretien clôturé avec le rapport du comité de recrutement.' });
    } catch (error: any) {
      console.error('[Complete Session Error]:', error);
      res.status(500).json({ error: 'Erreur lors de la clôture de la session', details: error.message });
    }
  });

  // ==========================================
  // SOCIAL MEDIA OPTIMIZERS (LinkedIn, TikTok, Facebook)
  // ==========================================
  app.post('/api/v1/social/analyze', async (req: Request, res: Response) => {
    try {
      const { channel, currentInput, sector, experienceLevel } = req.body;
      if (!currentInput || currentInput.trim().length < 10) {
        return res.status(400).json({ error: 'Veuillez saisir votre profil ou vos informations actuelles.' });
      }

      const effectiveChannel = channel || 'linkedin';
      const effectiveSector = (sector || store.currentUser?.sectorTarget || 'tech_telecom') as SectorTarget;
      const effectiveLevel = (experienceLevel || store.currentUser?.experienceLevel || 'junior') as ExperienceLevel;

      const cacheKey = aiCache.generateHash(`social_${effectiveChannel}`, {
        input: currentInput.trim(),
        sector: effectiveSector,
        level: effectiveLevel,
      });

      const cached = aiCache.get<SocialOptimizationResult>(cacheKey);
      if (cached) {
        return res.json({ result: cached, cached: true });
      }

      let prompt = '';
      if (effectiveChannel === 'linkedin') {
        prompt = `Optimise ce profil LinkedIn pour le marché de l'emploi en Afrique francophone (Secteur: ${effectiveSector}, Niveau: ${effectiveLevel}).
Contenu actuel fourni :
"""${currentInput}"""

Génère en JSON :
{
  "headlineSuggestions": [
    { "title": "Titre accrocheur 1 avec mots-clés", "formulaUsed": "Formule (Rôle + Spécialité + Impact/Métriques)", "estimatedAtsScore": 95 },
    { "title": "Titre accrocheur 2", "formulaUsed": "Formule orientée Résultats", "estimatedAtsScore": 92 },
    { "title": "Titre accrocheur 3", "formulaUsed": "Formule International / Panafricain", "estimatedAtsScore": 89 }
  ],
  "aboutSection": {
    "hook": "Phrase d'ouverture captivante (1-2 lignes)",
    "coreStory": "Parcours et passion résumés avec autorité",
    "keyAchievements": ["Réalisation chiffrée 1", "Réalisation chiffrée 2", "Réalisation chiffrée 3"],
    "callToAction": "Appel à l'action pour opportunités ou collaboration",
    "fullText": "Texte complet prêt à copier-coller avec emojis professionnels discrets et sauts de ligne soignés"
  },
  "experienceTransformations": [
    {
      "before": "Texte d'expérience mou/passif",
      "after": "Texte reformulé avec verbes d'action et métriques",
      "whyBetter": "Raison pour laquelle les recruteurs réagissent mieux"
    }
  ],
  "topAfricanSectorKeywords": ["mot1", "mot2", "mot3", "mot4", "mot5", "mot6", "mot7", "mot8"],
  "networkingStrategy": "Plan d'action en 3 étapes pour entrer en contact avec les décideurs RH en Côte d'Ivoire / Sénégal / Cameroun"
}`;
      } else if (effectiveChannel === 'tiktok') {
        prompt = `Conçois une stratégie de Personal Branding et d'optimisation TikTok Carrière pour se démarquer auprès des recruteurs et entreprises en Afrique francophone (Secteur: ${effectiveSector}, Niveau: ${effectiveLevel}).
Contenu / Profil actuel :
"""${currentInput}"""

Génère en JSON :
{
  "bioTemplate": {
    "hookLine": "Bio percutante en 1 phrase (max 80 char)",
    "credibilityProof": "Preuve de compétence",
    "ctaLink": "Appel à l'action vers CV / LinkedIn"
  },
  "contentPillars": [
    { "title": "Pilier 1", "description": "Explication du thème", "targetAudience": "Cible" },
    { "title": "Pilier 2", "description": "Explication du thème", "targetAudience": "Cible" },
    { "title": "Pilier 3", "description": "Explication du thème", "targetAudience": "Cible" }
  ],
  "videoHooksAndScripts": [
    {
      "hook": "Accroche visuelle / verbale des 3 premières secondes",
      "scriptOutline": "Déroulé de la vidéo en 45 secondes",
      "visualAction": "Ce qu'il faut montrer à l'écran",
      "callToAction": "Phrase de fin pour susciter les commentaires",
      "recommendedHashtags": ["#recrutementci", "#techafrica", "#astucecarriere", "#emploi"]
    },
    {
      "hook": "Accroche 2",
      "scriptOutline": "Déroulé",
      "visualAction": "Action",
      "callToAction": "CTA",
      "recommendedHashtags": ["#africatech", "#jobdakar"]
    }
  ],
  "personalBrandingTips": [
    "Conseil posture 1",
    "Conseil éclairage/format 2",
    "Conseil conversion en opportunité réelle 3"
  ]
}`;
      } else {
        // Facebook
        prompt = `Crée une stratégie d'optimisation et un modèle de publication de recherche d'emploi à fort impact sur Facebook (très puissant pour le recrutement local en Afrique francophone, groupes pros, réseau élargi) pour le secteur ${effectiveSector} (Niveau: ${effectiveLevel}).
Profil / Informations :
"""${currentInput}"""

Génère en JSON :
{
  "profileIntro": "Intro de biographie Facebook professionnelle et soignée (max 100 char)",
  "jobHuntingPostTemplate": {
    "title": "Titre du post de recherche d'opportunité",
    "body": "Texte complet structuré avec accroche, parcours, compétences clés, disponibilité, et demande de partage bienveillante",
    "formattingTips": "Conseil d'accompagnement (ex: photo professionnelle, visuel de synthèse)",
    "bestTimeToPost": "Meilleurs créneaux de publication en Afrique de l'Ouest et Centrale"
  },
  "recommendedGroupsToJoin": [
    { "groupType": "Groupes d'offres d'emploi locaux (ex: Emploi Côte d'Ivoire, Recrutement Dakar)", "howToEngage": "Comment poster sans passer pour un spammeur" },
    { "groupType": "Groupes sectoriels et alumni", "howToEngage": "Comment apporter de la valeur avant de demander" }
  ],
  "reputationAndSecurityAdvice": [
    "Conseil sur les paramètres de confidentialité",
    "Précautions contre les faux recruteurs et arnaques de frais de dossier fréquentes sur Facebook"
  ]
}`;
      }

      const parsed = await callGeminiWithResilience<any>({
        prompt,
        systemInstruction: SYSTEM_AFRICAN_CAREER_COACH,
        responseMimeType: 'application/json',
        temperature: 0.3,
        fallbackGenerator: () => generateFallbackSocialOptimization(effectiveChannel, currentInput, effectiveSector),
      });

      const result: SocialOptimizationResult = {
        id: `soc_${Date.now()}`,
        userId: store.currentUser?.id || 'usr_current',
        channel: effectiveChannel,
        currentInput,
        sector: effectiveSector,
        experienceLevel: effectiveLevel,
        linkedin: effectiveChannel === 'linkedin' ? (parsed.linkedin || parsed) : undefined,
        tiktok: effectiveChannel === 'tiktok' ? (parsed.tiktok || parsed) : undefined,
        facebook: effectiveChannel === 'facebook' ? (parsed.facebook || parsed) : undefined,
        createdAt: new Date().toISOString(),
      };

      aiCache.set(cacheKey, result);
      store.socialOptimizations.unshift(result);

      res.json({ result, cached: false });
    } catch (error: any) {
      console.error('[Social Optimization Error]:', error);
      res.status(500).json({ error: 'Erreur lors de l\'optimisation sociale', details: error.message });
    }
  });

  // ==========================================
  // JOB MATCH SCORE (CV vs Offre d'Emploi)
  // ==========================================
  app.post('/api/v1/job-match/analyze', async (req: Request, res: Response) => {
    try {
      const { cvId, cvText, jobOfferText, jobTitle, companyName } = req.body;
      let textToMatch = cvText;

      if (!textToMatch && cvId) {
        const found = store.cvs.find(c => c.id === cvId);
        if (found) textToMatch = found.rawText;
      }

      if (!textToMatch || !jobOfferText || jobOfferText.trim().length < 20) {
        return res.status(400).json({ error: 'Veuillez fournir le texte du CV et l\'offre d\'emploi complète.' });
      }

      const cacheKey = aiCache.generateHash('job_match', {
        cv: textToMatch.slice(0, 500),
        offer: jobOfferText.slice(0, 500),
      });

      const cached = aiCache.get<JobMatchResult>(cacheKey);
      if (cached) {
        return res.json({ match: cached, cached: true });
      }

      const prompt = `Calcule le score de correspondance précis (Match Score) entre ce CV et cette offre d'emploi sur le marché africain :

CV DU CANDIDAT :
"""${textToMatch}"""

OFFRE D'EMPLOI :
"""${jobOfferText}"""

Renvoie un JSON complet avec :
{
  "jobTitle": "Titre du poste détecté ou spécifié",
  "companyName": "Entreprise détectée",
  "overallMatchScore": number (0 à 100),
  "matchedSkills": ["Compétence matchée 1", "Compétence matchée 2", "Compétence matchée 3"],
  "missingSkills": ["Compétence manquante ou peu claire 1", "Compétence manquante 2"],
  "missingKeywordsAts": ["Mot-clé ATS manquant 1", "Mot-clé ATS manquant 2"],
  "keyStrengthsForOffer": ["Point fort majeur pour cette offre 1", "Point fort 2"],
  "criticalGapsToBridge": ["Écart critique à justifier en entretien 1", "Écart 2"],
  "interviewAnticipationQuestions": [
    "Question pointue probable du recruteur sur un point faible du CV face à l'offre",
    "Deuxième question piège probable"
  ],
  "questionsToAskRecruiter": [
    "Question stratégique à poser au recruteur en fin d'entretien",
    "Deuxième question pertinente"
  ],
  "immediateActionPoints": [
    "Action 1 pour ajuster le CV et monter à 90%+",
    "Action 2 pour la préparation de l'entretien"
  ]
}`;

      const parsed = await callGeminiWithResilience<any>({
        prompt,
        systemInstruction: SYSTEM_AFRICAN_CAREER_COACH,
        responseMimeType: 'application/json',
        temperature: 0.3,
        fallbackGenerator: () => generateFallbackJobMatch(textToMatch, jobOfferText, jobTitle, companyName),
      });

      const matchResult: JobMatchResult = {
        id: `jm_${Date.now()}`,
        cvId: cvId || 'cv_custom',
        jobTitle: parsed.jobTitle || jobTitle || 'Offre d\'emploi',
        companyName: parsed.companyName || companyName || 'Entreprise',
        overallMatchScore: Math.min(100, Math.max(0, parsed.overallMatchScore || 75)),
        matchedSkills: parsed.matchedSkills || [],
        missingSkills: parsed.missingSkills || [],
        missingKeywordsAts: parsed.missingKeywordsAts || [],
        keyStrengthsForOffer: parsed.keyStrengthsForOffer || [],
        criticalGapsToBridge: parsed.criticalGapsToBridge || [],
        interviewAnticipationQuestions: parsed.interviewAnticipationQuestions || [],
        questionsToAskRecruiter: parsed.questionsToAskRecruiter || [],
        immediateActionPoints: parsed.immediateActionPoints || [],
        createdAt: new Date().toISOString(),
      };

      aiCache.set(cacheKey, matchResult);
      store.jobMatches.unshift(matchResult);

      res.json({ match: matchResult, cached: false });
    } catch (error: any) {
      console.error('[Job Match Error]:', error);
      res.status(500).json({ error: 'Erreur lors du calcul du score de correspondance', details: error.message });
    }
  });

  // ==========================================
  // COVER LETTER GENERATOR
  // ==========================================
  app.post('/api/v1/cover-letter/generate', async (req: Request, res: Response) => {
    try {
      const {
        cvText,
        jobOfferText,
        jobTitle,
        companyName,
        location,
        tone,
        recipientName,
        candidateName,
        candidateEmail,
        candidatePhone,
      } = req.body;
      const effectiveTone = tone || 'impact_resultats';
      const effectiveCandidateName = candidateName || store.currentUser?.name || 'Candidat';
      const effectiveLocation =
        location ||
        (store.currentUser?.countryFocus === 'sn' ? 'Dakar, Sénégal' : "Abidjan, Côte d'Ivoire");
      const effectiveCvText = cvText || store.cvs[0]?.rawText || '';
      const effectiveJobOffer = jobOfferText || '';

      const cacheKey = aiCache.generateHash('cover_letter_v2', {
        cv: effectiveCvText.trim(),
        offer: effectiveJobOffer.trim(),
        title: jobTitle,
        company: companyName,
        tone: effectiveTone,
        candidate: effectiveCandidateName,
      });

      const cached = aiCache.get<CoverLetter>(cacheKey);
      if (cached) {
        return res.json({ letter: cached, cached: true });
      }

      let toneInstruction = '';
      if (effectiveTone === 'concis') {
        toneInstruction = `TONALITÉ : CONCISE & DIRECTE (EXECUTIVE SUMMARY)
- Rédige une lettre courte, percutante et dense (environ 200 à 250 mots maximum).
- Va droit à l'essentiel : accroche directe, puces ou paragraphes très courts résumant l'impact chiffré et la disponibilité opérationnelle immédiate, proposition rapide d'entretien.`;
      } else if (effectiveTone === 'creatif') {
        toneInstruction = `TONALITÉ : CRÉATIVE & STORYTELLING
- Style dynamique, inspirant et original avec une accroche narrative captivante.
- Met en valeur la vision, la passion, l'audace et la force d'innovation du candidat tout en ancrant chaque argument dans des réussites réelles.`;
      } else {
        toneInstruction = `TONALITÉ : FORMELLE & PROTOCOLAIRE
- Style très soigné, respectueux des hiérarchies et codes protocolaires francophones et africains (banques, institutions, grands groupes).
- Vocabulaire soutenu, tournures élégantes, rigueur et formules de déférence traditionnelles irréprochables.`;
      }

      const prompt = `Tu es le meilleur expert RH et maître rédacteur de lettres de motivation pour le marché d'Afrique francophone.
Rédige une lettre de motivation d'un niveau d'excellence absolue, RÉALISTE, AUTHENTIQUE ET COMME SI ELLE AVAIT ÉTÉ ÉCRITE PAR UN CANDIDAT D'ÉLITE.

INFORMATIONS REÇUES :
- Candidat : ${effectiveCandidateName}
- Coordonnées candidat : ${candidateEmail || store.currentUser?.email || 'Email professionnel'} | ${candidatePhone || store.currentUser?.phone || '+225 07 00 00 00 00'}
- Ville / Pays de candidature : ${effectiveLocation}
- Poste visé : ${jobTitle || 'Poste ciblé'}
- Entreprise cible : ${companyName || "L'entreprise"}
- Destinataire : ${recipientName || 'La Direction des Ressources Humaines'}
- Tonalité sélectionnée : ${effectiveTone}

CALIBRAGE DU TON :
${toneInstruction}

CV DU CANDIDAT (Utilise impérativement les vraies compétences, technologies, réalisations et chiffres concrets de ce CV) :
"""${effectiveCvText || 'Profil avec expérience en gestion, technique et rigueur opérationnelle.'}"""

OFFRE D'EMPLOI / ANNONCE CIBLÉE (Réponds directement aux exigences, besoins, missions et mots-clés de cette offre) :
"""${effectiveJobOffer || 'Recherche d\'un talent opérationnel capable d\'apporter des résultats mesurables et de s\'adapter rapidement.'}"""

DIRECTIVES STRICTES DE RÉDACTION :
1. RÈGLE D'OR : La lettre doit intégrer les éléments CONCRETS du CV (projets menés, outils maîtrisés, pourcentages d'amélioration, volumes gérés) et faire le lien direct avec les besoins de l'offre d'emploi.
2. INTERDICTION FORMELLE d'utiliser des modèles à trous ou des crochets comme "[Votre Nom]", "[Entreprise]", "[X années]" ou des formules creuses.
3. Rédige une lettre complète, élégante, percutante et d'une fluidité irréprochable.

Renvoie un JSON strictement valide avec cette structure exacte :
{
  "structured": {
    "senderInfo": {
      "fullName": "${effectiveCandidateName}",
      "professionalTitle": "${jobTitle || 'Professionnel'}",
      "email": "${candidateEmail || store.currentUser?.email || 'email@pro.com'}",
      "phone": "${candidatePhone || store.currentUser?.phone || '+225 07 00 00 00 00'}",
      "location": "${effectiveLocation}",
      "linkedInOrPortfolio": "linkedin.com/in/${effectiveCandidateName.toLowerCase().replace(/\\s+/g, '-')}"
    },
    "recipientInfo": {
      "recipientName": "${recipientName || 'Direction des Ressources Humaines'}",
      "recipientTitle": "Direction du Recrutement",
      "companyName": "${companyName || 'Entreprise Cible'}",
      "department": "Direction Générale / DRH",
      "addressOrCity": "${effectiveLocation}"
    },
    "referenceNumber": "REF: REC-${new Date().getFullYear()}/${(jobTitle || 'CAND').slice(0, 3).toUpperCase()}-042",
    "dateAndPlace": "À ${effectiveLocation.split(',')[0].trim()}, le ${new Date().toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}",
    "subject": "Candidature au poste de ${jobTitle || 'Poste visé'}",
    "salutation": "Madame, Monsieur,",
    "sectionHook": "Paragraphe d'accroche valorisant l'entreprise ${companyName} et la compréhension précise de ses défis.",
    "sectionValue": "Paragraphe de preuve et de valeur ajoutée démontrant l'impact du candidat via des chiffres et réalisations clés de son CV.",
    "sectionSynergy": "Paragraphe de synergie et projection commune sur les objectifs et la culture d'entreprise.",
    "sectionClosing": "Paragraphe de clôture enthousiaste proposant un entretien.",
    "valediction": "Formule de politesse officielle soignée sans faute de protocole.",
    "signOffName": "${effectiveCandidateName}",
    "attachmentsNote": "Pièces jointes : Curriculum Vitae actualisé & Dossier de références",
    "postScriptum": "P.S. : Mention d'un atout immédiat ou disponibilité immédiate."
  },
  "content": "Texte intégral et complet de la lettre de motivation mis en page avec en-têtes, objet, salutation, corps et signature",
  "keyHighlightsMentioned": ["Élément concret 1 du CV valorisé", "Compétence clé 2 alignée sur l'offre", "Atout 3"]
}`;

      const parsed = await callGeminiWithResilience<any>({
        prompt,
        systemInstruction: SYSTEM_AFRICAN_CAREER_COACH,
        responseMimeType: 'application/json',
        temperature: 0.3,
        fallbackGenerator: () =>
          generateFallbackCoverLetter(
            jobTitle,
            companyName,
            effectiveLocation,
            recipientName,
            effectiveCandidateName,
            effectiveCvText,
            effectiveJobOffer,
            effectiveTone
          ),
      });

      const fallback = generateFallbackCoverLetter(
        jobTitle,
        companyName,
        effectiveLocation,
        recipientName,
        effectiveCandidateName,
        effectiveCvText,
        effectiveJobOffer,
        effectiveTone
      );

      const letter: CoverLetter = {
        id: `cl_${Date.now()}`,
        userId: store.currentUser?.id || 'usr_current',
        jobTitle: jobTitle || 'Poste ciblé',
        companyName: companyName || 'Entreprise',
        location: effectiveLocation,
        recipientName,
        sector: store.currentUser?.sectorTarget || 'tech_telecom',
        tone: effectiveTone,
        content: parsed.content || fallback.content,
        structured: parsed.structured || fallback.structured,
        templateStyle: 'executive_serif',
        inkColor: 'deep_navy',
        paperTexture: 'ivory_parchment',
        signatureType: 'calligraphy_1',
        hasOfficialStamp: true,
        keyHighlightsMentioned: parsed.keyHighlightsMentioned || fallback.keyHighlightsMentioned,
        createdAt: new Date().toISOString(),
      };

      aiCache.set(cacheKey, letter);
      store.coverLetters.unshift(letter);

      res.json({ letter, cached: false });
    } catch (error: any) {
      console.error('[Cover Letter Error]:', error);
      res.status(500).json({ error: 'Erreur lors de la génération de la lettre', details: error.message });
    }
  });

  // ==========================================
  // DASHBOARD & CACHE STATS
  // ==========================================
  app.get('/api/v1/dashboard/summary', async (req: Request, res: Response) => {
    // Acquire DB pool connection
    const summary = await dbPool.acquire(async () => store.getDashboardSummary());
    res.json({ summary, cacheStats: aiCache.getStats(), poolStats: dbPool.getStats() });
  });

  app.get('/api/v1/cache/stats', (req: Request, res: Response) => {
    res.json({ stats: aiCache.getStats() });
  });

  // ==========================================
  // OBSERVABILITY & PERFORMANCE METRICS
  // ==========================================
  app.get('/api/v1/metrics/observability', (req: Request, res: Response) => {
    res.json({
      metrics: observability.getDashboardMetrics(),
      cache: aiCache.getStats(),
      pool: dbPool.getStats(),
    });
  });

  app.get('/api/v1/database/pool', (req: Request, res: Response) => {
    res.json({ pool: dbPool.getStats() });
  });

  // ==========================================
  // VITE MIDDLEWARE (DEV) & STATIC (PROD)
  // ==========================================
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[CareerCoach IA] Server ready on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('[CareerCoach IA] Fatal error starting server:', err);
  process.exit(1);
});
