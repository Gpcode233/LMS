import { ENV } from "../config/env";

const OPENROUTER_CHAT_COMPLETIONS_URL = "https://openrouter.ai/api/v1/chat/completions";

function toApiMessages(messages) {
  return messages.map((item) => ({
    role: item.role === "assistant" ? "assistant" : "user",
    content: item.text,
  }));
}

function extractTextFromContent(content) {
  if (typeof content === "string") return content.trim();
  if (Array.isArray(content)) {
    return content
      .map((part) => {
        if (typeof part === "string") return part;
        if (part?.type === "text") return part?.text || "";
        return "";
      })
      .join("")
      .trim();
  }
  return "";
}

function shouldRetry(message, status) {
  if (!message) return false;
  const normalized = message.toLowerCase();
  return (
    normalized.includes("provider returned error") ||
    normalized.includes("temporarily unavailable") ||
    normalized.includes("overloaded") ||
    status >= 500
  );
}

function sleep(ms) {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

async function callOpenRouter(messages, model) {
  const response = await fetch(OPENROUTER_CHAT_COMPLETIONS_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${ENV.OPENROUTER_API_KEY}`,
      ...(ENV.OPENROUTER_SITE_URL ? { "HTTP-Referer": ENV.OPENROUTER_SITE_URL } : {}),
      ...(ENV.OPENROUTER_APP_NAME ? { "X-Title": ENV.OPENROUTER_APP_NAME } : {}),
    },
    body: JSON.stringify({
      model,
      messages,
      provider: { allow_fallbacks: true },
    }),
  });

  const payload = await response.json();
  if (!response.ok) {
    const message = payload?.error?.message || "Failed to get AI response.";
    const error = new Error(message);
    error.status = response.status;
    throw error;
  }

  const text = extractTextFromContent(payload?.choices?.[0]?.message?.content);
  if (!text) throw new Error("AI response was empty.");
  return text;
}

export async function requestAIReply({ messages, userRole, noteName }) {
  if (!ENV.OPENROUTER_API_KEY) {
    throw new Error("Missing OpenRouter API key. Set EXPO_PUBLIC_OPENROUTER_API_KEY.");
  }

  const systemPrompt =
    userRole === "lecturer"
      ? "You are a concise teaching assistant. Help draft explanations, quizzes, and class-ready notes."
      : "You are a concise study assistant. Help summarize concepts, create quizzes, and explain simply.";

  const contextualMessages = [
    { role: "system", content: systemPrompt },
    ...(noteName ? [{ role: "system", content: `User has uploaded note: ${noteName}.` }] : []),
    ...toApiMessages(messages),
  ];
  const primaryModel = ENV.OPENROUTER_MODEL;
  const secondaryModel = ENV.OPENROUTER_SECONDARY_MODEL;

  try {
    return await callOpenRouter(contextualMessages, primaryModel);
  } catch (error) {
    if (!shouldRetry(error?.message, error?.status)) {
      throw error;
    }

    await sleep(600);
    try {
      return await callOpenRouter(contextualMessages, primaryModel);
    } catch (retryError) {
      const retryMessage = String(retryError?.message || "").toLowerCase();
      const canFallbackToSecondary =
        secondaryModel &&
        secondaryModel !== primaryModel &&
        shouldRetry(retryError?.message, retryError?.status);

      if (!canFallbackToSecondary) {
        if (retryMessage.includes("provider returned error")) {
          throw new Error("Provider returned error. Retry in a few seconds.");
        }
        throw retryError;
      }

      try {
        return await callOpenRouter(contextualMessages, secondaryModel);
      } catch (secondaryError) {
        if (String(secondaryError?.message || "").toLowerCase().includes("provider returned error")) {
          throw new Error("Provider returned error on primary and secondary models. Retry in a few seconds.");
        }
        throw secondaryError;
      }
    }
  }
}
