import { calendarCopy, type CalendarCardItem } from "../i18n/calendar";
import type { Language } from "../i18n/translations";
import { doesCalendarCardMatchCrop } from "./crop-mapping";
import {
  getUpcomingLivestockReminders,
  type LivestockEventItem,
} from "./livestock";
import type { RegionalPestAlert } from "./pest-alerts.server";
import type { WeatherCompanionData } from "./weather-irrigation.server";

export interface MorningBriefingInput {
  lang: Language;
  farmerName: string;
  cropId?: string | null;
  weather?: WeatherCompanionData | null;
  pestAlerts?: RegionalPestAlert[];
  livestockEvents?: LivestockEventItem[];
  now?: Date;
}

export interface MorningBriefingBullet {
  id: "weather" | "irrigation" | "task" | "pest" | "livestock";
  tone: "normal" | "good" | "warning" | "urgent";
  label: string;
  text: string;
}

export interface MorningBriefingResult {
  headline: string;
  greeting: string;
  dateLabel: string;
  bullets: MorningBriefingBullet[];
  spokenScript: string;
  whatsappText: string;
  alertCount: number;
}

export function pickSeasonalTaskForFarm(
  lang: Language,
  cropId?: string | null,
  monthNumber = new Date().getMonth() + 1
): CalendarCardItem | null {
  const items = calendarCopy[lang].items;
  const inMonth = items.filter((item) => item.monthNumbers.includes(monthNumber));
  if (inMonth.length === 0) return items[0] ?? null;

  if (cropId) {
    const matched = inMonth.find((item) =>
      doesCalendarCardMatchCrop(item.crop, cropId)
    );
    if (matched) return matched;
  }

  return inMonth[0];
}

