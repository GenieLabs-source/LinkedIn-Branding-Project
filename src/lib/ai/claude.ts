// Re-export from router for backward compatibility
// All existing imports of generateWithClaude / generateJsonWithClaude keep working
export {
  generateWithClaude,
  generateJsonWithClaude,
  generate,
  generateJson,
  generateWithHistory,
  getModelInfo,
  getAllModels,
} from "./router";

export type { AgentTask, GenerateOptions, Message } from "./router";
