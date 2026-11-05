import { describe, expect, it } from "vitest";
import * as ConsentString from "./index";

describe("ConsentString.decode", () => {
  it("reports each type's effective value at the root", () => {
    const consent = ConsentString.decode("13l3l3R2l5l1");
    expect(consent.ad_storage).toBe("granted");
    expect(consent.analytics_storage).toBe("granted");
    expect(consent.ad_user_data).toBe("granted");
    expect(consent.ad_personalization).toBe("denied");
  });

  it("keeps each type's stored values in raw as true / false", () => {
    const { raw } = ConsentString.decode("13l3l3R2l5l1");
    expect(raw.ad_storage).toEqual({ implicit: true });
    expect(raw.ad_user_data).toEqual({ implicit: true, declare: true });
    expect(raw.ad_personalization).toEqual({ implicit: false });
  });

  it("uses declare over implicit", () => {
    expect(ConsentString.decode("13l3l3R2l5l1").ad_user_data).toBe("granted");
  });

  it("uses update over default and implicit", () => {
    const consent = ConsentString.decode("13q3q3W2q5l1");
    expect(consent.ad_storage).toBe("denied");
    expect(consent.raw.ad_storage).toEqual({ implicit: true, default: false, update: false });
  });

  it("uses default when there is no update", () => {
    const consent = ConsentString.decode("13p3lPR2l5l1");
    expect(consent.ad_storage).toBe("denied");
    expect(consent.raw.ad_storage).toEqual({ implicit: true, default: false });
  });

  it("reports undefined when nothing was set", () => {
    const consent = ConsentString.decode("11l3l3l2l1l1");
    expect(consent.ad_storage).toBeUndefined();
    expect(consent.raw.ad_storage).toEqual({});
  });

  it("takes a delegated type's value from its parent", () => {
    const consent = ConsentString.decode("13p3lPR2l5l1");
    expect(consent.ad_user_data).toBe("denied");
    expect(consent.raw.ad_user_data).toEqual({ delegatedTo: "ad_storage", implicit: true, declare: true });
  });

  it("keeps a type's own value when delegated to another type", () => {
    const consent = ConsentString.decode("1zl3l3l2l1l1");
    expect(consent.ad_storage).toBe("granted");
    expect(consent.raw.ad_storage).toEqual({ delegatedTo: "other", implicit: true });
  });

  it("reads the flags character", () => {
    expect(ConsentString.decode("13l3l3R2l5l1").flags).toEqual({
      isConsentModeActive: true,
      isGlobalPrivacyControlEnabled: false,
      adsSignals: undefined,
      usedContainerScopedDefaults: false,
    });

    const all = ConsentString.decode("13l3l3l2lfl1").flags;
    expect(all.isConsentModeActive).toBe(true);
    expect(all.isGlobalPrivacyControlEnabled).toBe(true);
    expect(all.adsSignals).toBe("granted");

    const denied = ConsentString.decode("13l3l3l2l2l1").flags;
    expect(denied).toMatchObject({ isConsentModeActive: false, isGlobalPrivacyControlEnabled: false, adsSignals: "denied" });
  });

  it("reports which kinds of values were used under meta", () => {
    expect(ConsentString.decode("13l3l3R2l5l1").meta).toEqual({
      usedDeclare: true,
      usedDefault: false,
      usedImplicit: true,
      usedUpdate: false,
    });
    expect(ConsentString.decode("13q3q3W2q5l1").meta).toMatchObject({ usedDefault: true, usedUpdate: true });
  });

  it("reports container-scoped defaults at the root", () => {
    const used = ConsentString.decode("13l3l3l2l1K7");
    expect(used.flags.usedContainerScopedDefaults).toBe(true);
    expect(used.containerScopedDefaults).toEqual({
      ad_storage: "denied",
      analytics_storage: "granted",
      ad_user_data: "denied",
      ad_personalization: "granted",
    });

    const unused = ConsentString.decode("13l3l3R2l5l1");
    expect(unused.flags.usedContainerScopedDefaults).toBe(false);
    expect(unused.containerScopedDefaults).toEqual({
      ad_storage: undefined,
      analytics_storage: undefined,
      ad_user_data: undefined,
      ad_personalization: undefined,
    });
  });

  it("keeps container-scoped defaults and flags in raw as true / false", () => {
    const { raw } = ConsentString.decode("13l3l3l2lfK7");
    expect(raw.gcd).toBe("13l3l3l2lfK7");
    expect(raw.containerScopedDefaults).toEqual({
      ad_storage: false,
      analytics_storage: true,
      ad_user_data: false,
      ad_personalization: true,
    });
    expect(raw.flags).toEqual({ active: true, gpc: true, adsSignals: true, usedContainerScopedDefaults: true });

    const unset = ConsentString.decode("13l3l3R2l5l1").raw;
    expect(unset.containerScopedDefaults.ad_storage).toBeUndefined();
    expect(unset.flags).toEqual({ active: true, gpc: false, adsSignals: undefined, usedContainerScopedDefaults: false });
  });

  it("rejects a character outside the alphabet instead of reading it as granted", () => {
    expect(() => ConsentString.decode("13.3l3l2l1l1")).toThrow(/position 2/);
  });

  it("rejects strings that are too short", () => {
    expect(() => ConsentString.decode("")).toThrow(/at least 12/);
    expect(() => ConsentString.decode("13l3l")).toThrow(/at least 12/);
  });

  it("rejects an unsupported version", () => {
    expect(() => ConsentString.decode("23l3l3l2l1l1")).toThrow(/version "2"/);
  });

  it("rejects input that is not a string", () => {
    expect(() => ConsentString.decode(null as unknown as string)).toThrow(/must be a string, got null/);
    expect(() => ConsentString.decode(123 as unknown as string)).toThrow(/must be a string, got number/);
  });
});
