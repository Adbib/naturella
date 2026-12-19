import type { Route } from "./+types/api.morocco-places";

export interface MoroccoPlaceResult {
  id: string;
  name: string;
  admin1: string;
  latitude: number;
  longitude: number;
}

const FALLBACK_MOROCCAN_PLACES: MoroccoPlaceResult[] = [
  { id: "ouirgane", name: "Ouirgane / أوريكان", admin1: "Al Haouz", latitude: 31.174, longitude: -8.075 },
  { id: "asni", name: "Asni / أسني", admin1: "Al Haouz", latitude: 31.249, longitude: -7.981 },
  { id: "marrakech", name: "Marrakech / مراكش", admin1: "Marrakech-Safi", latitude: 31.634, longitude: -7.999 },
  { id: "fes", name: "Fès / فاس", admin1: "Fès-Meknès", latitude: 34.033, longitude: -5.0 },
  { id: "meknes", name: "Meknès / مكناس", admin1: "Fès-Meknès", latitude: 33.893, longitude: -5.547 },
  { id: "azrou", name: "Azrou / أزرو", admin1: "Ifrane", latitude: 33.434, longitude: -5.221 },
  { id: "sefrou", name: "Sefrou / صفرو", admin1: "Fès-Meknès", latitude: 33.831, longitude: -4.835 },
  { id: "agadir", name: "Agadir / أكادير", admin1: "Souss-Massa", latitude: 30.427, longitude: -9.598 },
  { id: "taroudant", name: "Taroudant / تارودانت", admin1: "Souss-Massa", latitude: 30.47, longitude: -8.876 },
  { id: "tiznit", name: "Tiznit / تزنيت", admin1: "Souss-Massa", latitude: 29.697, longitude: -9.731 },
  { id: "berkane", name: "Berkane / بركان", admin1: "Oriental", latitude: 34.92, longitude: -2.32 },
  { id: "oujda", name: "Oujda / وجدة", admin1: "Oriental", latitude: 34.681, longitude: -1.908 },
  { id: "beni-mellal", name: "Béni Mellal / بني ملال", admin1: "Béni Mellal-Khénifra", latitude: 32.337, longitude: -6.349 },
  { id: "errachidia", name: "Errachidia / الرشيدية", admin1: "Drâa-Tafilalet", latitude: 31.931, longitude: -4.424 },
  { id: "ouarzazate", name: "Ouarzazate / ورزازات", admin1: "Drâa-Tafilalet", latitude: 30.918, longitude: -6.893 },
  { id: "zagora", name: "Zagora / زاكورة", admin1: "Drâa-Tafilalet", latitude: 30.332, longitude: -5.838 },
  { id: "midelt", name: "Midelt / ميدلت", admin1: "Drâa-Tafilalet", latitude: 32.685, longitude: -4.745 },
  { id: "kenitra", name: "Kénitra / القنيطرة", admin1: "Rabat-Salé-Kénitra", latitude: 34.261, longitude: -6.58 },
  { id: "larache", name: "Larache / العرائش", admin1: "Tanger-Tétouan-Al Hoceïma", latitude: 35.193, longitude: -6.155 },
  { id: "chefchaouen", name: "Chefchaouen / شفشاون", admin1: "Tanger-Tétouan-Al Hoceïma", latitude: 35.168, longitude: -5.263 },
  { id: "settat", name: "Settat / سطات", admin1: "Casablanca-Settat", latitude: 33.001, longitude: -7.616 },
  { id: "el-jadida", name: "El Jadida / الجديدة", admin1: "Casablanca-Settat", latitude: 33.231, longitude: -8.501 },
];

export async function loader({ request }: Route.LoaderArgs) {
  const url = new URL(request.url);
  const query = (url.searchParams.get("q") || "").trim();
  const langParam = url.searchParams.get("lang");
  const lang =
    langParam === "ar" || langParam === "fr" || langParam === "en"
      ? langParam
      : "fr";

  if (query.length < 2) {
    return Response.json({ places: FALLBACK_MOROCCAN_PLACES.slice(0, 10) });
  }

  const lowerQ = query.toLowerCase();
  const localMatches = FALLBACK_MOROCCAN_PLACES.filter(
    (p) =>
      p.name.toLowerCase().includes(lowerQ) ||
      p.admin1.toLowerCase().includes(lowerQ)
  );

  try {
    const geoUrl = new URL("https://geocoding-api.open-meteo.com/v1/search");
    geoUrl.searchParams.set("name", query);
    geoUrl.searchParams.set("count", "15");
    geoUrl.searchParams.set("language", lang);
    geoUrl.searchParams.set("countryCode", "MA");
    geoUrl.searchParams.set("format", "json");

    const response = await fetch(geoUrl.toString(), {
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) {
      throw new Error(`Geocoding HTTP ${response.status}`);
    }

    const data = (await response.json()) as {
      results?: Array<{
        id?: number;
        name?: string;
        admin1?: string;
        admin2?: string;
        latitude?: number;
        longitude?: number;
        country_code?: string;
      }>;
    };

    const apiPlaces: MoroccoPlaceResult[] = (data.results ?? [])
      .filter(
        (item) =>
          item.country_code === "MA" &&
          typeof item.name === "string" &&
          typeof item.latitude === "number" &&
          typeof item.longitude === "number"
      )
      .map((item) => ({
        id: String(item.id ?? `${item.latitude}-${item.longitude}`),
        name: item.name as string,
        admin1: [item.admin2, item.admin1].filter(Boolean).join(" • "),
        latitude: Number((item.latitude as number).toFixed(4)),
        longitude: Number((item.longitude as number).toFixed(4)),
      }));

    if (apiPlaces.length > 0) {
      return Response.json({ places: apiPlaces });
    }
  } catch (error) {
    console.warn("Open-Meteo geocoding failed, using local fallback:", error);
  }

  return Response.json({ places: localMatches });
}
