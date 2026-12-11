import { SendIcon, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { Link } from "react-router-dom";

export function Brand({ to = "/", onClick }: { to?: string; onClick?: () => void }) {
  return (
    <Link to={to} onClick={onClick} className="brand">
      <span className="brand-mark"><SendIcon size={18} aria-hidden="true" /></span>
      <span>Scheduler</span>
    </Link>
  );
}

export function PageIntro({ title, description, action }: { title: string; description: string; action?: ReactNode }) {
  return (
    <header className="page-intro">
      <div><h1>{title}</h1><p>{description}</p></div>
      {action}
    </header>
  );
}

export function PanelHeading({ title, description, action }: { title: string; description?: string; action?: ReactNode }) {
  return (
    <header className="panel-heading">
      <div><h2>{title}</h2>{description && <p>{description}</p>}</div>
      {action}
    </header>
  );
}

export function EmptyState({ icon: Icon, title, description, action }: { icon: LucideIcon; title: string; description?: string; action?: ReactNode }) {
  return (
    <div className="empty-state">
      <span className="icon-tile"><Icon size={19} aria-hidden="true" /></span>
      <p className="font-semibold text-ink">{title}</p>
      {description && <p>{description}</p>}
      {action}
    </div>
  );
}

export function Badge({ children, tone = "neutral" }: { children: ReactNode; tone?: "neutral" | "accent" | "success" | "warning" }) {
  return <span className={`badge badge-${tone}`}>{children}</span>;
}
