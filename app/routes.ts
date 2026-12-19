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
] satisfies RouteConfig;
