import type { FeedItem } from "./notifications.service";

export const categories = [
  {
    label: "Membres",
    icon: "pi-users",
    pattern: /membre|rejoint|quitté|invitation|administrateur|rôle/i,
  },
  { label: "Automatisations", icon: "pi-bolt", pattern: /routine|scène/i },
  { label: "Appareils", icon: "pi-microchip", pattern: /appareil|commande|capteur/i },
  { label: "Pièces", icon: "pi-th-large", pattern: /pièce/i },
  { label: "Foyer", icon: "pi-home", pattern: /foyer/i },
  { label: "Autres", icon: "pi-history", pattern: /.*/ },
];

export function localDay(date: Date): string {
  return [date.getFullYear(), date.getMonth() + 1, date.getDate()]
    .map((value) => String(value).padStart(2, "0"))
    .join("-");
}

export function displayActor(username: string | undefined): string {
  return username?.trim() ? username : "Système";
}

export function describe(item: FeedItem) {
  // Ignore object names when inferring the category from the API message.
  const text = item.message.replace(/«[^»]*»/g, "");
  const category = categories.find((c) => c.pattern.test(text)) ?? categories[5];
  return { ...item, category, day: localDay(new Date(item.occurredAt)) };
}

export function groupDays(items: ReturnType<typeof describe>[], now = new Date()) {
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  const groups = new Map<string, typeof items>();
  for (const item of items) {
    const rows = groups.get(item.day) ?? [];
    rows.push(item);
    groups.set(item.day, rows);
  }
  return Array.from(groups, ([day, rows]) => ({
    day,
    rows,
    title:
      day === localDay(now)
        ? "Aujourd\u2019hui"
        : day === localDay(yesterday)
          ? "Hier"
          : new Date(rows[0].occurredAt).toLocaleDateString("fr-FR", { dateStyle: "long" }),
  }));
}

export function normalize(text: string): string {
  return text.trim().toLowerCase().normalize("NFD").replace(/\p{M}/gu, "");
}