export function buildMorningBriefing(
  input: MorningBriefingInput
): MorningBriefingResult {
  const now = input.now ?? new Date();
  const monthNumber = now.getMonth() + 1;
  const firstName = input.farmerName.trim().split(/\s+/)[0] || input.farmerName;
  const { lang, weather } = input;

  const dateLabel = now.toLocaleDateString(
    lang === "ar" ? "ar-MA" : lang === "fr" ? "fr-MA" : "en-US",
    { weekday: "long", day: "numeric", month: "long" }
  );

  const greeting =
    lang === "ar"
      ? `صباح الخير ${firstName}`
      : lang === "fr"
        ? `Bonjour ${firstName}`
        : `Good morning, ${firstName}`;

  const headline =
    lang === "ar"
      ? "نشرة الصباح الفلاحية"
      : lang === "fr"
        ? "Briefing agricole du matin"
        : "Morning Field Briefing";

  const bullets: MorningBriefingBullet[] = [];
  let alertCount = 0;

  // 1. Weather & spray condition
  if (weather) {
    const today = weather.daily[0];
    const tempNow = Math.round(weather.current.temperature);
    const tempMax = Math.round(today?.tempMax ?? tempNow);
    const wind = Math.round(today?.windMaxKmh ?? weather.current.windSpeed);

    const sprayCopy: Record<Language, Record<string, { text: string; tone: MorningBriefingBullet["tone"] }>> = {
      ar: {
        good_to_spray: { text: "الجو مزيان للرش والعمل في الضيعة.", tone: "good" },
        too_windy: { text: `الريح قوية (${wind} كم/س)، أجّل الرش اليوم.`, tone: "warning" },
        rain_risk: { text: "كاين احتمال الشتا، أجّل الرش.", tone: "warning" },
        heat_stress: { text: "الحرارة طالعة بزاف اليوم، خفّف العمل وقت الظهيرة.", tone: "urgent" },
        frost_risk: { text: "كاين خطر الصقيع بالليل، احمي الشجيرات.", tone: "urgent" },
      },
      fr: {
        good_to_spray: { text: "Conditions favorables pour traiter.", tone: "good" },
        too_windy: { text: `Vent fort (${wind} km/h), reportez les traitements.`, tone: "warning" },
        rain_risk: { text: "Pluie prévue, évitez de traiter aujourd'hui.", tone: "warning" },
        heat_stress: { text: "Forte chaleur attendue, évitez les heures chaudes.", tone: "urgent" },
        frost_risk: { text: "Risque de gel nocturne, protégez les jeunes pousses.", tone: "urgent" },
      },
      en: {
        good_to_spray: { text: "Good conditions to spray today.", tone: "good" },
        too_windy: { text: `Strong wind (${wind} km/h), postpone spraying.`, tone: "warning" },
        rain_risk: { text: "Rain expected, hold off on spraying.", tone: "warning" },
        heat_stress: { text: "High heat expected, avoid midday fieldwork.", tone: "urgent" },
        frost_risk: { text: "Frost risk overnight, protect young shoots.", tone: "urgent" },
      },
    };

    const spray = sprayCopy[lang][weather.primaryAlert] ?? sprayCopy[lang].good_to_spray;
    if (spray.tone === "warning" || spray.tone === "urgent") alertCount += 1;

    bullets.push({
      id: "weather",
      tone: spray.tone,
      label: lang === "ar" ? "الطقس اليوم" : lang === "fr" ? "Météo" : "Weather",
      text:
        lang === "ar"
          ? `${tempNow}°م حالياً (أعلى حرارة ${tempMax}°م). ${spray.text}`
          : lang === "fr"
            ? `${tempNow}°C actuellement (max ${tempMax}°C). ${spray.text}`
            : `${tempNow}°C now (high ${tempMax}°C). ${spray.text}`,
    });

    // 2. Irrigation guidance
    const irr = weather.irrigation;
    const unitLabel =
      lang === "ar"
        ? irr.unitType === "tree"
          ? "لتر لكل شجرة"
          : "لتر لكل متر مربع"
        : irr.unitType === "tree"
          ? "L/arbre"
          : "L/m²";

    let irrText: string;
    let irrTone: MorningBriefingBullet["tone"] = "normal";
    if (irr.isRainfed) {
      irrText =
        lang === "ar"
          ? "أرضك بورية على المطر، حافظ على رطوبة التربة بالغطاء العضوي."
          : lang === "fr"
            ? "Parcelle bour (pluviale) : privilégiez la conservation de l'humidité du sol."
            : "Rainfed parcel: focus on mulching and soil moisture retention.";
    } else if (irr.skipDueToRain) {
      irrTone = "good";
      irrText =
        lang === "ar"
          ? "توقف السقي اليوم حيث كاين المطر."
          : lang === "fr"
            ? "Pause irrigation aujourd'hui grâce à la pluie."
            : "Pause irrigation today due to expected rain.";
    } else {
      const windowTxt =
        lang === "ar"
          ? irr.bestWindow === "early_morning"
            ? "صباح بكري"
            : "العشية"
          : lang === "fr"
            ? irr.bestWindow === "early_morning"
              ? "tôt le matin"
              : "en fin de journée"
            : irr.bestWindow === "early_morning"
              ? "early morning"
              : "at dusk";
      irrText =
        lang === "ar"
          ? `عطِ ${irr.adjustedAmountPerUnit} ${unitLabel} كل ${irr.intervalDays} أيام، وأحسن وقت هو ${windowTxt}.`
          : lang === "fr"
            ? `${irr.adjustedAmountPerUnit} ${unitLabel} tous les ${irr.intervalDays} j, idéalement ${windowTxt}.`
            : `Target ${irr.adjustedAmountPerUnit} ${unitLabel} every ${irr.intervalDays} day(s), best ${windowTxt}.`;
    }

    bullets.push({
      id: "irrigation",
      tone: irrTone,
      label: lang === "ar" ? "السقي" : lang === "fr" ? "Irrigation" : "Irrigation",
      text: irrText,
    });
  }

  // 3. Seasonal crop task
  const task = pickSeasonalTaskForFarm(lang, input.cropId, monthNumber);
  if (task) {
    bullets.push({
      id: "task",
      tone: "normal",
      label:
        lang === "ar"
          ? "خدمة الموسم"
          : lang === "fr"
            ? "Tâche de saison"
            : "Seasonal task",
      text: `${task.title} — ${task.quickTip}`,
    });
  }

  // 4. Regional pest alert
  const topPest = input.pestAlerts?.[0];
  if (topPest) {
    alertCount += 1;
    bullets.push({
      id: "pest",
      tone: "urgent",
      label:
        lang === "ar"
          ? "إنذار جهوي"
          : lang === "fr"
            ? "Alerte locale"
            : "Pest alert",
      text:
        lang === "ar"
          ? `رُصد ${topPest.problemName} على ${topPest.cropName} في ${topPest.region} (${topPest.reportCount} حالات).`
          : lang === "fr"
            ? `${topPest.problemName} signalé sur ${topPest.cropName} à ${topPest.region} (${topPest.reportCount} cas).`
            : `${topPest.problemName} reported on ${topPest.cropName} in ${topPest.region} (${topPest.reportCount} cases).`,
    });
  }

  // 5. Upcoming livestock vaccination reminder
  const vetReminders = getUpcomingLivestockReminders(
    input.livestockEvents ?? [],
    now,
    7
  );
  if (vetReminders.length > 0) {
    const first = vetReminders[0];
    alertCount += 1;
    const dueDate = first.nextDueDate
      ? new Date(first.nextDueDate).toLocaleDateString(
          lang === "ar" ? "ar-MA" : lang === "fr" ? "fr-MA" : "en-US"
        )
      : "";
    bullets.push({
      id: "livestock",
      tone: "warning",
      label:
        lang === "ar"
          ? "تذكير الماشية"
          : lang === "fr"
            ? "Rappel élevage"
            : "Livestock reminder",
      text:
        lang === "ar"
          ? `${first.title}${dueDate ? ` — موعد: ${dueDate}` : ""}.`
          : lang === "fr"
            ? `${first.title}${dueDate ? ` — prévu le ${dueDate}` : ""}.`
            : `${first.title}${dueDate ? ` — due ${dueDate}` : ""}.`,
    });
  }

  const introLine =
    lang === "ar"
      ? `${greeting}. ${headline} ليوم ${dateLabel}.`
      : lang === "fr"
        ? `${greeting}. ${headline} du ${dateLabel}.`
        : `${greeting}. ${headline} for ${dateLabel}.`;

  const spokenScript = [
    introLine,
    ...bullets.map((b) => `${b.label}: ${b.text}`),
    lang === "ar"
      ? "بالتوفيق في ضيعتك اليوم!"
      : lang === "fr"
        ? "Bonne journée dans vos parcelles !"
        : "Have a great day on your farm!",
  ].join(" ");

  const whatsappText = [
    `☀️ *${greeting} — ${headline}*`,
    ...bullets.map((b) => `• *${b.label}:* ${b.text}`),
  ]
    .join("\n")
    .slice(0, 950);

  return {
    headline,
    greeting,
    dateLabel,
    bullets,
    spokenScript,
    whatsappText,
    alertCount,
  };
}
