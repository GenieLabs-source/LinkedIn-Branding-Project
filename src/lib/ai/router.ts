import Anthropic from "@anthropic-ai/sdk";

// ---------------------------------------------------------------------------
// Model Registry — each entry maps a task type to the best model + config
// ---------------------------------------------------------------------------

export type AgentTask =
  | "strategy"
  | "writing"
  | "scoring"
  | "research"
  | "voice-profiling"
  | "competitor-analysis"
  | "repurpose"
  | "summarization"
  | "structured-extraction"
  | "profile-analysis";

interface ModelConfig {
  id: string;
  name: string;
  maxTokens: number;
  temperature: number;
  costPer1MInput: number;
  costPer1MOutput: number;
}

const MODELS: Record<AgentTask, ModelConfig> = {
  strategy: {
    id: "anthropic/claude-sonnet-4",
    name: "Claude Sonnet 4",
    maxTokens: 8192,
    temperature: 0.7,
    costPer1MInput: 3,
    costPer1MOutput: 15,
  },
  writing: {
    id: "anthropic/claude-sonnet-4",
    name: "Claude Sonnet 4",
    maxTokens: 4096,
    temperature: 0.8,
    costPer1MInput: 3,
    costPer1MOutput: 15,
  },
  "voice-profiling": {
    id: "anthropic/claude-sonnet-4",
    name: "Claude Sonnet 4",
    maxTokens: 4096,
    temperature: 0.3,
    costPer1MInput: 3,
    costPer1MOutput: 15,
  },
  scoring: {
    id: "deepseek/deepseek-chat-v3-0324",
    name: "DeepSeek V3",
    maxTokens: 2048,
    temperature: 0.2,
    costPer1MInput: 0.5,
    costPer1MOutput: 1.5,
  },
  research: {
    id: "meta-llama/llama-4-maverick",
    name: "Llama 4 Maverick",
    maxTokens: 8192,
    temperature: 0.4,
    costPer1MInput: 0.2,
    costPer1MOutput: 0.6,
  },
  "competitor-analysis": {
    id: "meta-llama/llama-4-maverick",
    name: "Llama 4 Maverick",
    maxTokens: 8192,
    temperature: 0.3,
    costPer1MInput: 0.2,
    costPer1MOutput: 0.6,
  },
  repurpose: {
    id: "deepseek/deepseek-chat-v3-0324",
    name: "DeepSeek V3",
    maxTokens: 4096,
    temperature: 0.6,
    costPer1MInput: 0.5,
    costPer1MOutput: 1.5,
  },
  summarization: {
    id: "deepseek/deepseek-chat-v3-0324",
    name: "DeepSeek V3",
    maxTokens: 2048,
    temperature: 0.3,
    costPer1MInput: 0.5,
    costPer1MOutput: 1.5,
  },
  "structured-extraction": {
    id: "deepseek/deepseek-chat-v3-0324",
    name: "DeepSeek V3",
    maxTokens: 2048,
    temperature: 0.1,
    costPer1MInput: 0.5,
    costPer1MOutput: 1.5,
  },
  "profile-analysis": {
    id: "anthropic/claude-sonnet-4",
    name: "Claude Sonnet 4",
    maxTokens: 8192,
    temperature: 0.5,
    costPer1MInput: 3,
    costPer1MOutput: 15,
  },
};

// ---------------------------------------------------------------------------
// OpenRouter client (Anthropic SDK with custom baseURL)
// ---------------------------------------------------------------------------

const client = new Anthropic({
  apiKey: process.env.OPENROUTER_API_KEY,
  baseURL: "https://openrouter.ai/api",
});

// ---------------------------------------------------------------------------
// Core routing functions
// ---------------------------------------------------------------------------

export interface GenerateOptions {
  task: AgentTask;
  system: string;
  prompt: string;
  maxTokens?: number;
  temperature?: number;
}

export async function generate(opts: GenerateOptions): Promise<string> {
  const model = MODELS[opts.task];

  const response = await client.messages.create({
    model: model.id,
    max_tokens: opts.maxTokens ?? model.maxTokens,
    system: opts.system,
    messages: [{ role: "user", content: opts.prompt }],
    temperature: opts.temperature ?? model.temperature,
  });

  const textBlock = response.content.find((block) => block.type === "text");
  return textBlock?.text ?? "";
}

export async function generateJson<T>(opts: GenerateOptions): Promise<T> {
  const raw = await generate(opts);

  const jsonMatch =
    raw.match(/```json\n?([\s\S]*?)\n?```/) || raw.match(/\{[\s\S]*\}/);
  const jsonStr = jsonMatch ? (jsonMatch[1] ?? jsonMatch[0]) : raw;

  return JSON.parse(jsonStr) as T;
}

// Multi-turn conversation support for agentic loops
export interface Message {
  role: "user" | "assistant";
  content: string;
}

export async function generateWithHistory(
  task: AgentTask,
  system: string,
  messages: Message[],
  maxTokens?: number
): Promise<string> {
  const model = MODELS[task];

  const response = await client.messages.create({
    model: model.id,
    max_tokens: maxTokens ?? model.maxTokens,
    system,
    messages,
    temperature: model.temperature,
  });

  const textBlock = response.content.find((block) => block.type === "text");
  return textBlock?.text ?? "";
}

// ---------------------------------------------------------------------------
// Backward-compatible wrappers (drop-in replacements for claude.ts)
// ---------------------------------------------------------------------------

export async function generateWithClaude(
  systemPrompt: string,
  userPrompt: string
): Promise<string> {
  return generate({ task: "writing", system: systemPrompt, prompt: userPrompt });
}

export async function generateJsonWithClaude<T>(
  systemPrompt: string,
  userPrompt: string
): Promise<T> {
  return generateJson<T>({
    task: "writing",
    system: systemPrompt,
    prompt: userPrompt,
  });
}

// ---------------------------------------------------------------------------
// Utility: get model info for a task (for logging/display)
// ---------------------------------------------------------------------------

export function getModelInfo(task: AgentTask): ModelConfig {
  return MODELS[task];
}

export function getAllModels(): Record<AgentTask, ModelConfig> {
  return { ...MODELS };
}
