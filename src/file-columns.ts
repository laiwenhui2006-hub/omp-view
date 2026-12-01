import { truncateToWidth, visibleWidth } from "./tui.ts";
import type { FileDetails } from "./file-details.ts";

type Column = {
  label: string;
  key: keyof FileDetails;
  width: number;
  right?: boolean;
};

const TYPE: Column = { label: "Type", key: "type", width: 6 };
const MODE: Column = { label: "Mode", key: "permissions", width: 9 };
const SIZE: Column = { label: "Size", key: "size", width: 9, right: true };
const CREATED: Column = { label: "Created", key: "created", width: 10 };
const GAP = " ";
// Includes the selection marker and theme icon, not just the filename.
const MIN_NAME_WIDTH = 21;
// Leave surplus space after Created rather than between the name and its details.
const MAX_FULL_NAME_WIDTH = 26;
const ALL_COLUMNS = [TYPE, MODE, SIZE, CREATED];
export const FULL_LIST_WIDTH = MIN_NAME_WIDTH + ALL_COLUMNS.reduce((sum, col) => sum + GAP.length + col.width, 0);

/** Keep the list readable without squeezing the PTY below its native minimum. */
export function shellWidth(width: number, directory: boolean): number {
  const half = Math.max(1, Math.floor(width / 2));
  const spaceBesideList = width - 1 - FULL_LIST_WIDTH;
  return directory && spaceBesideList >= 20 ? Math.min(half, spaceBesideList) : half;
}

function field(text: string, width: number, right = false): string {
  if (width <= 0) return "";
  const clipped = truncateToWidth(text, width);
  const padding = " ".repeat(Math.max(0, width - visibleWidth(clipped)));
  return right ? padding + clipped : clipped + padding;
}

/** Responsive, cell-aligned directory columns; the name includes its selection prefix and icon. */
export function fileColumns(width: number): {
  header: string;
  hasDetails: boolean;
  row(name: string, details?: FileDetails): string;
} {
  const cells = Math.max(0, Math.trunc(width));
  // Keep a usable name field, then retain size longest as the viewport shrinks.
  const selected = new Set<Column>();
  let remaining = cells - MIN_NAME_WIDTH;
  for (const column of [SIZE, CREATED, MODE, TYPE]) {
    const cost = GAP.length + column.width;
    if (remaining < cost) break;
    selected.add(column);
    remaining -= cost;
  }
  const columns = ALL_COLUMNS.filter(column => selected.has(column));
  const available = cells - columns.reduce((total, column) => total + GAP.length + column.width, 0);
  const nameWidth = columns.length === ALL_COLUMNS.length ? Math.min(available, MAX_FULL_NAME_WIDTH) : available;
  const render = (name: string, value: (column: Column) => string): string =>
    field(name, nameWidth) + columns.map(column => GAP + field(value(column), column.width, column.right)).join("");

  return {
    header: render("Name", column => column.label),
    hasDetails: columns.length > 0,
    row: (name, details) => render(name, column => details?.[column.key] || "—"),
  };
}
