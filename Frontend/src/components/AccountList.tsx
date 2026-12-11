import { useState } from "react";
import { Link2Icon, Loader2Icon, UnplugIcon } from "lucide-react";
import { PLATFORMS } from "../assets/assets";
import type { SocialAccount } from "../api/models";
import Modal from "./ui/Modal";
import { Badge } from "./ui/Primitives";

export default function AccountList({ accounts, onDisconnect }: {
  accounts: SocialAccount[];
  onDisconnect: (accountId: string) => Promise<void>;
}) {
  const [selected, setSelected] = useState<SocialAccount | null>(null);
  const [disconnecting, setDisconnecting] = useState(false);

  async function confirmDisconnect() {
    if (!selected) return;
    setDisconnecting(true);
    try {
      await onDisconnect(selected._id);
      setSelected(null);
    } finally {
      setDisconnecting(false);
    }
  }

  return (
    <>
      <table className="data-table" role="table" aria-label="Social accounts">
        <thead role="rowgroup"><tr role="row">
          <th role="columnheader" scope="col">Account</th>
          <th role="columnheader" scope="col">Status</th>
          <th role="columnheader" scope="col"><span className="sr-only">Actions</span></th>
        </tr></thead>
        <tbody role="rowgroup">
          {accounts.map((account) => {
            const meta = PLATFORMS.find(({ id }) => id === account.platform);
            const connected = account.status === "connected";
            return (
              <tr key={account._id} role="row">
                <td role="cell">
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="icon-tile">{meta ? <meta.icon className="size-[18px]" aria-hidden="true" /> : <Link2Icon size={18} aria-hidden="true" />}</span>
                    <div className="min-w-0">
                      <p className="wrap-anywhere font-bold">{account.handle}</p>
                      <p className="text-xs text-muted capitalize">{meta?.name ?? account.platform.replaceAll("_", " ")}</p>
                    </div>
                  </div>
                </td>
                <td role="cell" className="max-sm:self-center">
                  <Badge tone={connected ? "success" : "warning"}>
                    <span className="size-1.5 rounded-full bg-current" aria-hidden="true" />{connected ? "Connected" : "Disconnected"}
                  </Badge>
                </td>
                <td role="cell" className="text-right">
                  <button type="button" className="btn btn-danger" aria-label={`Disconnect ${account.handle}`} onClick={() => setSelected(account)}>
                    <UnplugIcon size={15} aria-hidden="true" /> Disconnect
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>

      {selected && (
        <Modal title="Disconnect account?" onClose={() => { if (!disconnecting) setSelected(null); }}>
          <div className="space-y-5 p-5">
            <p className="wrap-anywhere text-sm text-muted"><strong className="text-ink">{selected.handle}</strong> will no longer be available as a publishing destination.</p>
            <div className="flex flex-wrap justify-end gap-2">
              <button type="button" className="btn btn-secondary" onClick={() => setSelected(null)} disabled={disconnecting}>Cancel</button>
              <button type="button" className="btn btn-danger" onClick={() => void confirmDisconnect()} disabled={disconnecting}>
                {disconnecting && <Loader2Icon className="animate-spin" size={16} aria-hidden="true" />}
                {disconnecting ? "Disconnecting…" : "Disconnect account"}
              </button>
            </div>
          </div>
        </Modal>
      )}
    </>
  );
}
