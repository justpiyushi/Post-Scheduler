import { CalendarDaysIcon, LayoutDashboardIcon, Link2Icon, LogOutIcon, SparklesIcon } from "lucide-react";
import { NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { Brand } from "./ui/Primitives";

const navItems = [
  { name: "Dashboard", icon: LayoutDashboardIcon, path: "/dashboard" },
  { name: "Accounts", icon: Link2Icon, path: "/accounts" },
  { name: "Scheduler", icon: CalendarDaysIcon, path: "/schedule" },
  { name: "AI Composer", icon: SparklesIcon, path: "/ai-composer" },
];

export default function Sidebar({ className = "", onNavigate }: { className?: string; onNavigate?: () => void }) {
  const { logout, user } = useAuth();
  const initials = user?.name?.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase() || "U";

  return (
    <aside className={`workspace-rail ${className}`}>
      <div className="mb-8 px-2"><Brand to="/dashboard" onClick={onNavigate} /></div>
      <nav className="rail-nav" aria-label="Workspace">
        {navItems.map(({ name, icon: Icon, path }) => (
          <NavLink key={path} to={path} end onClick={onNavigate} className="rail-link">
            <Icon size={18} strokeWidth={1.75} aria-hidden="true" />{name}
          </NavLink>
        ))}
      </nav>
      <div className="rail-profile mt-auto">
        <div className="flex min-w-0 items-center gap-3 px-2 py-2">
          <span className="profile-avatar" aria-hidden="true">{initials}</span>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold" title={user?.name}>{user?.name}</p>
            <p className="truncate text-xs text-rail-muted" title={user?.email}>{user?.email}</p>
          </div>
        </div>
        <button type="button" onClick={() => { onNavigate?.(); logout(); }} className="rail-link mt-1 w-full">
          <LogOutIcon size={17} aria-hidden="true" /> Sign out
        </button>
      </div>
    </aside>
  );
}
