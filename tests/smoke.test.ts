import { describe, expect, it } from "vitest";
import routes from "../app/routes";
import { calendarCopy } from "../app/i18n/calendar";
import { diagnosticCopy } from "../app/i18n/diagnostic";
import { farmCopy } from "../app/i18n/farm";
import { translations } from "../app/i18n/translations";
import { weatherCopy } from "../app/i18n/weather";
import {
  hashPassword,
  hasPermission,
  ROLE_DEFAULT_PERMISSIONS,
  verifyPassword,
} from "../app/lib/admin-auth.server";
import {
  hashPin,
  normalizeMoroccanPhone,
  verifyPin,
} from "../app/lib/farmer-session.server";
import {
  normalizeCropId,
  normalizeRegionId,
} from "../app/lib/weather-irrigation.server";

describe("Naturella platform smoke tests", () => {
  it("registers all core routes", () => {
    const paths = routes.map((r) => r.path ?? "/");
    expect(paths).toContain("/");
    expect(paths).toContain("diagnostic");
    expect(paths).toContain("assistant");
    expect(paths).toContain("weather");
    expect(paths).toContain("calendar");
    expect(paths).toContain("farm");
    expect(paths).toContain("admin");
    expect(paths).toContain("api/morocco-places");
    expect(paths).toContain("api/push-subscribe");
  });

  it("provides complete ar/fr/en translations across modules", () => {
    for (const lang of ["ar", "fr", "en"] as const) {
      expect(translations[lang].nav.diagnostic).toBeTruthy();
      expect(translations[lang].nav.weather).toBeTruthy();
      expect(translations[lang].nav.calendar).toBeTruthy();
      expect(translations[lang].nav.farm).toBeTruthy();
      expect(diagnosticCopy[lang].headline).toBeTruthy();
      expect(weatherCopy[lang].irrigation.title).toBeTruthy();
      expect(calendarCopy[lang].items.length).toBeGreaterThanOrEqual(4);
      expect(farmCopy[lang].headline).toBeTruthy();
    }
  });

  it("normalizes Moroccan phone numbers and verifies farmer PIN hashes", () => {
    expect(normalizeMoroccanPhone("0612345678")).toBe("+212612345678");
    expect(normalizeMoroccanPhone("+212 7 12 34 56 78")).toBe("+212712345678");
    expect(normalizeMoroccanPhone("123")).toBeNull();

    const pinHash = hashPin("4829");
    expect(verifyPin("4829", pinHash)).toBe(true);
    expect(verifyPin("0000", pinHash)).toBe(false);
  });

  it("hashes staff passwords and enforces role permissions", () => {
    const pwHash = hashPassword("AtlasOlive2026!");
    expect(verifyPassword("AtlasOlive2026!", pwHash)).toBe(true);
    expect(verifyPassword("wrong-password", pwHash)).toBe(false);

    const agronomist = {
      id: "507f1f77bcf86cd799439011",
      fullName: "Eng. Bennani",
      email: "agronomist@naturella.info",
      role: "agronomist" as const,
      permissions: ROLE_DEFAULT_PERMISSIONS.agronomist,
      isActive: true,
    };
    expect(hasPermission(agronomist, "scans:review")).toBe(true);
    expect(hasPermission(agronomist, "users:manage")).toBe(false);
  });

  it("normalizes weather region and crop identifiers safely", () => {
    expect(normalizeRegionId("souss_haouz")).toBe("souss_haouz");
    expect(normalizeRegionId("unknown")).toBe("atlas");
    expect(normalizeCropId("citrus")).toBe("citrus");
    expect(normalizeCropId("unknown")).toBe("olive");
  });
});
