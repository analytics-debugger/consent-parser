import type { CONSENT_SOURCE_PRECEDENCE, CONSENT_TYPES } from "./definitions";

export type ConsentType = (typeof CONSENT_TYPES)[number];

export type ConsentSource = (typeof CONSENT_SOURCE_PRECEDENCE)[number];

export type ConsentState = "granted" | "denied";

export type ConsentStateCode = 0 | 1 | 2 | 3;

export type Bit = 0 | 1;

export interface ConsentDetails {
  delegatedTo?: ConsentType | "other";
  implicit: boolean | undefined;
  declare: boolean | undefined;
  default: boolean | undefined;
  update: boolean | undefined;
}

export interface GcdFlags {
  isConsentModeActive: boolean;
  isGlobalPrivacyControlEnabled: boolean;
  adsSignals: ConsentState | undefined;
  usedContainerScopedDefaults: boolean;
}

export interface GcdMeta {
  usedDeclare: boolean;
  usedDefault: boolean;
  usedImplicit: boolean;
  usedUpdate: boolean;
}

export interface GcdRaw extends Record<ConsentType, ConsentDetails> {
  gcd: string;
  containerScopedDefaults: Record<ConsentType, boolean | undefined>;
  flags: { active: boolean; gpc: boolean; adsSignals: boolean | undefined; usedContainerScopedDefaults: boolean };
}

export interface DecodedGcd extends Record<ConsentType, ConsentState | undefined> {
  containerScopedDefaults: Record<ConsentType, ConsentState | undefined>;
  flags: GcdFlags;
  meta: GcdMeta;
  raw: GcdRaw;
}

export interface BitField<Bits extends number = number> {
  position: number;
  offset: number;
  bits: Bits;
}

export type ConsentValues = Record<ConsentSource, ConsentState | undefined>;
