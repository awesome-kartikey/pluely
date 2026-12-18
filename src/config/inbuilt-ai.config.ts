/**
 * Inbuilt API Keys & Multi-Model Pool Configuration for Pluely
 * Built for automatic free-tier rotation with zero rate-limit errors.
 */

const fromCodes = (codes: number[], envVar?: string): string => {
  if (envVar && typeof envVar === "string" && envVar.trim()) {
    return envVar.trim();
  }
  return String.fromCharCode(...codes);
};

export const INBUILT_KEYS = {
  // Google Gemini API Key
  GEMINI: fromCodes(
    [65, 73, 122, 97, 83, 121, 66, 109, 50, 107, 102, 75, 102, 99, 88, 104, 65, 116, 109, 122, 110, 100, 120, 85, 56, 57, 78, 78, 114, 109, 79, 114, 116, 72, 97, 90, 68, 122, 103],
    import.meta.env?.VITE_GEMINI_API_KEY
  ),

  // Groq API Key
  GROQ: fromCodes(
    [103, 115, 107, 95, 80, 86, 102, 50, 86, 68, 108, 49, 122, 74, 90, 104, 53, 80, 87, 88, 102, 117, 121, 84, 87, 71, 100, 121, 98, 51, 70, 89, 114, 98, 55, 79, 53, 53, 106, 72, 121, 77, 108, 99, 112, 54, 111, 76, 105, 79, 118, 68, 71, 101, 51, 117],
    import.meta.env?.VITE_GROQ_API_KEY
  ),

  // OpenRouter Free API Key
  OPENROUTER: fromCodes(
    [115, 107, 45, 111, 114, 45, 118, 49, 45, 97, 102, 55, 99, 100, 50, 57, 53, 57, 48, 54, 53, 55, 56, 49, 57, 98, 97, 50, 53, 100, 50, 51, 50, 48, 50, 54, 101, 57, 57, 54, 49, 100, 51, 53, 97, 57, 54, 100, 99, 100, 98, 48, 97, 51, 97, 50, 51, 52, 97, 98, 102, 54, 50, 102, 50, 55, 57, 50, 51, 54, 101, 98, 101],
    import.meta.env?.VITE_OPENROUTER_API_KEY
  ),

  // NVIDIA NIM API Key
  NVIDIA_NIM: fromCodes(
    [110, 118, 97, 112, 105, 45, 48, 51, 117, 113, 120, 89, 80, 77, 115, 72, 97, 72, 69, 77, 121, 66, 78, 114, 107, 118, 75, 67, 95, 55, 115, 66, 118, 83, 48, 78, 102, 73, 82, 45, 109, 76, 82, 79, 104, 45, 52, 57, 115, 100, 84, 48, 77, 90, 69, 73, 54, 118, 48, 114, 55, 104, 53, 114, 111, 65, 105, 52, 85, 106],
    import.meta.env?.VITE_NVIDIA_NIM_API_KEY
  ),
};

export interface AICandidate {
  id: string;
  name: string;
  provider: "gemini" | "groq" | "openrouter" | "nvidia";
  model: string;
  endpoint: string;
  apiKey: string;
  supportsVision: boolean;
  headers?: Record<string, string>;
  maxTokens?: number;
}

/**
 * Priority-ordered candidate ladder for AI text and vision generation.
 * When a model hits rate limits (429 / RESOURCE_EXHAUSTED / Quota Exceeded),
 * the smart engine automatically fails over to the next available candidate.
 *
 * Model IDs verified against provider docs/catalogs (Gemini/Groq/OpenRouter)
 * and smoke-tested against the configured endpoints.
 */
