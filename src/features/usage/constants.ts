/** Plan limits used to render usage meters. Phase 1 ships a single free plan. */
export const PLAN = {
  name: "Free",
  limits: {
    projects: 10,
    aiMessages: 100,
    tokens: 500_000,
  },
} as const;

export type UsageMetricKey = keyof typeof PLAN.limits;
