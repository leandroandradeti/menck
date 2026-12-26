import type { MenuView, Setting } from "../types/domain";
import { jsonRepository } from "../repositories/json.repository";

function readSettings(): Setting[] {
  return jsonRepository.read<Setting[]>("settings.json");
}

function writeSettings(settings: Setting[]): void {
  jsonRepository.write("settings.json", settings);
}

export function getSettings(): Setting[] {
  return readSettings();
}

export function getPublicSettings() {
  const settings = readSettings();
  const whatsappNumber = settings.find((setting) => setting.key === "whatsappNumber")?.value || "5511999999999";
  const defaultMenuView = settings.find((setting) => setting.key === "defaultMenuView")?.value === "list" ? "list" : "cards";
  return { whatsappNumber, defaultMenuView: defaultMenuView as MenuView };
}

export function updateSettings(input: { whatsappNumber: string; defaultMenuView?: MenuView }) {
  const settings = readSettings();
  const now = new Date().toISOString();
  const updates: Setting[] = [
    { key: "whatsappNumber", value: input.whatsappNumber, updatedAt: now },
    ...(input.defaultMenuView ? [{ key: "defaultMenuView" as const, value: input.defaultMenuView, updatedAt: now }] : []),
  ];
  const next = settings.filter((setting) => !updates.some((update) => update.key === setting.key));
  next.push(...updates);
  writeSettings(next);
  return getPublicSettings();
}
