export interface PieSlice { label: string; value: string; weight: number }
export interface MarkdownPie { title?: string; showData: boolean; slices: PieSlice[] }

// Deliberately narrower than Mermaid: reject directives, configuration, duplicate
// labels and anything we cannot represent faithfully instead of guessing.
export function parseMarkdownPie(source: string): MarkdownPie | undefined {
  if (source.length > 65_536 || /[\x00-\x08\x0b\x0c\x0e-\x1f\x7f-\x9f]/.test(source)) return;
  const lines = source.replace(/\r\n?/g, "\n").split("\n");
  let header = false, title: string | undefined, showData = false;
  const slices: PieSlice[] = [];
  const labels = new Set<string>();
  for (const raw of lines) {
    // Comments begin outside quoted labels. Mermaid directives are not comments.
    let quoted = false, escaped = false, comment = -1;
    for (let i = 0; i < raw.length; i++) {
      const ch = raw[i];
      if (escaped) { escaped = false; continue; }
      if (quoted && ch === "\\") { escaped = true; continue; }
      if (ch === '"') quoted = !quoted;
      if (!quoted && ch === "%" && raw[i + 1] === "%") { comment = i; break; }
    }
    if (comment >= 0 && raw.slice(comment).startsWith("%%{")) return;
    const line = (comment < 0 ? raw : raw.slice(0, comment)).trim();
    if (!line) continue;
    if (!header) {
      const match = /^pie(?:\s+(showData))?(?:\s+title\s+(.+))?$/.exec(line);
      if (!match) return;
      header = true; showData = !!match[1]; title = match[2]?.trim();
      if (title && title.length > 512) return;
      continue;
    }
    if (/^title(?:\s|$)/.test(line)) {
      if (title !== undefined || slices.length) return;
      title = line.slice(5).trim();
      if (!title || title.length > 512) return;
      continue;
    }
    const match = /^"([^"\\]*)"\s*:\s*((?:[0-9]+\.[0-9]{1,2}|0|[1-9]\d*))$/.exec(line);
    if (!match) return;
    const label = match[1];
    const value = match[2];
    const weight = Number(value);
    if (!label.trim() || label.length > 512 || labels.has(label) || !Number.isFinite(weight) || weight <= 0 || slices.length >= 64) return;
    labels.add(label); slices.push({ label, value, weight });
  }
  if (!header || !slices.length) return;
  const max = Math.max(...slices.map(slice => slice.weight));
  if (slices.some(slice => slice.weight / max === 0)) return;
  return { title, showData, slices };
}

const COLORS = ["#4e79a7", "#f28e2b", "#e15759", "#76b7b2", "#59a14f", "#edc949", "#af7aa1", "#ff9da7", "#9c755f", "#bab0ac"];

/** The graphic contains no user-controlled XML; all labels live in the text legend. */
export function pieImageTarget(pie: MarkdownPie): string {
  const max = Math.max(...pie.slices.map(slice => slice.weight));
  const total = pie.slices.reduce((sum, slice) => sum + slice.weight / max, 0);
  let angle = -Math.PI / 2;
  const parts: string[] = [];
  for (const [index, slice] of pie.slices.entries()) {
    const sweep = (slice.weight / max) / total * Math.PI * 2;
    const end = angle + sweep;
    const color = COLORS[index % COLORS.length];
    if (pie.slices.length === 1 || sweep >= Math.PI * 2 - 1e-12) parts.push(`<circle cx="200" cy="200" r="180" fill="${color}"/>`);
    else {
      const x1 = 200 + 180 * Math.cos(angle), y1 = 200 + 180 * Math.sin(angle);
      const x2 = 200 + 180 * Math.cos(end), y2 = 200 + 180 * Math.sin(end);
      parts.push(`<path d="M 200 200 L ${x1} ${y1} A 180 180 0 ${sweep > Math.PI ? 1 : 0} 1 ${x2} ${y2} Z" fill="${color}" stroke="#ffffff" stroke-width="1"/>`);
    }
    if (sweep >= 0.15) {
      const mid = angle + sweep / 2;
      parts.push(`<text x="${200 + 115 * Math.cos(mid)}" y="${200 + 115 * Math.sin(mid)}" text-anchor="middle" dominant-baseline="central" font-family="sans-serif" font-size="18" font-weight="bold" fill="white" stroke="#222222" stroke-width="2" paint-order="stroke">${index + 1}</text>`);
    }
    angle = end;
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 400 400">${parts.join("")}</svg>`;
  return `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;
}

export function pieLegend(pie: MarkdownPie): string {
  const max = Math.max(...pie.slices.map(slice => slice.weight));
  const total = pie.slices.reduce((sum, slice) => sum + slice.weight / max, 0);
  return [pie.title ? `Pie: ${pie.title}` : "Pie chart", ...pie.slices.map((slice, index) =>
    `${index + 1}. ${slice.label}: ${slice.value} (${((slice.weight / max) / total * 100).toFixed(1)}%)`)].join("\n");
}
