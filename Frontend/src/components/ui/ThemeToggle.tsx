import { MoonIcon, SunIcon } from "lucide-react";
import { useSyncExternalStore } from "react";
import { getTheme, subscribeTheme, toggleTheme } from "../../theme";

export default function ThemeToggle({ showLabel = false }: { showLabel?: boolean }) {
  const dark = useSyncExternalStore(subscribeTheme, getTheme) === "dark";
  const Icon = dark ? SunIcon : MoonIcon;

  return (
    <button
      type="button"
      className={showLabel ? "btn btn-secondary theme-toggle-label" : "icon-button theme-toggle"}
      aria-label="Dark mode"
      aria-pressed={dark}
      title={dark ? "Switch to light mode" : "Switch to dark mode"}
      onClick={toggleTheme}
    >
      <Icon size={18} aria-hidden="true" />
      {showLabel && "Dark mode"}
    </button>
  );
}
