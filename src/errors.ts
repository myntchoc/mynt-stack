const categories = {
  UNAVAILABLE_MODEL:
    /model .*?(unavailable|not found|not supported|does not exist)/i,
  UNSUPPORTED_CAPABILITY: /unsupported (capability|effort|modality)/i,
  AUTH_REQUIRED:
    /\b401\b|login required|not logged in|unauthorized|authentication required/i,
  RATE_LIMITED: /\b429\b|rate limit/i,
  APPROVAL_REQUIRED: /approval required|requires approval/i,
  SANDBOX_DENIED: /sandbox.*denied|denied.*sandbox/i,
  CONTEXT_EXCEEDED: /context (window|length).*exceed|context_length_exceeded/i,
  SESSION_LOST: /session lost|timed? ?out|ETIMEDOUT|EPIPE/i,
  CONFIG_INVALID: /invalid config|config\.toml|invalid model list/i,
  TOOL_FAILED: /ENOENT|command failed/i,
};
type Code = keyof typeof categories | "UNKNOWN_RUNTIME_FAILURE";

export class RuntimeError extends Error {
  readonly code: Code;
  constructor(code: Code, message: string, cause?: unknown) {
    super(message, { cause });
    this.code = code;
  }
}
export function normalize(cause: unknown) {
  if (cause instanceof RuntimeError) return cause;
  const message = cause instanceof Error ? cause.message : String(cause);
  const code = (Object.keys(categories) as (keyof typeof categories)[]).find(
    (key) => categories[key].test(message),
  );
  return new RuntimeError(code ?? "UNKNOWN_RUNTIME_FAILURE", message, cause);
}
