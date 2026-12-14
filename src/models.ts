import catalog from "./catalog.json" with { type: "json" };
import { RuntimeError } from "./errors.ts";
export type Profile = keyof typeof catalog.profiles;
export type Model = {
  id: string;
  efforts: string[];
  modalities: string[];
  isDefault: boolean;
  defaultEffort: string;
};
export type Request = {
  profile: Profile;
  pin?: string;
  effort?: string;
  modality?: string;
};

export function capabilities(data: unknown): Model[] {
  if (!Array.isArray(data))
    throw new RuntimeError("CONFIG_INVALID", "Invalid model list");
  return data
    .filter((row) => !row?.hidden)
    .map((row) => {
      if (
        !row ||
        typeof row.model !== "string" ||
        !/^[a-zA-Z0-9][a-zA-Z0-9._:/-]*$/.test(row.model) ||
        !Array.isArray(row.inputModalities) ||
        !row.inputModalities.every((v: unknown) => typeof v === "string") ||
        !Array.isArray(row.supportedReasoningEfforts) ||
        !row.supportedReasoningEfforts.every(
          (v: { reasoningEffort: string }) =>
            typeof v?.reasoningEffort === "string" &&
            /^[a-z_]+$/.test(v.reasoningEffort),
        ) ||
        typeof row.defaultReasoningEffort !== "string"
      )
        throw new RuntimeError("CONFIG_INVALID", "Invalid model list entry");
      return {
        id: row.model,
        modalities: row.inputModalities,
        efforts: row.supportedReasoningEfforts.map(
          (v: { reasoningEffort: string }) => v.reasoningEffort,
        ),
        isDefault: row.isDefault === true,
        defaultEffort: row.defaultReasoningEffort,
      };
    });
}

export function resolveModel(models: Model[], request: Request) {
  const profile = catalog.profiles[request.profile];
  if (!profile)
    throw new RuntimeError("CONFIG_INVALID", "Unknown task profile");
  if (!models.length)
    throw new RuntimeError("UNAVAILABLE_MODEL", "No picker models available");
  const preferred = request.pin ?? profile.model;
  const candidates = models.filter(
    (m) =>
      m.modalities.includes(request.modality ?? "text") &&
      (!request.effort || m.efforts.includes(request.effort)),
  );
  const selected =
    candidates.find((m) => m.id === preferred) ??
    candidates.find((m) => m.id === profile.model) ??
    candidates.find((m) => m.isDefault) ??
    candidates[0];
  if (!selected)
    throw new RuntimeError(
      "UNSUPPORTED_CAPABILITY",
      "No model matches requested input and reasoning",
    );
  const desired =
    selected.id === profile.model ? profile.effort : selected.defaultEffort;
  const effort =
    request.effort ??
    (selected.efforts.includes(desired)
      ? desired
      : selected.efforts.find((v) => v === selected.defaultEffort));
  return {
    model: selected.id,
    effort,
    substitution:
      selected.id === preferred
        ? undefined
        : `${preferred} unavailable or incompatible, selected ${selected.id}`,
  };
}

export type Selection = { model: string; effort?: string };
export type Tokens = { input: number; cached: number; output: number };
export function validateUsage({ input, cached, output }: Tokens) {
  if (
    ![input, cached, output].every((n) => Number.isSafeInteger(n) && n >= 0) ||
    cached > input
  )
    throw new RuntimeError("CONFIG_INVALID", "Invalid usage totals");
}
export function estimate(model: string, tokens: Tokens) {
  validateUsage(tokens);
  const api = catalog.api;
  const { input, cached, output } = tokens;
  if (!Object.hasOwn(api.models, model)) return null;
  const price = api.models[model as keyof typeof api.models].usdPerMillion;
  const rate =
    input > api.longThreshold
      ? api.longMultiplier
      : { input: 1, cached: 1, output: 1 };
  return (
    ((input - cached) * price.input * rate.input +
      cached * price.cached * rate.cached +
      output * price.output * rate.output) /
    1e6
  );
}
