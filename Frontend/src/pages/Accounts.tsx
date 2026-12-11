import { Link2Icon, PlusIcon } from "lucide-react";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { PLATFORMS } from "../assets/assets";
import AccountList from "../components/AccountList";
import PlatformPickerModal from "../components/PlatformPickerModal";
import { Badge, EmptyState, PageIntro, PanelHeading } from "../components/ui/Primitives";
import api from "../api/axios.api";
import { errorMessage } from "../api/errorMessage";
import type { SocialAccount } from "../api/models";

export default function Accounts() {
  const [accounts, setAccounts] = useState<SocialAccount[]>([]);
  const [connecting, setConnecting] = useState<string | null>(null);
  const [showPlatformPicker, setShowPlatformPicker] = useState(false);
  const [loadState, setLoadState] = useState<"loading" | "ready" | "error">("loading");

  const fetchAccounts = async (isSync = false, message?: string) => {
    try {
      if (isSync) {
        toast.loading("Syncing social accounts…", { id: "sync" });
        await api.get("/api/v1/oauth/sync");
        toast.success(message || "Accounts synced", { id: "sync" });
      }
      const { data } = await api.get<SocialAccount[]>("/api/v1/accounts");
      setAccounts(data);
      setLoadState("ready");
    } catch (error) {
      setLoadState("error");
      toast.error(errorMessage(error, "Couldn’t load accounts"), isSync ? { id: "sync" } : undefined);
    }
  };

  useEffect(() => {
    const controller = new AbortController();
    const url = new URL(window.location.href);
    queueMicrotask(() => {
      if (controller.signal.aborted) return;
      const platform = url.searchParams.get("connected");
      const username = url.searchParams.get("username");
      const sync = url.searchParams.get("sync");
      const error = url.searchParams.get("error");
      if (platform || sync || error) {
        for (const key of ["connected", "username", "sync", "error"]) url.searchParams.delete(key);
        window.history.replaceState(window.history.state, "", url);
      }

      if (platform) {
        const label = PLATFORMS.find(({ id }) => id === platform)?.name ?? platform;
        void fetchAccounts(true, label + (username ? " (@" + username + ")" : "") + " connected");
      } else if (error) {
        toast.error("Connection failed: " + error);
        void fetchAccounts();
      } else {
        void fetchAccounts(Boolean(sync));
      }
    });
    return () => controller.abort();
  }, []);

  const handleConnect = async (platform: string) => {
    setConnecting(platform);
    try {
      const { data } = await api.get<{ url: string }>(`/api/v1/oauth/${platform}/url`);
      window.location.href = data.url;
    } catch (error) {
      toast.error(errorMessage(error, "Couldn’t connect " + platform));
      setConnecting(null);
    }
  };

  const handleDisconnect = async (accountId: string) => {
    try {
      await api.delete(`/api/v1/accounts/${accountId}`);
      toast.success("Account disconnected");
      await fetchAccounts();
    } catch (error) {
      toast.error(errorMessage(error, "Couldn’t disconnect the account"));
    }
  };

  const connectedIds = [...new Set(accounts.filter(({ status }) => status === "connected").map(({ platform }) => platform))];
  const supportedConnected = PLATFORMS.filter(({ id }) => connectedIds.includes(id)).length;

  return (
    <>
      <PageIntro title="Social accounts" description="Connect the profiles and pages you publish to." action={
        <button type="button" className="btn btn-primary" onClick={() => setShowPlatformPicker(true)}>
          <PlusIcon size={17} aria-hidden="true" /> Connect account
        </button>
      } />
      <section className="panel overflow-hidden">
        <PanelHeading title="Your accounts" action={loadState === "ready" && (
          <Badge tone="accent">{supportedConnected} of {PLATFORMS.length} platforms connected</Badge>
        )} />
        {loadState === "error" && (
          <div className="m-4 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-danger-soft p-3 text-sm text-danger">
            <p role="alert">Couldn’t load social accounts.</p>
            <button type="button" className="btn btn-secondary" onClick={() => void fetchAccounts()}>Retry</button>
          </div>
        )}
        {accounts.length > 0 ? <AccountList accounts={accounts} onDisconnect={handleDisconnect} /> : loadState === "loading" ? (
          <p role="status" className="p-5 text-sm text-muted">Loading accounts…</p>
        ) : loadState === "ready" && (
          <EmptyState icon={Link2Icon} title="No accounts connected" description="Connect a social account to start publishing from Scheduler." />
        )}
      </section>
      {showPlatformPicker && <PlatformPickerModal connectedIds={connectedIds} connecting={connecting} onClose={() => setShowPlatformPicker(false)} onConnect={handleConnect} />}
    </>
  );
}
