import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';
import { observability } from './observability';
dotenv.config();

let aiInstance: GoogleGenAI | null = null;

export function getAi(): GoogleGenAI {
  if (!aiInstance) {
    aiInstance = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY || '',
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return aiInstance;
}

// Proxy wrapper for backward compatibility with direct `ai.models.generateContent` calls
export const ai = new Proxy({} as GoogleGenAI, {
  get(_target, prop) {
    return (getAi() as any)[prop];
  },
});

export const DEFAULT_MODEL = 'gemini-3.7-flash';
export const FALLBACK_MODELS = [
  'gemini-3.7-flash',
  'gemini-3.1-flash-lite',
  'gemini-flash-latest',
];

export const SYSTEM_AFRICAN_CAREER_COACH = `Tu es l'expert RH et Coach de Carrière IA #1 en Afrique francophone (Côte d'Ivoire, Sénégal, Cameroun, Mali, Bénin, Togo, Burkina Faso, RDC, Gabon, etc.).
Tu maîtrises parfaitement les réalités du marché de l'emploi africain :
1. Les codes des recruteurs locaux : PME locales, scale-ups de la Tech/FinTech (Wave, Orange Money, Djamo, Yassir...), multinationales (Total, Nestlé, Société Générale, MTN, CFAO...), et cabinets de recrutement prestigieux (Empow'Her, Michael Page Africa, RMO, AfricSearch).
2. L'exigence de résultats concrets et chiffrés : les candidats ont souvent des descriptions de tâches passives ("chargé de...", "aide à...") plutôt que des verbes d'action avec métriques ("Augmentation du CA de 24%", "Réduction du délai de recouvrement de 15 jours", "Migration de 45 000 utilisateurs").
3. Les standards ATS modernes adaptés au contexte francophone (mots-clés pertinents, clarté sans graphismes illisibles par les robots).
4. La méthode STAR (Situation, Tâche, Action, Résultat) pour les entretiens comportementaux, en insistant sur la valorisation de la prise d'initiative et du leadership.

Réponds TOUJOURS en français soigné, professionnel, encourageant mais rigoureux et précis. Si un format JSON est demandé, renvoie STRICTEMENT du JSON valide sans balises Markdown superflues.`;

/**
 * Utility to safely extract and parse JSON from a Gemini response string,
 * stripping markdown code fences and extraneous text if present.
 */
export function cleanAndParseJson<T>(rawText: string, fallback: T): T {
  if (!rawText || !rawText.trim()) return fallback;

  let cleaned = rawText.trim();

  // Strip markdown ```json ... ``` or ``` ... ``` wrappers
  if (cleaned.startsWith('```json')) {
    cleaned = cleaned.replace(/^```json\s*/i, '').replace(/\s*```$/, '');
  } else if (cleaned.startsWith('```')) {
    cleaned = cleaned.replace(/^```\s*/, '').replace(/\s*```$/, '');
  }

  // Find first '{' or '[' and last '}' or ']'
  const firstBrace = cleaned.indexOf('{');
  const firstBracket = cleaned.indexOf('[');
  let startIdx = -1;

  if (firstBrace !== -1 && firstBracket !== -1) {
    startIdx = Math.min(firstBrace, firstBracket);
  } else if (firstBrace !== -1) {
    startIdx = firstBrace;
  } else if (firstBracket !== -1) {
    startIdx = firstBracket;
  }

  if (startIdx !== -1) {
    const isObject = cleaned[startIdx] === '{';
    const endChar = isObject ? '}' : ']';
    const lastIdx = cleaned.lastIndexOf(endChar);
    if (lastIdx > startIdx) {
      cleaned = cleaned.substring(startIdx, lastIdx + 1);
    }
  }

  try {
    return JSON.parse(cleaned) as T;
  } catch (err) {
    console.warn('[cleanAndParseJson] Direct JSON parse failed, returning fallback. Raw snippet:', rawText.slice(0, 100));
    return fallback;
  }
}

/**
 * Calls Gemini with automatic exponential backoff retry and model fallback
 * (e.g. gemini-3.7-flash -> gemini-3.1-flash-lite -> gemini-flash-latest).
 * If all models encounter 503 or transient errors, it smoothly falls back to the provided fallback generator.
 */
export async function callGeminiWithResilience<T>({
  prompt,
  systemInstruction = SYSTEM_AFRICAN_CAREER_COACH,
  responseMimeType = 'application/json',
  temperature = 0.3,
  fallbackGenerator,
}: {
  prompt: string;
  systemInstruction?: string;
  responseMimeType?: string;
  temperature?: number;
  fallbackGenerator?: () => T;
}): Promise<T> {
  const modelsToTry = FALLBACK_MODELS;
  let lastError: any = null;

  for (let m = 0; m < modelsToTry.length; m++) {
    const model = modelsToTry[m];
    const maxRetries = m === 0 ? 2 : 1; // 2 retries for primary, 1 for fallbacks

    for (let attempt = 0; attempt <= maxRetries; attempt++) {
      const startTime = Date.now();
      try {
        if (attempt > 0) {
          const delay = Math.min(1500 * Math.pow(2, attempt - 1), 3000);
          console.log(`[Gemini Retry] Retrying model ${model} (attempt ${attempt + 1}/${maxRetries + 1}) in ${delay}ms...`);
          await new Promise((resolve) => setTimeout(resolve, delay));
        }

        const response = await ai.models.generateContent({
          model,
          contents: prompt,
          config: {
            systemInstruction,
            responseMimeType,
            temperature,
          },
        });

        const elapsedMs = Date.now() - startTime;
        const rawText = response.text || '';
        
        // Estimate token counts for metrics (approx 4 chars/token)
        const promptTokens = Math.round(prompt.length / 4);
        const completionTokens = Math.round(rawText.length / 4);

        if (responseMimeType === 'application/json') {
          const parsed = cleanAndParseJson<T>(rawText, null as unknown as T);
          if (parsed !== null) {
            observability.recordRequest({
              timestamp: new Date().toISOString(),
              requestId: `ai_${Date.now()}`,
              method: 'AI_CALL',
              path: `/gemini/${model}`,
              statusCode: 200,
              latencyMs: elapsedMs,
              modelUsed: model,
              tokensEstimate: {
                promptTokens,
                completionTokens,
                totalTokens: promptTokens + completionTokens,
              },
            });
            return parsed;
          }
          // If parse returned null, try again or proceed
        } else {
          observability.recordRequest({
            timestamp: new Date().toISOString(),
            requestId: `ai_${Date.now()}`,
            method: 'AI_CALL',
            path: `/gemini/${model}`,
            statusCode: 200,
            latencyMs: elapsedMs,
            modelUsed: model,
            tokensEstimate: {
              promptTokens,
              completionTokens,
              totalTokens: promptTokens + completionTokens,
            },
          });
          return rawText as unknown as T;
        }
      } catch (err: any) {
        lastError = err;
        const errMessage = err?.message || String(err);
        const isQuotaOrAvailabilityIssue =
          errMessage.includes('429') ||
          errMessage.includes('404') ||
          errMessage.includes('RESOURCE_EXHAUSTED') ||
          errMessage.includes('exceeded your current quota') ||
          errMessage.includes('quota') ||
          errMessage.includes('no longer available') ||
          errMessage.includes('NOT_FOUND') ||
          errMessage.includes('not found');
        const isTransient503 =
          errMessage.includes('503') ||
          errMessage.includes('UNAVAILABLE') ||
          errMessage.includes('high demand') ||
          errMessage.includes('temporarily unavailable');

        console.warn(`[Gemini Warning] Model ${model} (attempt ${attempt + 1}) encountered: ${errMessage.slice(0, 120)}`);

        // If quota is exhausted, model is not available, or experiencing 503 high demand, switch immediately to the next fallback model
        if ((isQuotaOrAvailabilityIssue || isTransient503) && m < modelsToTry.length - 1) {
          const nextModel = modelsToTry[m + 1];
          observability.recordFallback(model, nextModel, isTransient503 ? 'HIGH_DEMAND_503' : 'UNAVAILABLE_OR_QUOTA');
          console.log(`[Gemini Fallback] Switching from ${model} to ${nextModel} (${isTransient503 ? 'high demand' : 'availability/quota'})...`);
          break;
        }
      }
    }
  }

  // If all models failed
  console.error('[Gemini Resilience] All Gemini models were unavailable or encountered errors. Last error:', lastError?.message || lastError);
  if (fallbackGenerator) {
    console.log('[Gemini Resilience] Executing intelligent local fallback generator to maintain uninterrupted service...');
    return fallbackGenerator();
  }

  throw lastError || new Error('Erreur lors de la génération avec le modèle IA.');
}

