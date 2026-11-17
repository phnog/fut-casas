import type { Stats } from "@fut-casas/shared";

// Datas chegam como "YYYY-MM-DD"; lemos em UTC para não deslocar o dia.
const toDate = (iso: string) => {
  const [y, m, d] = iso.split("-").map(Number) as [number, number, number];
  return new Date(Date.UTC(y, m - 1, d));
};
const fmt = (opts: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat("pt-BR", { ...opts, timeZone: "UTC" });

const weekday = fmt({ weekday: "short" });
const monthShort = fmt({ month: "short" });
const monthLong = fmt({ month: "long" });

const clean = (s: string) => s.replace(".", "").toUpperCase();

export function dateParts(iso: string) {
  const d = toDate(iso);
  return {
    weekday: clean(weekday.format(d)),
    day: String(d.getUTCDate()).padStart(2, "0"),
    month: clean(monthShort.format(d)),
  };
}

export const monthKey = (iso: string) => iso.slice(0, 7);

export function monthTitle(iso: string) {
  const d = toDate(iso);
  return `${monthLong.format(d)} ${d.getUTCFullYear()}`;
}

export function initials(name: string) {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return "?";
  const first = words[0]![0]!;
  const last = words.length > 1 ? words[words.length - 1]![0]! : (words[0]![1] ?? "");
  return (first + last).toUpperCase();
}

const oneDecimal = new Intl.NumberFormat("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
export const formatAverage = (n: number) => oneDecimal.format(n);

export const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

const pointsFmt = new Intl.NumberFormat("pt-BR", { minimumFractionDigits: 0, maximumFractionDigits: 2 });
export const formatPoints = (n: number) => pointsFmt.format(n);

// Mais pontos primeiro; empate: mais gols + assistências, depois ordem alfabética.
export const ranking = (stats: Stats[]) =>
  [...stats].sort(
    (a, b) =>
      b.points - a.points ||
      b.goals + b.assists - (a.goals + a.assists) ||
      a.playerName.localeCompare(b.playerName, "pt-BR"),
  );

// Busca por nome ignorando maiúsculas e acentos ("jose" encontra "José").
const plain = (s: string) => s.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();
export const matchesName = (name: string, query: string) => plain(name).includes(plain(query.trim()));
