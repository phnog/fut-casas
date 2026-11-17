import { POINTS, type MatchdayDetail, type Stats } from "@fut-casas/shared";

// Layout copiado de "Fut_dos_Casas_Futsal_Nova_Rodada_Novembro_2026.pdf" (A4, medidas em pt).
const PAGE = { w: 595.2756, h: 841.8898 };
const LEFT = 30;
const RIGHT = 565.2756;
const WIDTH = RIGHT - LEFT;

const C = {
  navy: "#112840",
  bar: "#26445E",
  green: "#E2F4EB",
  blue: "#EAF2FB",
  accent: "#008B74",
  ink: "#152C3F",
  zebra: "#F2F5F8",
  subtitle: "#D4E4F2",
  footer: "#516878",
  white: "#FFFFFF",
} as const;

const comma = (n: number, digits = 2) => n.toFixed(digits).replace(".", ",");
const upper = (s: string) => s.toLocaleUpperCase("pt-BR");

const longDate = new Intl.DateTimeFormat("pt-BR", {
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

// Mais pontos primeiro; empate: mais gols + assistências, depois ordem alfabética.
const ranking = (stats: Stats[]) =>
  [...stats].sort(
    (a, b) =>
      b.points - a.points ||
      b.goals + b.assists - (a.goals + a.assists) ||
      a.playerName.localeCompare(b.playerName, "pt-BR"),
  );

export async function buildMatchdayPdf(matchday: MatchdayDetail): Promise<Blob> {
  // Carrega a biblioteca só quando alguém compartilha (ela é pesada).
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const rows = ranking(matchday.stats);
  const dateLabel = upper(longDate.format(new Date(`${matchday.date}T00:00:00Z`)));
  const place = upper(matchday.location.name);

  const text = (
    value: string,
    x: number,
    y: number,
    size: number,
    color: string,
    opts: { bold?: boolean; align?: "left" | "center" } = {},
  ) => {
    doc.setFont("helvetica", opts.bold ? "bold" : "normal");
    doc.setFontSize(size);
    doc.setTextColor(color);
    doc.text(value, x, y, { align: opts.align ?? "left" });
  };
  const box = (x: number, y: number, w: number, h: number, color: string, radius = 0) => {
    doc.setFillColor(color);
    if (radius > 0) doc.roundedRect(x, y, w, h, radius, radius, "F");
    else doc.rect(x, y, w, h, "F");
  };
  // Reduz a fonte até o texto caber na largura do card.
  const fit = (value: string, size: number, max: number) => {
    doc.setFont("helvetica", "bold");
    let s = size;
    doc.setFontSize(s);
    while (doc.getTextWidth(value) > max && s > 8) {
      s -= 0.5;
      doc.setFontSize(s);
    }
    return s;
  };

  // Cabeçalho
  box(LEFT, 20, WIDTH, 78, C.navy, 6.6);
  text("FUT DOS CASAS  |  FUTSAL", 48, 53, 20, C.white, { bold: true });
  text(`RANKING DO DIA  ·  ${place}  ·  ${dateLabel}`, 48, 78.3, 9.3, C.subtitle, { bold: true });

  // Cards de destaque
  const names = (list: Stats[]) => (list.length > 0 ? list.map((s) => s.playerName).join(", ") : "—");
  const mvps = matchday.stats.filter((s) => s.isMvp);
  const scorers = matchday.stats.filter((s) => s.isTopScorer);
  const waiters = matchday.stats.filter((s) => s.isTopAssist);
  const goalsOf = (n: number) => `${n} ${n === 1 ? "GOL" : "GOLS"}`;
  const cards = [
    { title: "CRAQUE DO DIA", value: names(mvps), sub: mvps[0] ? `${comma(mvps[0].points)} PONTOS` : "", bg: C.green, color: C.accent },
    { title: "ARTILHEIRO", value: names(scorers), sub: scorers[0] ? goalsOf(scorers[0].goals) : "", bg: C.blue, color: C.navy },
    {
      title: "GARÇOM",
      value: names(waiters),
      sub: waiters[0] ? `${waiters[0].assists} ${waiters[0].assists === 1 ? "ASSISTÊNCIA" : "ASSISTÊNCIAS"}` : "",
      bg: C.blue,
      color: C.navy,
    },
    { title: "GOLS NO TOTAL", value: String(matchday.totalGoals), sub: "GOLS MARCADOS", bg: C.green, color: C.accent },
  ];
  const cardW = 261.6378;
  cards.forEach((card, i) => {
    const x = i % 2 === 0 ? LEFT : 303.6378;
    const y = i < 2 ? 111 : 199;
    const cx = x + cardW / 2;
    box(x, y, cardW, 76, card.bg, 5);
    box(x, y, cardW, 25, C.bar, 5);
    box(x, y + 12, cardW, 13, C.bar); // só o topo da barra é arredondado
    text(card.title, cx, y + 14.4, 8.4, C.white, { bold: true, align: "center" });
    const size = fit(card.value, 17.5, cardW - 24);
    text(card.value, cx, y + 46.5, size, card.color, { bold: true, align: "center" });
    if (card.sub) text(card.sub, cx, y + 64.6, 8.6, card.color, { bold: true, align: "center" });
  });

  // Tabela
  const cols = [
    { label: "POS.", x: 48, align: "center" as const },
    { label: "JOGADOR", x: 71, align: "left" as const },
    { label: "JOGOS", x: 228, align: "center" as const },
    { label: "GOLS", x: 276, align: "center" as const },
    { label: "ASSIST.", x: 326, align: "center" as const },
    { label: "G+A", x: 376, align: "center" as const },
    { label: "CS", x: 424, align: "center" as const },
    { label: "PONTOS", x: 516, align: "center" as const },
  ];
  const tableTop = 291;
  const footerTop = 748;
  // Linhas de 19,6 pt; se houver muita gente, encolhe para caber antes do rodapé.
  const rowH = Math.min(19.6, (footerTop - tableTop - 27 - 27 - 14) / Math.max(rows.length, 1));
  box(LEFT, tableTop, WIDTH, 27, C.navy);
  cols.forEach((c) => text(c.label, c.x, tableTop + 16.5, 7.9, C.white, { bold: true, align: c.align }));

  rows.forEach((s, i) => {
    const y = tableTop + 27 + 2 + i * rowH;
    if (i % 2 === 0) {
      box(LEFT, y, WIDTH, rowH, C.zebra);
      box(466, y, RIGHT - 466, rowH, C.green);
    } else {
      box(466, y, RIGHT - 466, rowH, C.green);
    }
    const base = y + rowH / 2 + 3;
    const bold = i < 3;
    text(String(i + 1), cols[0]!.x, base, 8.5, C.ink, { bold, align: "center" });
    text(s.playerName, cols[1]!.x, base, 9.1, C.ink, { bold });
    const cells = [s.matchesPlayed, s.goals, s.assists, s.goals + s.assists, s.cleanSheets];
    cells.forEach((v, k) => text(String(v), cols[k + 2]!.x, base, 8.5, C.ink, { align: "center" }));
    text(comma(s.points), cols[7]!.x, base, 8.5, C.ink, { bold: true, align: "center" });
  });

  // Totais
  const totals = rows.reduce(
    (t, s) => ({
      games: t.games + s.matchesPlayed,
      goals: t.goals + s.goals,
      assists: t.assists + s.assists,
      cs: t.cs + s.cleanSheets,
      points: t.points + s.points,
    }),
    { games: 0, goals: 0, assists: 0, cs: 0, points: 0 },
  );
  const totalY = tableTop + 27 + 2 + rows.length * rowH + 12;
  box(LEFT, totalY, WIDTH, 27, C.bar, 5);
  const tBase = totalY + 16;
  text("TOTAIS", cols[1]!.x, tBase, 8.3, C.white, { bold: true });
  [totals.games, totals.goals, totals.assists, totals.goals + totals.assists, totals.cs].forEach((v, k) =>
    text(String(v), cols[k + 2]!.x, tBase, 8.3, C.white, { bold: true, align: "center" }),
  );
  text(comma(totals.points), cols[7]!.x, tBase, 8.3, C.white, { bold: true, align: "center" });

  // Rodapé com os critérios
  const f = [
    `CRITÉRIOS: GOL ${comma(POINTS.goal)}  ·  ASSISTÊNCIA ${comma(POINTS.assist)}  ·  BÔNUS G+A ${comma(POINTS.goalAssistBonus)} (POR GOL OU ASSISTÊNCIA)`,
    `CLEAN SHEET ${comma(POINTS.cleanSheet)}  ·  PARTIDAS NO DIA: ${matchday.matchesPlayed}`,
    `${place}  ·  ${dateLabel}`,
  ];
  f.forEach((line, i) => text(line, 33, 756.2 + i * 15, i === 0 ? 8.2 : 8, C.footer));

  return doc.output("blob");
}

export const pdfFileName = (matchday: MatchdayDetail) => `Fut_dos_Casas_${matchday.date}.pdf`;
