/**
 * Shared helper mapping parcel crop IDs to keywords found in calendar card crops
 * across Arabic, French, and English translations.
 */
const CROP_CALENDAR_KEYWORDS: Record<string, string[]> = {
  olive: ["olive", "olivier", "زيتون"],
  almond: ["almond", "amandier", "لوز"],
  cherry_apple: ["cherry", "apple", "cerisier", "pommier", "حب الملوك", "تفاح"],
  citrus: ["citrus", "agrume", "حوامض", "برتقال"],
  fig_pomegranate: ["fig", "pomegranate", "figuier", "grenadier", "تين", "رمان"],
  tomato_veg: ["vegetable", "tomato", "maraîch", "légume", "tomate", "خضر", "طماطم"],
  cereals: ["cereal", "céréale", "حبوب", "قمح"],
};

export function doesCalendarCardMatchCrop(
  cardCropLabel: string,
  cropId: string
): boolean {
  const normalizedCrop = cropId.trim().toLowerCase();
  if (!normalizedCrop) return true;

  const label = cardCropLabel.toLowerCase();
  // Cards targeting "all" crops always match
  if (
    label.includes("all ") ||
    label.includes("tous ") ||
    label.includes("toutes ") ||
    label.includes("كل ")
  ) {
    return true;
  }

  const keywords = CROP_CALENDAR_KEYWORDS[normalizedCrop];
  if (!keywords) return true;

  return keywords.some((kw) => label.includes(kw));
}
