import { Link } from "react-router-dom";
import { Brand } from "../ui/Primitives";

export default function Footer() {
  return (
    <footer className="marketing-footer">
      <div className="marketing-container flex flex-wrap items-center justify-between gap-x-8 gap-y-4 py-7">
        <Brand />
        <nav aria-label="Footer" className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted">
          <a href="#features">Features</a>
          <a href="#how-it-works">How it works</a>
          <a href="#pricing">Pricing</a>
          <Link to="/login">Sign in</Link>
        </nav>
        <p className="text-xs text-muted">© {new Date().getFullYear()} Scheduler</p>
      </div>
    </footer>
  );
}
