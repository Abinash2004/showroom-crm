export const LEAD_STATUSES = ["Opened", "Booked", "Rejected", "Purchased"] as const;
export type LeadStatus = (typeof LEAD_STATUSES)[number];

export const INTERACTION_BUCKETS = ["0", "1", "2", "more"] as const;
export type InteractionBucket = (typeof INTERACTION_BUCKETS)[number];

export const ACTIVE_VIEWS = ["active", "inactive"] as const;
export type ActiveView = (typeof ACTIVE_VIEWS)[number];

export const ACTIVITY_ENTITIES = ["branch", "user", "lead", "interaction"] as const;
export type ActivityEntity = (typeof ACTIVITY_ENTITIES)[number];

export const ACTIVITY_ACTIONS = ["create", "update", "delete"] as const;
export type ActivityAction = (typeof ACTIVITY_ACTIONS)[number];

export const APP_TIMEZONE = "Asia/Kolkata";
export const APP_TZ_OFFSET_MINUTES = 330;

export const AUTH_POLICY = {
  maxFailedAttempts: 5,
  lockMinutes: 15,
  touchIntervalMs: 60_000,
} as const;

export interface RateLimitRule {
  readonly limit: number;
  readonly windowSec: number;
}

export const RATE_LIMITS = {
  loginIp: { limit: 30, windowSec: 900 },
  loginPhone: { limit: 10, windowSec: 900 },
  signupIp: { limit: 20, windowSec: 900 },
  signupPhone: { limit: 8, windowSec: 900 },
  write: { limit: 60, windowSec: 60 },
} as const satisfies Record<string, RateLimitRule>;

export const PAGE_SIZE = 20;
export const LEAD_PAGE_SIZE = 10;
export const FOLLOW_UP_PAGE_SIZE = 10;
