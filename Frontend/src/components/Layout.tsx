import { useEffect, useRef, useState } from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { ChevronRightIcon, Loader2Icon, MenuIcon } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import Sidebar from "./Sidebar";
import Modal from "./ui/Modal";
import ThemeToggle from "./ui/ThemeToggle";

const pageTitles: Record<string, string> = {
  "/dashboard": "Dashboard",
  "/accounts": "Accounts",
  "/schedule": "Scheduler",
  "/ai-composer": "AI Composer",
};

export default function Layout() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { pathname } = useLocation();
  const previousPath = useRef(pathname);
  const mainRef = useRef<HTMLElement>(null);
  const { isAuthenticated, isLoading } = useAuth();

  useEffect(() => {
    if (previousPath.current === pathname) return;
    previousPath.current = pathname;
    mainRef.current?.focus();
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    const desktop = window.matchMedia("(min-width: 900px)");
    const onChange = () => { if (desktop.matches) setMenuOpen(false); };
    desktop.addEventListener("change", onChange);
    return () => desktop.removeEventListener("change", onChange);
  }, [menuOpen]);

  if (isLoading) {
    return <div className="grid min-h-dvh place-items-center text-brand" role="status"><Loader2Icon className="size-7 animate-spin" aria-hidden="true" /><span className="sr-only">Loading workspace</span></div>;
  }

  if (!isAuthenticated) return <Navigate to="/login" replace />;

  return (
    <div className="workspace-frame">
      <a className="btn btn-primary skip-link" href="#workspace-main">Skip to content</a>
      <Sidebar className="desktop-rail" />
      {menuOpen && (
        <Modal title="Workspace navigation" className="modal-drawer" onClose={() => setMenuOpen(false)} closeLabel="Close navigation">
          <Sidebar onNavigate={() => setMenuOpen(false)} />
        </Modal>
      )}
      <div className="min-w-0">
        <header className="workspace-topbar">
          <div className="flex min-w-0 items-center gap-2 text-sm">
            <button type="button" className="icon-button mobile-menu-trigger" aria-label="Open navigation" aria-haspopup="dialog" aria-expanded={menuOpen} onClick={() => setMenuOpen(true)}>
              <MenuIcon size={22} aria-hidden="true" />
            </button>
            <span className="text-muted max-[479px]:hidden">Workspace</span>
            <ChevronRightIcon size={14} className="text-muted max-[479px]:hidden" aria-hidden="true" />
            <span className="font-bold">{pageTitles[pathname] ?? "Scheduler"}</span>
          </div>
          <ThemeToggle />
        </header>
        <main id="workspace-main" ref={mainRef} tabIndex={-1} className="workspace-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