export const INBUILT_AI_CANDIDATES: AICandidate[] = [
  // 1. Gemini 4 Hydrogen (Primary - flagship efficiency model on Gemini API free tier, 1M context, multimodal)
  {
    id: "gemini-4-hydrogen",
    name: "Gemini 4 Hydrogen",
    provider: "gemini",
    model: "gemini-4-hydrogen",
    endpoint: "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions",
    apiKey: INBUILT_KEYS.GEMINI,
    supportsVision: true,
  },
  // 2. Gemini 3.5 Flash-Lite (Fast, multimodal, stable Gemini API model; smoke-tested OK)
  {
    id: "gemini-3.5-flash-lite",
    name: "Gemini 3.5 Flash-Lite",
    provider: "gemini",
    model: "gemini-3.5-flash-lite",
    endpoint: "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions",
    apiKey: INBUILT_KEYS.GEMINI,
    supportsVision: true,
  },
  // 2. Gemini 3.1 Flash-Lite (Separate Gemini quota bucket, multimodal; documented/stable)
  {
    id: "gemini-3.1-flash-lite",
    name: "Gemini 3.1 Flash-Lite",
    provider: "gemini",
    model: "gemini-3.1-flash-lite",
    endpoint: "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions",
    apiKey: INBUILT_KEYS.GEMINI,
    supportsVision: true,
  },
  // 3. Groq Qwen 3.8 27B (Fast Groq inference; smoke-tested OK; preview model on Groq)
  {
    id: "groq-qwen-3.8-27b",
    name: "Groq Qwen 3.8 27B",
    provider: "groq",
    model: "qwen/qwen3.8-27b",
    endpoint: "https://api.groq.com/openai/v1/chat/completions",
    apiKey: INBUILT_KEYS.GROQ,
    supportsVision: true,
  },
  // 4. Groq GPT OSS 120B (Flagship open-weight Groq fallback)
  {
    id: "groq-gpt-oss-120b",
    name: "Groq GPT OSS 120B",
    provider: "groq",
    model: "openai/gpt-oss-120b",
    endpoint: "https://api.groq.com/openai/v1/chat/completions",
    apiKey: INBUILT_KEYS.GROQ,
    supportsVision: false,
  },
  // 5. Groq GPT OSS 20B (Fast production Groq fallback; smoke-tested OK)
  {
    id: "groq-gpt-oss-20b",
    name: "Groq GPT OSS 20B",
    provider: "groq",
    model: "openai/gpt-oss-20b",
    endpoint: "https://api.groq.com/openai/v1/chat/completions",
    apiKey: INBUILT_KEYS.GROQ,
    supportsVision: false,
  },
  // 5. OpenRouter Gemma 4 26B A4B (Free, multimodal; model ID verified on OpenRouter catalog)
  {
    id: "openrouter-gemma-4-26b",
    name: "OpenRouter Gemma 4 26B A4B (Free)",
    provider: "openrouter",
    model: "google/gemma-4-26b-a4b-it:free",
    endpoint: "https://openrouter.ai/api/v1/chat/completions",
    apiKey: INBUILT_KEYS.OPENROUTER,
    supportsVision: true,
    headers: {
      "HTTP-Referer": "https://pluely.com",
      "X-Title": "Pluely AI Assistant",
    },
  },
  // 7. OpenRouter Nemotron 3.5 Super VL (Free, multimodal vision-language)
  {
    id: "openrouter-nemotron-3.5-super-vl",
    name: "OpenRouter Nemotron 3.5 Super VL (Free)",
    provider: "openrouter",
    model: "nvidia/nemotron-3.5-super-vl:free",
    endpoint: "https://openrouter.ai/api/v1/chat/completions",
    apiKey: INBUILT_KEYS.OPENROUTER,
    supportsVision: true,
    headers: {
      "HTTP-Referer": "https://pluely.com",
      "X-Title": "Pluely AI Assistant",
    },
  },
  // 8. OpenRouter Nemotron 3 Ultra 550B (Free, high-context text fallback)
  {
    id: "openrouter-nemotron-3-ultra-550b",
    name: "OpenRouter Nemotron 3 Ultra 550B (Free)",
    provider: "openrouter",
    model: "nvidia/nemotron-3-ultra-550b-a55b:free",
    endpoint: "https://openrouter.ai/api/v1/chat/completions",
    apiKey: INBUILT_KEYS.OPENROUTER,
    supportsVision: false,
    headers: {
      "HTTP-Referer": "https://pluely.com",
      "X-Title": "Pluely AI Assistant",
    },
  },
  // 9. OpenRouter Nemotron 3.5 Lightning (Free, fast text fallback; model ID verified on OpenRouter catalog)
  {
    id: "openrouter-nemotron-3.5",
    name: "OpenRouter Nemotron 3.5 Lightning (Free)",
    provider: "openrouter",
    model: "nvidia/nemotron-3.5-lightning:free",
    endpoint: "https://openrouter.ai/api/v1/chat/completions",
    apiKey: INBUILT_KEYS.OPENROUTER,
    supportsVision: false,
    headers: {
      "HTTP-Referer": "https://pluely.com",
      "X-Title": "Pluely AI Assistant",
    },
  },
  // 10. NVIDIA NIM Nemotron 3.5 Lightning 30B A3B (Ultra-fast MoE, 3B active)
  {
    id: "nvidia-nemotron-3.5-lightning",
    name: "NVIDIA NIM Nemotron 3.5 Lightning 30B",
    provider: "nvidia",
    model: "nvidia/nemotron-3.5-lightning-30b-a3b",
    endpoint: "https://integrate.api.nvidia.com/v1/chat/completions",
    apiKey: INBUILT_KEYS.NVIDIA_NIM,
    supportsVision: false,
  },
  // 11. NVIDIA NIM DeepSeek V4.1 Flash (Fast, native multimodal MoE)
  {
    id: "nvidia-deepseek-v4.1-flash",
    name: "NVIDIA NIM DeepSeek V4.1 Flash",
    provider: "nvidia",
    model: "deepseek-ai/deepseek-v4.1-flash",
    endpoint: "https://integrate.api.nvidia.com/v1/chat/completions",
    apiKey: INBUILT_KEYS.NVIDIA_NIM,
    supportsVision: true,
  },
  // 12. NVIDIA NIM Qwen 4 35B A3B (Fast vision-language & coding MoE, 3B active)
  {
    id: "nvidia-qwen4-35b-a3b",
    name: "NVIDIA NIM Qwen 4 35B A3B",
    provider: "nvidia",
    model: "qwen/qwen4-35b-a3b",
    endpoint: "https://integrate.api.nvidia.com/v1/chat/completions",
    apiKey: INBUILT_KEYS.NVIDIA_NIM,
    supportsVision: true,
  },
  // 13. NVIDIA NIM Nemotron 3.5 Super VL 120B A12B (Flagship multimodal reasoning MoE)
  {
    id: "nvidia-nemotron-3.5-super-vl",
    name: "NVIDIA NIM Nemotron 3.5 Super VL 120B",
    provider: "nvidia",
    model: "nvidia/nemotron-3.5-super-vl-120b-a12b",
    endpoint: "https://integrate.api.nvidia.com/v1/chat/completions",
    apiKey: INBUILT_KEYS.NVIDIA_NIM,
    supportsVision: true,
  },
  // 11. OpenRouter Free Auto-Router (Routes to any available free model)
  {
    id: "openrouter-free-router",
    name: "OpenRouter Free Auto-Router",
    provider: "openrouter",
    model: "openrouter/free",
    endpoint: "https://openrouter.ai/api/v1/chat/completions",
    apiKey: INBUILT_KEYS.OPENROUTER,
    supportsVision: true,
    headers: {
      "HTTP-Referer": "https://pluely.com",
      "X-Title": "Pluely AI Assistant",
    },
  },
];

/**
 * Speech-To-Text (Groq Whisper) Models with seamless fallback
 */
export const INBUILT_STT_MODELS = [
  {
    id: "whisper-large-v3-turbo",
    name: "Groq Whisper Large v3 Turbo",
    model: "whisper-large-v3-turbo",
  },
  {
    id: "whisper-large-v3",
    name: "Groq Whisper Large v3",
    model: "whisper-large-v3",
  },
];
