import storeProfileDefaults from "../data/store-profile.json";
import type { MenuView, Setting, StoreProfile } from "../types/domain";
import { jsonRepository } from "../repositories/json.repository";

function readSettings(): Setting[] {
  return jsonRepository.read<Setting[]>("settings.json");
}

function writeSettings(settings: Setting[]): void {
  jsonRepository.write("settings.json", settings);
}

function configuredText(key: string, fallback: string): string {
  return process.env[key]?.trim() || fallback;
}

function normalizePhoneNumber(value: string): string {
  return value.replace(/\D/g, "");
}

function configuredColor(key: string, fallback: string): string {
  const value = process.env[key]?.trim() || fallback;
  return /^#[\da-f]{6}$/i.test(value) ? value : fallback;
}

function configuredLocale(): string {
  const value = configuredText("STORE_LOCALE", storeProfileDefaults.locale);
  try {
    new Intl.DateTimeFormat(value);
    return value;
  } catch {
    return storeProfileDefaults.locale;
  }
}

function configuredCurrency(): string {
  const value = configuredText("STORE_CURRENCY", storeProfileDefaults.currency);
  try {
    new Intl.NumberFormat("en", { style: "currency", currency: value });
    return value;
  } catch {
    return storeProfileDefaults.currency;
  }
}

function configuredTimeZone(): string {
  const value = configuredText("STORE_TIME_ZONE", storeProfileDefaults.timeZone);
  try {
    new Intl.DateTimeFormat("en", { timeZone: value });
    return value;
  } catch {
    return storeProfileDefaults.timeZone;
  }
}

function configuredLogoPath(): string {
  const value = configuredText("STORE_LOGO_PATH", storeProfileDefaults.logoPath);
  if (value.startsWith("/") && !value.startsWith("//")) return value;
  try {
    return new URL(value).protocol === "https:" ? value : "";
  } catch {
    return "";
  }
}

export function getStoreProfile(): StoreProfile {
  return {
    name: configuredText("STORE_NAME", storeProfileDefaults.name),
    tagline: configuredText("STORE_TAGLINE", storeProfileDefaults.tagline),
    description: configuredText("STORE_DESCRIPTION", storeProfileDefaults.description),
    locale: configuredLocale(),
    currency: configuredCurrency(),
    timeZone: configuredTimeZone(),
    logoPath: configuredLogoPath(),
    primaryColor: configuredColor("STORE_PRIMARY_COLOR", storeProfileDefaults.primaryColor),
    primaryDarkColor: configuredColor("STORE_PRIMARY_DARK_COLOR", storeProfileDefaults.primaryDarkColor),
    contact: {
      phone: configuredText("STORE_PHONE", storeProfileDefaults.contact.phone),
      email: configuredText("STORE_EMAIL", storeProfileDefaults.contact.email),
      address: configuredText("STORE_ADDRESS", storeProfileDefaults.contact.address),
      websiteUrl: configuredText("STORE_WEBSITE_URL", storeProfileDefaults.contact.websiteUrl),
      socialUrl: configuredText("STORE_SOCIAL_URL", storeProfileDefaults.contact.socialUrl),
    },
  };
}

export function getSettings(): Setting[] {
  const settings = readSettings();
  const configuredNumber = normalizePhoneNumber(process.env.STORE_WHATSAPP_NUMBER?.trim() || "");
  if (!configuredNumber) return settings;
  return settings.map((setting) =>
    setting.key === "whatsappNumber" && !setting.value
      ? { ...setting, value: configuredNumber }
      : setting,
  );
}

export function getPublicSettings() {
  const settings = readSettings();
  const whatsappNumber = normalizePhoneNumber(settings.find((setting) => setting.key === "whatsappNumber")?.value || "")
    || normalizePhoneNumber(process.env.STORE_WHATSAPP_NUMBER?.trim() || "")
    || "";
  const defaultMenuView = settings.find((setting) => setting.key === "defaultMenuView")?.value === "list" ? "list" : "cards";
  return { whatsappNumber, defaultMenuView: defaultMenuView as MenuView, storeProfile: getStoreProfile() };
}

export function updateSettings(input: { whatsappNumber: string; defaultMenuView?: MenuView }) {
  const settings = readSettings();
  const now = new Date().toISOString();
  const whatsappNumber = normalizePhoneNumber(input.whatsappNumber);
  const updates: Setting[] = [
    { key: "whatsappNumber", value: whatsappNumber, updatedAt: now },
    ...(input.defaultMenuView ? [{ key: "defaultMenuView" as const, value: input.defaultMenuView, updatedAt: now }] : []),
  ];
  const next = settings.filter((setting) => !updates.some((update) => update.key === setting.key));
  next.push(...updates);
  writeSettings(next);
  return getPublicSettings();
}
