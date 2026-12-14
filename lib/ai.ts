/** Appel à l'API d'IA compatible OpenAI pour proposer des idées de vidéos. */

export type SuggestedIdea = { title: string; concept: string; score: number };

const DEFAULT_BASE_URL = "https://autoai.vth-game.fun/v1";
const DEFAULT_MODEL = "nvidia/nemotron-3.5-lightning-30b-a3b";

/** Clé et modèle lus dans l'environnement du serveur. */
export function aiConfig() {
  const apiKey = process.env.AI_API_KEY ?? process.env.AUTOAI_API_KEY ?? "";
  return {
    apiKey,
    baseUrl: (process.env.AI_BASE_URL ?? DEFAULT_BASE_URL).replace(/\/$/, ""),
    model: process.env.AI_MODEL ?? DEFAULT_MODEL,
    configured: apiKey.length > 0,
  };
}

const SYSTEM_PROMPT = `Tu aides un créateur de vidéos YouTube francophone.
Tu proposes des idées de vidéos originales, concrètes et réalisables seul, avec du montage classique.
Réponds uniquement avec un objet JSON valide, sans texte autour, au format :
{"ideas":[{"title":"titre court","concept":"2 à 4 phrases","score":7}]}
"score" est un entier de 1 à 10 qui estime le potentiel de la vidéo.`;

function extractJson(text: string): unknown {
  const trimmed = text
    .trim()
    .replace(/^```(?:json)?/i, "")
    .replace(/```$/, "")
    .trim();
  try {
    return JSON.parse(trimmed);
  } catch {
    const start = trimmed.indexOf("{");
    const end = trimmed.lastIndexOf("}");
    if (start >= 0 && end > start) {
      try {
        return JSON.parse(trimmed.slice(start, end + 1));
      } catch {
        return null;
      }
    }
    return null;
  }
}

function coerceIdea(value: unknown): SuggestedIdea | null {
  if (typeof value !== "object" || value === null) return null;
  const record = value as Record<string, unknown>;
  const title = typeof record.title === "string" ? record.title.trim() : "";
  const concept = typeof record.concept === "string" ? record.concept.trim() : "";
  if (!title || !concept) return null;
  const score = Number(record.score);
  return {
    title: title.slice(0, 120),
    concept,
    score: Number.isFinite(score) ? Math.max(1, Math.min(10, Math.round(score))) : 5,
  };
}

export type SuggestResult =
  | { ok: true; ideas: SuggestedIdea[]; model: string }
  | { ok: false; error: string };

export async function suggestIdeas(brief: string): Promise<SuggestResult> {
  const config = aiConfig();
  if (!config.configured) {
    return {
      ok: false,
      error:
        "L'IA n'est pas activée. Ajoute la variable AI_API_KEY dans l'environnement du site.",
    };
  }

  let response: Response;
  try {
    response = await fetch(`${config.baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        authorization: `Bearer ${config.apiKey}`,
      },
      body: JSON.stringify({
        model: config.model,
        temperature: 0.9,
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          {
            role: "user",
            content: `Donne 4 idées de vidéos nouvelles. ${
              brief ? `Envie du créateur : ${brief}` : "Choisis des sujets variés."
            }`,
          },
        ],
      }),
      cache: "no-store",
      signal: AbortSignal.timeout(45_000),
    });
  } catch {
    return { ok: false, error: "Impossible de joindre le service d'IA. Réessaie dans un instant." };
  }

  const payload = (await response.json().catch(() => null)) as {
    choices?: { message?: { content?: string } }[];
    error?: { message?: string };
  } | null;

  if (!response.ok) {
    return {
      ok: false,
      error:
        payload?.error?.message ??
        `Le service d'IA a répondu ${response.status}. Vérifie la clé et le modèle.`,
    };
  }

  const content = payload?.choices?.[0]?.message?.content ?? "";
  const parsed = extractJson(content) as { ideas?: unknown[] } | null;
  const raw = Array.isArray(parsed) ? parsed : (parsed?.ideas ?? []);
  const ideas = raw
    .map(coerceIdea)
    .filter((idea): idea is SuggestedIdea => idea !== null)
    .slice(0, 6);

  if (ideas.length === 0) {
    return { ok: false, error: "L'IA n'a pas renvoyé d'idées lisibles. Réessaie." };
  }

  return { ok: true, ideas, model: config.model };
}
