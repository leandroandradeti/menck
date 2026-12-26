import catalog from "./catalog.json";
import settings from "./settings.json";
import users from "./users.json";
import orders from "./orders.json";

export const staticData = {
  "catalog.json": catalog,
  "settings.json": settings,
  "users.json": users,
  "orders.json": orders,
} as const;
