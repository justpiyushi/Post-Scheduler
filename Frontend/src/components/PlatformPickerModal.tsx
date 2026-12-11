import { CheckIcon, ExternalLinkIcon, Loader2Icon } from "lucide-react";
import { PLATFORMS } from "../assets/assets";
import Modal from "./ui/Modal";

interface PlatformPickerModalProps {
  connectedIds: string[];
  connecting: string | null;
  onClose: () => void;
  onConnect: (platformId: string) => void;
}

export default function PlatformPickerModal({ connectedIds, connecting, onClose, onConnect }: PlatformPickerModalProps) {
  return (
    <Modal title="Connect a platform" onClose={onClose}>
      <div className="space-y-2 p-4 sm:p-5">
        {PLATFORMS.map(({ id, name, icon: Icon, description }) => {
          const isConnected = connectedIds.includes(id);
          const isConnecting = connecting === id;
          return (
            <button key={id} type="button" className="platform-option" disabled={isConnected || connecting !== null} onClick={() => onConnect(id)}>
              <span className={`icon-tile ${isConnected ? "success" : ""}`}><Icon className="size-[18px]" aria-hidden="true" /></span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-bold">{name}</span>
                <span className="block text-xs text-muted">{isConnected ? "Already connected" : isConnecting ? "Opening authorization…" : description}</span>
              </span>
              {isConnected ? <CheckIcon size={17} className="text-positive" aria-hidden="true" />
                : isConnecting ? <Loader2Icon size={17} className="animate-spin text-brand" aria-hidden="true" />
                : <ExternalLinkIcon size={17} className="text-muted" aria-hidden="true" />}
            </button>
          );
        })}
      </div>
    </Modal>
  );
}
