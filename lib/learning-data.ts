import { learningUnits } from "./tutorials";
export type LearningProgress = Record<string, number[]>;
/** Treat browser storage as untrusted input; retain only valid, unique lesson steps. */
export function normalizeLearningProgress(value: unknown): LearningProgress {
  if (!value || typeof value !== "object" || Array.isArray(value)) return {};
  const source = value as Record<string, unknown>;
  return Object.fromEntries(
    learningUnits.map((unit) => {
      const steps = source[unit.id];
      return [
        unit.id,
        Array.isArray(steps)
          ? [
              ...new Set(
                steps.filter(
                  (n): n is number =>
                    typeof n === "number" &&
                    Number.isInteger(n) &&
                    n >= 0 &&
                    n < unit.steps.length,
                ),
              ),
            ]
          : [],
      ];
    }),
  );
}
