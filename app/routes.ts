import { type RouteConfig, index, route } from "@react-router/dev/routes";

export default [
  index("routes/home.tsx"),
  route("diagnostic", "routes/diagnostic.tsx"),
  route("assistant", "routes/assistant.tsx"),
  route("weather", "routes/weather.tsx"),
  route("calendar", "routes/calendar.tsx"),
  route("farm", "routes/farm.tsx"),
  route("admin", "routes/admin.tsx"),
  route("api/morocco-places", "routes/api.morocco-places.ts"),
  route("api/push-subscribe", "routes/api.push-subscribe.ts"),
  route("api/alerts-check", "routes/api.alerts-check.ts"),
  route("api/morning-briefing", "routes/api.morning-briefing.ts"),
  route("api/whatsapp-webhook", "routes/api.whatsapp-webhook.ts"),
  route("api/admin-export", "routes/api.admin-export.ts"),
] satisfies RouteConfig;
