import crypto from "node:crypto";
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
  buildMorningBriefing,
  pickSeasonalTaskForFarm,
} from "../app/lib/morning-briefing";
import {
  normalizeIrrigationType,
  normalizeSoilType,
  parseMoroccoLat,
  parseMoroccoLon,
} from "../app/lib/parcel-agronomy";
import {
  computeIrrigationPlan,
  normalizeCropId,
  normalizeRegionId,
} from "../app/lib/weather-irrigation.server";
import { doesCalendarCardMatchCrop } from "../app/lib/crop-mapping";
import {
  normalizeActivityType,
  normalizeCropType,
  normalizeFarmVoiceResult,
  normalizeRegionType,
  normalizeVoiceLivestockEventType,
  normalizeVoiceLivestockSpecies,
} from "../app/lib/farm-voice.server";
import {
  buildWhatsAppPayload,
  verifyWhatsAppSignature,
} from "../app/lib/notifications.server";
import {
  computeAiAccuracyMetrics,
  normalizeAgronomistCategory,
  normalizeAgronomistSeverity,
} from "../app/lib/ai-metrics";
import {
  applyHeadCountDelta,
  getUpcomingLivestockReminders,
  livestockCopy,
  normalizeLivestockEventType,
  normalizeLivestockSpecies,
} from "../app/lib/livestock";
import {
  aggregateOutbreakOverview,
  classifyOutbreakSeverity,
  resolveCanonicalRegionId,
} from "../app/lib/pest-alerts.server";
import {
  detectWhatsAppLang,
  formatDiagnosisWhatsAppMessage,
  formatLedgerConfirmationMessage,
  formatWeatherWhatsAppMessage,
  isCancelText,
  isConfirmationText,
  looksLikeLedgerCommand,
  normalizeAudioMimeType,
  normalizeImageMimeType,
} from "../app/lib/whatsapp-bot.server";
import {
  buildLabeledDatasetRow,
  csvCell,
  formatDatasetCsv,
  formatDatasetJson,
  formatDatasetJsonl,
} from "../app/lib/dataset-export.server";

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
    expect(paths).toContain("api/alerts-check");
    expect(paths).toContain("api/morning-briefing");
    expect(paths).toContain("api/whatsapp-webhook");
    expect(paths).toContain("api/admin-export");
  });

  it("provides complete ar/fr/en translations across modules", () => {
    for (const lang of ["ar", "fr", "en"] as const) {
      expect(translations[lang].nav.diagnostic).toBeTruthy();
      expect(translations[lang].nav.weather).toBeTruthy();
      expect(translations[lang].nav.calendar).toBeTruthy();
      expect(translations[lang].nav.farm).toBeTruthy();
      expect(diagnosticCopy[lang].headline).toBeTruthy();
      expect(weatherCopy[lang].irrigation.title).toBeTruthy();
      expect(calendarCopy[lang].items.length).toBeGreaterThanOrEqual(12);
      const coveredMonths = new Set(
        calendarCopy[lang].items.flatMap((item) => item.monthNumbers)
      );
      for (let m = 1; m <= 12; m++) {
        expect(coveredMonths.has(m)).toBe(true);
      }
      for (const item of calendarCopy[lang].items) {
        expect(item.illustration).toBeTruthy();
        expect(item.voiceScript.length).toBeGreaterThan(20);
        expect(item.durationSec).toBe(30);
      }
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
    expect(normalizeRegionId("souss_haouz")).toBe("souss_massa");
    expect(normalizeRegionId("tanger_tetouan_al_hoceima")).toBe("tanger_tetouan_al_hoceima");
    expect(normalizeRegionId("unknown")).toBe("marrakech_safi");
    expect(normalizeCropId("citrus")).toBe("citrus");
    expect(normalizeCropId("unknown")).toBe("olive");
  });

  it("matches parcel crop IDs to multilingual calendar cards", () => {
    expect(doesCalendarCardMatchCrop("الزيتون واللوز وحب الملوك", "olive")).toBe(true);
    expect(doesCalendarCardMatchCrop("Agrumes et vergers", "olive")).toBe(false);
    expect(doesCalendarCardMatchCrop("All orchards & vegetables", "citrus")).toBe(true);
    expect(doesCalendarCardMatchCrop("Citrus groves", "citrus")).toBe(true);
  });

  it("builds WhatsApp Cloud API text and template payloads", () => {
    const textPayload = buildWhatsAppPayload({
      toDigits: "212612345678",
      bodyText: "Hello farmer",
    });
    expect(textPayload.type).toBe("text");
    expect(textPayload.to).toBe("212612345678");

    const templatePayload = buildWhatsAppPayload({
      toDigits: "212612345678",
      bodyText: "Fallback",
      templateName: "naturella_review_alert",
      templateLanguage: "fr",
      templateParams: ["Olivier", "Dr. Bennani", "Taillez les branches"],
    });
    expect(templatePayload.type).toBe("template");
    expect(
      (templatePayload.template as { name: string }).name
    ).toBe("naturella_review_alert");
  });

  it("normalizes farm voice commands for parcels and expenses", () => {
    expect(normalizeCropType("الزيتون")).toBe("olive");
    expect(normalizeCropType("amandier")).toBe("almond");
    expect(normalizeRegionType("سوس")).toBe("souss_massa");
    expect(normalizeRegionType("الداخلة")).toBe("dakhla_oued_ed_dahab");
    expect(normalizeActivityType("سقي")).toBe("irrigation");
    expect(normalizeActivityType("بيع المحصول")).toBe("harvest");

    const parcels = [
      { id: "507f1f77bcf86cd799439011", name: "بستان الزيتون", cropType: "olive", region: "atlas" },
    ];

    const expenseCmd = normalizeFarmVoiceResult(
      {
        intent: "add_activity",
        transcript: "خلصت 200 درهم في الغبار",
        activity: {
          type: "fertilizing",
          title: "شراء الغبار",
          costMad: 200,
          revenueMad: 0,
          date: "2026-12-22",
        },
      },
      { lang: "ar", parcels, todayIso: "2026-12-22" }
    );
    expect(expenseCmd.kind).toBe("add_activity");
    if (expenseCmd.kind === "add_activity") {
      expect(expenseCmd.activity.parcelId).toBe("507f1f77bcf86cd799439011");
      expect(expenseCmd.activity.type).toBe("fertilizing");
      expect(expenseCmd.activity.costMad).toBe(200);
      expect(expenseCmd.spokenSummary).toContain("200");
    }

    const parcelCmd = normalizeFarmVoiceResult(
      {
        intent: "add_parcel",
        transcript: "Add almond field with 40 trees",
        parcel: {
          name: "South Almond",
          cropType: "almond",
          region: "atlas",
          treeCount: 40,
          areaHa: 1.5,
        },
      },
      { lang: "en", parcels: [], todayIso: "2026-12-22" }
    );
    expect(parcelCmd.kind).toBe("add_parcel");
    if (parcelCmd.kind === "add_parcel") {
      expect(parcelCmd.parcel.cropType).toBe("almond");
      expect(parcelCmd.parcel.treeCount).toBe(40);
      expect(parcelCmd.parcel.areaHa).toBe(1.5);
    }

    expect(normalizeVoiceLivestockSpecies("نعاج الصردي")).toBe("sheep");
    expect(normalizeVoiceLivestockSpecies("vache laitière")).toBe("cow");
    expect(normalizeVoiceLivestockSpecies("دجاج")).toBe("poultry");
    expect(normalizeVoiceLivestockSpecies("خلايا نحل")).toBe("beehive");
    expect(normalizeVoiceLivestockEventType("علف وشعير")).toBe("feed");
    expect(normalizeVoiceLivestockEventType("تلقيح")).toBe("vaccination");
    expect(normalizeVoiceLivestockEventType("بيع الحليب")).toBe("milk_eggs");
    expect(normalizeVoiceLivestockEventType("شريت بقرة")).toBe("purchase");

    const groups = [
      { id: "607f1f77bcf86cd799439022", name: "نعاج الصردي", species: "sheep", count: 12 },
      { id: "607f1f77bcf86cd799439033", name: "أبقار الحليب", species: "cow", count: 3 },
    ];

    const addHerdCmd = normalizeFarmVoiceResult(
      {
        intent: "add_livestock",
        transcript: "زيد 10 ماعز",
        livestock: { name: "ماعز الأطلس", species: "goat", count: 10 },
      },
      { lang: "ar", parcels, livestockGroups: groups, todayIso: "2026-12-23" }
    );
    expect(addHerdCmd.kind).toBe("add_livestock");
    if (addHerdCmd.kind === "add_livestock") {
      expect(addHerdCmd.livestock.species).toBe("goat");
      expect(addHerdCmd.livestock.count).toBe(10);
    }

    const saleCmd = normalizeFarmVoiceResult(
      {
        intent: "add_livestock_event",
        transcript: "بعت 2 خرفان ب 3200 درهم",
        livestockEvent: {
          species: "sheep",
          type: "sale",
          title: "بيع 2 خرفان",
          headCountDelta: 2, // should auto-flip to -2 for sales
          revenueMad: 3200,
          costMad: 0,
          date: "2026-12-23",
        },
      },
      { lang: "ar", parcels, livestockGroups: groups, todayIso: "2026-12-23" }
    );
    expect(saleCmd.kind).toBe("add_livestock_event");
    if (saleCmd.kind === "add_livestock_event") {
      expect(saleCmd.livestockEvent.groupId).toBe("607f1f77bcf86cd799439022");
      expect(saleCmd.livestockEvent.headCountDelta).toBe(-2);
      expect(saleCmd.livestockEvent.revenueMad).toBe(3200);
    }

    for (const lang of ["ar", "fr", "en"] as const) {
      expect(farmCopy[lang].voice.tapToSpeak).toBeTruthy();
      expect(farmCopy[lang].voice.examples.length).toBeGreaterThanOrEqual(3);
    }
  });

  it("formats labeled dataset exports safely without farmer PII", () => {
    const sample = {
      id: "507f1f77bcf86cd799439011",
      createdAt: new Date("2026-12-20T10:00:00.000Z"),
      lang: "ar",
      cropType: "olive",
      plantPart: "leaf",
      region: "atlas",
      farmerNote: "=HYPERLINK(\"http://bad\")",
      isPlant: true,
      imageQuality: "good",
      plantName: "Olivier",
      healthStatus: "warning",
      confidence: "high",
      summary: "Taches circulaires d'œil de paon",
      darijaSummary: "بقع عين الطاووس على الورقة",
      possibleProblems: [
        { name: "Œil de paon", category: "fungal", likelihood: "high" },
      ],
      immediateSteps: ["Tailler les branches basses"],
      preventionTips: ["Aérer la canopée"],
      safetyWarning: "Consulter ONCA avant traitement",
      needsAgronomist: true,
      providerUsed: "gemini",
      thumbnailDataUrl: "data:image/jpeg;base64,thumb",
      imageDataUrl: "data:image/jpeg;base64,full",
      followUps: [
        {
          question: "واش كاين خطر على النحل؟",
          answer: "لا ترش أثناء الإزهار.",
          createdAt: new Date("2026-12-20T10:05:00.000Z"),
        },
      ],
      reviewStatus: "reviewed",
      agronomistNote: "Confirmé : œil de paon",
      reviewedBy: "Eng. Bennani",
      reviewedAt: new Date("2026-12-21T08:00:00.000Z"),
    };

    const rowNoImg = buildLabeledDatasetRow(sample, { includeImages: false });
    expect(rowNoImg.hasImage).toBe(true);
    expect(rowNoImg.imageDataUrl).toBeUndefined();
    expect("farmerPhone" in rowNoImg).toBe(false);

    const rowWithImg = buildLabeledDatasetRow(sample, { includeImages: true });
    expect(rowWithImg.imageDataUrl).toBe("data:image/jpeg;base64,full");

    // Neutralizes CSV formula injection
    expect(csvCell('=SUM(A1:A2)')).toBe("'=SUM(A1:A2)");
    expect(csvCell('hello, "world"')).toBe('"hello, ""world"""');

    const csv = formatDatasetCsv([rowNoImg], { includeImages: false });
    expect(csv.startsWith("\uFEFF")).toBe(true);
    expect(csv).toContain("agronomistNote");
    expect(csv).toContain("Confirmé : œil de paon");
    expect(csv).toContain("'=HYPERLINK");

    const json = JSON.parse(
      formatDatasetJson([rowNoImg], {
        statusFilter: "labeled",
        includeImages: false,
      })
    );
    expect(json.count).toBe(1);
    expect(json.records[0].reviewedBy).toBe("Eng. Bennani");

    const jsonlLines = formatDatasetJsonl([rowNoImg]).trim().split("\n");
    expect(jsonlLines).toHaveLength(1);
    expect(JSON.parse(jsonlLines[0]).id).toBe(sample.id);
  });

  it("verifies WhatsApp signatures and formats interactive bot messages", () => {
    const body = JSON.stringify({ entry: [] });
    const secret = "test-meta-secret";
    const expected = crypto
      .createHmac("sha256", secret)
      .update(body, "utf8")
      .digest("hex");
    expect(verifyWhatsAppSignature(body, `sha256=${expected}`, secret)).toBe(true);
    expect(verifyWhatsAppSignature(body, "sha256=deadbeef", secret)).toBe(false);
    expect(verifyWhatsAppSignature(body, null, secret)).toBe(false);

    const interactivePayload = buildWhatsAppPayload({
      toDigits: "212612345678",
      bodyText: "Confirm?",
      buttons: [
        { id: "confirm_ledger", title: "✅ سجل" },
        { id: "cancel_ledger", title: "❌ إلغاء" },
      ],
    });
    expect(interactivePayload.type).toBe("interactive");
    expect(
      ((interactivePayload.interactive as { action: { buttons: unknown[] } }).action.buttons)
    ).toHaveLength(2);

    expect(detectWhatsAppLang("خلصت 200 درهم في الغبار")).toBe("ar");
    expect(detectWhatsAppLang("Bonjour, quelle météo pour mes oliviers ?")).toBe("fr");
    expect(detectWhatsAppLang("Hello, what is the weather today?")).toBe("en");
    expect(detectWhatsAppLang("12345", "fr")).toBe("fr");

    expect(isConfirmationText("واخا")).toBe(true);
    expect(isConfirmationText("confirm_ledger")).toBe(true);
    expect(isConfirmationText("oui")).toBe(true);
    expect(isCancelText("إلغاء")).toBe(true);
    expect(isCancelText("cancel_ledger")).toBe(true);
    expect(isCancelText("non")).toBe(true);

    expect(looksLikeLedgerCommand("خلصت 200 درهم في الدوا")).toBe(true);
    expect(looksLikeLedgerCommand("j'ai dépensé 150 dh pour engrais")).toBe(true);
    expect(looksLikeLedgerCommand("فوقاش نسقي الزيتون؟")).toBe(false);

    expect(normalizeImageMimeType("image/jpg")).toBe("image/jpeg");
    expect(normalizeImageMimeType("image/webp; charset=utf-8")).toBe("image/webp");
    expect(normalizeImageMimeType("application/pdf")).toBeNull();
    expect(normalizeAudioMimeType("audio/ogg; codecs=opus")).toBe("audio/ogg");
    expect(normalizeAudioMimeType("audio/x-m4a")).toBe("audio/mp4");

    const diagText = formatDiagnosisWhatsAppMessage(
      {
        isPlant: true,
        imageQuality: "good",
        plantName: "الزيتون",
        healthStatus: "urgent",
        confidence: "high",
        summary: "إصابة واضحة بعين الطاووس",
        darijaSummary: "الورقة فيها عين الطاووس.",
        possibleProblems: [
          {
            name: "عين الطاووس",
            category: "disease",
            likelihood: "high",
            explanation: "بقع دائرية",
          },
        ],
        immediateSteps: ["قلم الأغصان المتضررة", "حسن التهوية"],
        preventionTips: [],
        safetyWarning: "استشر خبير ONCA",
        needsAgronomist: true,
        providerUsed: "Gemini",
      },
      "ar",
      "https://naturella.info"
    );
    expect(diagText).toContain("الزيتون");
    expect(diagText).toContain("عين الطاووس");
    expect(diagText).toContain("https://naturella.info/diagnostic");

    const ledgerText = formatLedgerConfirmationMessage(
      {
        kind: "add_activity",
        transcript: "خلصت 200 درهم",
        spokenSummary: "غادي نسجلو 200 درهم، واش متأكد؟",
        parcel: null,
        activity: {
          parcelId: null,
          parcelNameHint: null,
          type: "fertilizing",
          title: "شراء الغبار",
          costMad: 200,
          revenueMad: 0,
          date: "2026-12-22",
        },
      },
      "ar"
    );
    expect(ledgerText).toContain("200");
    expect(ledgerText).toContain("شراء الغبار");

    const weatherText = formatWeatherWhatsAppMessage(
      {
        regionId: "marrakech_safi",
        latitude: 31.63,
        longitude: -8.01,
        cropId: "olive",
        fetchedAt: "2026-12-22T12:00:00Z",
        isLive: true,
        current: { temperature: 22, humidity: 45, windSpeed: 10, precipitation: 0 },
        primaryAlert: "good_to_spray",
        alerts: ["good_to_spray"],
        daily: [
          {
            date: "2026-12-22",
            tempMax: 24,
            tempMin: 10,
            rainMm: 0,
            rainProb: 10,
            windMaxKmh: 12,
            et0Mm: 4.5,
            sprayStatus: "good_to_spray",
          },
        ],
        irrigation: {
          cropId: "olive",
          soilType: "loam",
          irrigationType: "drip",
          isRainfed: false,
          dripSavingsPercent: 0,
          baseAmountPerUnit: 45,
          adjustedAmountPerUnit: 45,
          unitType: "tree",
          intervalDays: 4,
          skipDueToRain: false,
          heatBoostApplied: false,
          bestWindow: "dusk",
        },
      },
      "fr",
      "https://naturella.info"
    );
    expect(weatherText).toContain("45 L/arbre");
    expect(weatherText).toContain("marrakech_safi");
  });

  it("aggregates regional outbreak clusters and classifies severity accurately", () => {
    expect(resolveCanonicalRegionId("فاس")).toBe("fes_meknes");
    expect(resolveCanonicalRegionId("Agadir / Taroudant")).toBe("souss_massa");
    expect(resolveCanonicalRegionId("Kenitra")).toBe("rabat_sale_kenitra");
    expect(resolveCanonicalRegionId("Errachidia")).toBe("draa_tafilalet");
    expect(resolveCanonicalRegionId("Ouirgane")).toBe("marrakech_safi");
    expect(resolveCanonicalRegionId("Oujda")).toBe("oriental");
    expect(resolveCanonicalRegionId("Casablanca")).toBe("casablanca_settat");
    expect(resolveCanonicalRegionId("Dakhla")).toBe("dakhla_oued_ed_dahab");
    expect(resolveCanonicalRegionId("Laayoune")).toBe("laayoune_sakia_el_hamra");
    expect(resolveCanonicalRegionId("Guelmim")).toBe("guelmim_oued_noun");
    expect(resolveCanonicalRegionId("Beni Mellal")).toBe("beni_mellal_khenifra");
    expect(resolveCanonicalRegionId("Tangier")).toBe("tanger_tetouan_al_hoceima");

    expect(
      classifyOutbreakSeverity({
        totalScans: 0,
        urgentCount: 0,
        attentionCount: 0,
        needsAgronomistCount: 0,
      })
    ).toBe("none");
    expect(
      classifyOutbreakSeverity({
        totalScans: 3,
        urgentCount: 2,
        attentionCount: 1,
        needsAgronomistCount: 2,
      })
    ).toBe("high");
    expect(
      classifyOutbreakSeverity({
        totalScans: 2,
        urgentCount: 0,
        attentionCount: 2,
        needsAgronomistCount: 0,
      })
    ).toBe("medium");

    const overview = aggregateOutbreakOverview({
      windowDays: 30,
      farmerCountsByRegion: { marrakech_safi: 12, souss_massa: 4 },
      pushCountsByRegion: { marrakech_safi: 8 },
      rows: [
        {
          id: "1",
          region: "Ouirgane",
          plantName: "Olivier",
          cropType: "olive",
          healthStatus: "urgent",
          needsAgronomist: true,
          reviewStatus: "pending",
          possibleProblems: [
            { name: "Peacock spot", category: "disease", likelihood: "high" },
          ],
          createdAt: new Date("2026-12-20T10:00:00Z"),
        },
        {
          id: "2",
          region: "atlas",
          plantName: "Olivier",
          cropType: "olive",
          healthStatus: "urgent",
          needsAgronomist: true,
          reviewStatus: "pending",
          possibleProblems: [
            { name: "Peacock spot", category: "disease", likelihood: "high" },
          ],
          createdAt: new Date("2026-12-21T10:00:00Z"),
        },
        {
          id: "3",
          region: "Agadir",
          plantName: "Tomate",
          cropType: "tomato_veg",
          healthStatus: "healthy",
          needsAgronomist: false,
          reviewStatus: "resolved",
          possibleProblems: [],
          createdAt: new Date("2026-12-22T10:00:00Z"),
        },
      ],
    });

    expect(overview.regions).toHaveLength(12);
    const marrakech = overview.regions.find((r) => r.regionId === "marrakech_safi")!;
    expect(marrakech.totalScans).toBe(2);
    expect(marrakech.urgentCount).toBe(2);
    expect(marrakech.severity).toBe("high");
    expect(marrakech.farmerReachCount).toBe(12);
    expect(marrakech.pushReachCount).toBe(8);
    expect(marrakech.topProblems[0].problemName).toBe("Peacock spot");
    expect(marrakech.topProblems[0].reportCount).toBe(2);

    const souss = overview.regions.find((r) => r.regionId === "souss_massa")!;
    expect(souss.totalScans).toBe(1);
    expect(souss.severity).toBe("low");
    const dakhla = overview.regions.find((r) => r.regionId === "dakhla_oued_ed_dahab")!;
    expect(dakhla.totalScans).toBe(0);
    expect(dakhla.severity).toBe("none");
    expect(overview.clusters[0].problemName).toBe("Peacock spot");
  });

  it("handles livestock species, headcount deltas, and vet reminders", () => {
    expect(normalizeLivestockSpecies("sheep")).toBe("sheep");
    expect(normalizeLivestockSpecies("cow")).toBe("cow");
    expect(normalizeLivestockSpecies("beehive")).toBe("beehive");
    expect(normalizeLivestockSpecies("unknown")).toBe("sheep");

    expect(normalizeLivestockEventType("vaccination")).toBe("vaccination");
    expect(normalizeLivestockEventType("purchase")).toBe("purchase");
    expect(normalizeLivestockEventType("milk_eggs")).toBe("milk_eggs");
    expect(normalizeLivestockEventType("unknown")).toBe("feed");

    expect(applyHeadCountDelta(10, 3)).toBe(13);
    expect(applyHeadCountDelta(2, -5)).toBe(0);

    const now = new Date("2026-12-22T12:00:00Z");
    const reminders = getUpcomingLivestockReminders(
      [
        {
          id: "e1",
          groupId: "g1",
          type: "vaccination",
          title: "Sheep pox vaccine",
          headCountDelta: 0,
          costMad: 120,
          revenueMad: 0,
          date: "2026-11-22T12:00:00Z",
          nextDueDate: "2026-12-28T12:00:00Z",
        },
        {
          id: "e2",
          groupId: "g1",
          type: "vaccination",
          title: "Next summer booster",
          headCountDelta: 0,
          costMad: 80,
          revenueMad: 0,
          date: "2026-12-22T12:00:00Z",
          nextDueDate: "2027-06-01T12:00:00Z",
        },
      ],
      now,
      14
    );
    expect(reminders).toHaveLength(1);
    expect(reminders[0].id).toBe("e1");

    for (const lang of ["ar", "fr", "en"] as const) {
      expect(livestockCopy[lang].species.sheep).toBeTruthy();
      expect(livestockCopy[lang].species.cow).toBeTruthy();
      expect(livestockCopy[lang].eventTypes.vaccination).toBeTruthy();
    }
  });

  it("adjusts irrigation plans for Moroccan soil type, system, and GPS bounds", () => {
    expect(normalizeSoilType("clay")).toBe("clay");
    expect(normalizeSoilType("unknown")).toBe("loam");
    expect(normalizeIrrigationType("flood")).toBe("flood");
    expect(normalizeIrrigationType("unknown")).toBe("drip");
    expect(parseMoroccoLat("31.1742")).toBe(31.1742);
    expect(parseMoroccoLat("50")).toBeNull();
    expect(parseMoroccoLon("-8.0751")).toBe(-8.0751);
    expect(parseMoroccoLon("12")).toBeNull();

    const baseDay = {
      date: "2026-12-22",
      tempMax: 24,
      tempMin: 11,
      rainMm: 0,
      rainProb: 10,
      windMaxKmh: 10,
      et0Mm: 4.5,
      sprayStatus: "good_to_spray" as const,
    };

    const dripLoam = computeIrrigationPlan("olive", baseDay, {
      soilType: "loam",
      irrigationType: "drip",
    });
    expect(dripLoam.adjustedAmountPerUnit).toBe(45);
    expect(dripLoam.intervalDays).toBe(4);
    expect(dripLoam.dripSavingsPercent).toBe(0);

    const floodClay = computeIrrigationPlan("olive", baseDay, {
      soilType: "clay",
      irrigationType: "flood",
    });
    expect(floodClay.adjustedAmountPerUnit).toBeGreaterThan(dripLoam.adjustedAmountPerUnit);
    expect(floodClay.intervalDays).toBe(5);
    expect(floodClay.dripSavingsPercent).toBe(31);

    const sandyDrip = computeIrrigationPlan("olive", baseDay, {
      soilType: "sandy",
      irrigationType: "drip",
    });
    expect(sandyDrip.adjustedAmountPerUnit).toBeLessThan(dripLoam.adjustedAmountPerUnit);
    expect(sandyDrip.intervalDays).toBe(3);

    const rainfed = computeIrrigationPlan("olive", baseDay, {
      soilType: "loam",
      irrigationType: "rainfed",
    });
    expect(rainfed.isRainfed).toBe(true);
    expect(rainfed.adjustedAmountPerUnit).toBe(0);
  });

  it("computes AI accuracy metrics and structured agronomist labels", () => {
    expect(normalizeAgronomistCategory("disease")).toBe("disease");
    expect(normalizeAgronomistCategory("invalid")).toBeNull();
    expect(normalizeAgronomistSeverity("urgent")).toBe("urgent");
    expect(normalizeAgronomistSeverity("invalid")).toBeNull();

    const metrics = computeAiAccuracyMetrics([
      {
        providerUsed: "Naturella AI",
        healthStatus: "urgent",
        reviewStatus: "reviewed",
        agronomistLabel: "Olive Peacock Spot",
        agronomistCategory: "disease",
        agronomistSeverity: "urgent",
        aiAgreed: true,
      },
      {
        providerUsed: "Naturella AI",
        healthStatus: "attention",
        reviewStatus: "resolved",
        agronomistLabel: "Iron chlorosis",
        agronomistCategory: "nutrient",
        agronomistSeverity: "urgent",
        aiAgreed: false,
      },
      {
        providerUsed: "Groq (llama-4-scout)",
        healthStatus: "healthy",
        reviewStatus: "pending",
        aiAgreed: null,
      },
    ]);

    expect(metrics.totalScans).toBe(3);
    expect(metrics.reviewedScans).toBe(2);
    expect(metrics.labeledScans).toBe(2);
    expect(metrics.judgedScans).toBe(2);
    expect(metrics.agreedCount).toBe(1);
    expect(metrics.disagreedCount).toBe(1);
    expect(metrics.agreementRatePct).toBe(50);
    expect(metrics.severityMismatches).toBe(1);
    expect(metrics.byProvider[0].provider).toBe("Naturella AI");
    expect(metrics.byProvider[0].agreementRatePct).toBe(50);
    expect(metrics.byCategory.map((c) => c.category)).toContain("disease");
  });

  it("builds personalized trilingual morning briefings with audio script", () => {
    const task = pickSeasonalTaskForFarm("ar", "olive", 12);
    expect(task).not.toBeNull();

    const briefing = buildMorningBriefing({
      lang: "fr",
      farmerName: "Hassan Benali",
      cropId: "olive",
      now: new Date("2026-12-22T07:00:00Z"),
      weather: {
        regionId: "marrakech_safi",
        latitude: 31.63,
        longitude: -8.01,
        isExactGps: true,
        cropId: "olive",
        fetchedAt: "2026-12-22T07:00:00Z",
        isLive: true,
        current: { temperature: 16, humidity: 55, windSpeed: 8, precipitation: 0 },
        primaryAlert: "good_to_spray",
        alerts: ["good_to_spray"],
        daily: [
          {
            date: "2026-12-22",
            tempMax: 21,
            tempMin: 8,
            rainMm: 0,
            rainProb: 5,
            windMaxKmh: 12,
            et0Mm: 3.8,
            sprayStatus: "good_to_spray",
          },
        ],
        irrigation: {
          cropId: "olive",
          soilType: "loam",
          irrigationType: "drip",
          isRainfed: false,
          dripSavingsPercent: 0,
          baseAmountPerUnit: 45,
          adjustedAmountPerUnit: 38,
          unitType: "tree",
          intervalDays: 4,
          skipDueToRain: false,
          heatBoostApplied: false,
          bestWindow: "dusk",
        },
      },
      pestAlerts: [
        {
          id: "p1",
          region: "atlas",
          problemName: "Œil de paon",
          cropName: "Olivier",
          reportCount: 3,
          lastReportedAt: "2026-12-21T10:00:00Z",
        },
      ],
      livestockEvents: [
        {
          id: "e1",
          groupId: "g1",
          type: "vaccination",
          title: "Vaccin brebis",
          headCountDelta: 0,
          costMad: 100,
          revenueMad: 0,
          date: "2026-11-22T00:00:00Z",
          nextDueDate: "2026-12-25T00:00:00Z",
        },
      ],
    });

    expect(briefing.greeting).toContain("Hassan");
    expect(briefing.bullets.map((b) => b.id)).toEqual([
      "weather",
      "irrigation",
      "task",
      "pest",
      "livestock",
    ]);
    expect(briefing.alertCount).toBe(2);
    expect(briefing.spokenScript).toContain("38 L/arbre");
    expect(briefing.spokenScript).not.toContain("ليوم");
    expect(briefing.whatsappText).toContain("Œil de paon");
  });
});
