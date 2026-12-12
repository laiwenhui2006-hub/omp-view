import type { ExtensionTheme } from "@oh-my-pi/pi-coding-agent";
import { currentTheme } from "@oh-my-pi/pi-tui/theme/runtime";
import { bold, underline, strikethrough, inverse } from "@oh-my-pi/pi-tui/theme/theme";

export function currentExtensionTheme(): ExtensionTheme {
  const theme = currentTheme();
  // The OMP UI adds these legacy helpers to its TUI theme facade.
  return Object.assign(theme, { bold, italic: (text: string) => theme.style("em", text), underline, strikethrough, inverse });
}
