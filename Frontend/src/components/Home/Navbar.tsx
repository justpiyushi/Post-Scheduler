import { MenuIcon } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { Brand } from "../ui/Primitives";
import Modal from "../ui/Modal";
import ThemeToggle from "../ui/ThemeToggle";

const sections = [
  { label: "Features", href: "#features" },
  { label: "How it works", href: "#how-it-works" },
  { label: "Pricing", href: "#pricing" },
];

export default function Navbar() {
  const { user } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  return (
    <header className="marketing-nav">
      <div className="marketing-container marketing-nav-inner">
        <Brand />
        <nav className="hidden items-center gap-6 md:flex" aria-label="Product">
          {sections.map(({ label, href }) => <a key={href} href={href}>{label}</a>)}
        </nav>
        <div className="flex items-center gap-2">
          {!user && <Link to="/login" className="btn btn-quiet marketing-sign-in">Sign in</Link>}
          <div className="hidden min-[480px]:block"><ThemeToggle /></div>
          <Link to={user ? "/dashboard" : "/login"} className="btn btn-primary">{user ? "Dashboard" : "Get started"}</Link>
          <button type="button" className="icon-button marketing-menu-trigger" aria-label="Open menu" aria-haspopup="dialog" aria-expanded={menuOpen} onClick={() => setMenuOpen(true)}>
            <MenuIcon size={20} aria-hidden="true" />
          </button>
        </div>
      </div>
      {menuOpen && (
        <Modal title="Explore Scheduler" onClose={() => setMenuOpen(false)}>
          <nav aria-label="Product" className="flex flex-col items-start gap-2 p-4">
            {sections.map(({ label, href }) => <a key={href} className="btn btn-quiet" href={href} onClick={() => setMenuOpen(false)}>{label}</a>)}
            {!user && <Link to="/login" className="btn btn-secondary">Sign in</Link>}
            <div className="min-[480px]:hidden"><ThemeToggle showLabel /></div>
          </nav>
        </Modal>
      )}
    </header>
  );
}
