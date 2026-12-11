import { CalendarPlusIcon, HistoryIcon, Loader2Icon, SparklesIcon } from "lucide-react";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import api from "../api/axios.api";
import { errorMessage } from "../api/errorMessage";
import type { Generation } from "../api/models";
import Modal from "../components/ui/Modal";
import { Badge, EmptyState, PageIntro, PanelHeading } from "../components/ui/Primitives";
import { PlatformSelector, ScheduleTimeFields } from "../components/ui/ScheduleFields";

const tones = ["Professional", "Creative", "Funny", "Minimalist", "Excited"];

export default function AIComposer() {
  const [prompt, setPrompt] = useState("");
  const [tone, setTone] = useState("");
  const [generateImage, setGenerateImage] = useState(true);
  const [loading, setLoading] = useState(false);
  const [generations, setGenerations] = useState<Generation[]>([]);
  const [historyState, setHistoryState] = useState<"loading" | "ready" | "error">("loading");
  const [activeScheduler, setActiveScheduler] = useState<Generation | null>(null);
  const [selectedPlatforms, setSelectedPlatforms] = useState<string[]>([]);
  const [scheduledDate, setScheduledDate] = useState("");
  const [scheduledTime, setScheduledTime] = useState("");
  const [scheduling, setScheduling] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    async function fetchGenerations() {
      try {
        const { data } = await api.get<Generation[]>("api/v1/posts/generations", { signal: controller.signal });
        if (controller.signal.aborted) return;
        setGenerations((current) => {
          const existing = new Set(current.map(({ _id }) => _id));
          return [...current, ...data.filter(({ _id }) => !existing.has(_id))];
        });
        setHistoryState("ready");
      } catch {
        if (!controller.signal.aborted) setHistoryState("error");
      }
    }
    void fetchGenerations();
    return () => controller.abort();
  }, []);

  const handleGenerate = async () => {
    if (!prompt) {
      toast.error("Please provide a prompt");
      return;
    }

    setLoading(true);
    try {
      const { data } = await api.post<Generation>("api/v1/posts/generate", { prompt, tone, generateImage });
      setGenerations((current) => [data, ...current.filter(({ _id }) => _id !== data._id)]);
      setActiveScheduler(data);
      toast.success("Content generated");
    } catch (error) {
      toast.error(errorMessage(error, "Couldn’t generate content"));
    } finally {
      setLoading(false);
    }
  };

  const closeScheduler = () => {
    setActiveScheduler(null);
    setSelectedPlatforms([]);
    setScheduledDate("");
    setScheduledTime("");
  };

  const handleSchedule = async () => {
    if (!activeScheduler) return;
    if (selectedPlatforms.length === 0) {
      toast.error("Select at least one platform");
      return;
    }
    if (!scheduledDate || !scheduledTime) {
      toast.error("Please select date and time");
      return;
    }

    const scheduledFor = new Date(scheduledDate + "T" + scheduledTime).toISOString();
    setScheduling(true);
    try {
      await api.post("/api/v1/posts", {
        content: activeScheduler.content,
        mediaUrl: activeScheduler.mediaUrl,
        mediaType: activeScheduler.mediaType,
        platforms: selectedPlatforms,
        scheduledFor,
        status: "scheduled",
      });
      toast.success("Post scheduled");
      closeScheduler();
    } catch (error) {
      toast.error(errorMessage(error, "Couldn’t schedule the post"));
    } finally {
      setScheduling(false);
    }
  };

  return (
    <>
      <PageIntro title="AI Composer" description="Turn a brief into a caption and optional image, then review and schedule it." />
      <div className="composer-layout">
        <section className="panel overflow-hidden">
          <PanelHeading title="Create a draft" action={<span className="icon-tile"><SparklesIcon size={18} aria-hidden="true" /></span>} />
          <form className="space-y-5 p-4 sm:p-5" onSubmit={(event) => { event.preventDefault(); void handleGenerate(); }}>
            <div>
              <label className="field-label" htmlFor="ai-prompt">What should the post be about?</label>
              <textarea id="ai-prompt" rows={5} className="field" placeholder="Announce a new collection, share a tip, or tell us about your next event." value={prompt} onChange={(event) => setPrompt(event.target.value)} />
            </div>
            <fieldset>
              <legend className="field-label">Tone</legend>
              <div className="chip-list">
                {tones.map((item) => <button key={item} type="button" className="choice-chip" aria-pressed={tone === item} onClick={() => setTone(item)}>{item}</button>)}
              </div>
            </fieldset>
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
              <label className="flex min-h-11 cursor-pointer items-center gap-2.5 text-sm font-semibold">
                <input type="checkbox" className="size-5 accent-brand" checked={generateImage} onChange={(event) => setGenerateImage(event.target.checked)} />
                Include an AI image
              </label>
              <button type="submit" className="btn btn-primary" disabled={loading}>
                {loading ? <Loader2Icon size={17} className="animate-spin" aria-hidden="true" /> : <SparklesIcon size={17} aria-hidden="true" />}
                {loading ? "Generating…" : "Generate draft"}
              </button>
            </div>
          </form>
        </section>

        <section className="panel">
          <PanelHeading title="Recent generations" action={historyState !== "loading" && <Badge>{generations.length} total</Badge>} />
          {historyState === "error" && <p className="notice m-4" role="alert">Couldn’t load generation history.</p>}
          {generations.length > 0 ? (
            <div className="generation-grid">
              {generations.map((generation) => (
                <article key={generation._id} className="flex min-w-0 flex-col gap-3 rounded-xl border border-line p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <time className="text-xs text-muted" dateTime={generation.createdAt}>{new Date(generation.createdAt).toLocaleString()}</time>
                    {generation.tone && <Badge tone="accent">{generation.tone}</Badge>}
                  </div>
                  <p className="line-clamp-4 wrap-anywhere whitespace-pre-wrap text-sm leading-relaxed">{generation.content}</p>
                  {generation.mediaUrl && <img loading="lazy" src={generation.mediaUrl} alt="AI-generated post attachment" className="aspect-video w-full rounded-lg bg-paper object-cover" />}
                  <button type="button" className="btn btn-secondary mt-auto" onClick={() => setActiveScheduler(generation)}>
                    <CalendarPlusIcon size={16} aria-hidden="true" /> Schedule post
                  </button>
                </article>
              ))}
            </div>
          ) : historyState === "loading" ? (
            <p className="p-5 text-sm text-muted" role="status">Loading generations…</p>
          ) : historyState === "ready" && <EmptyState icon={HistoryIcon} title="No drafts yet" description="Generate a draft to save it here." />}
        </section>
      </div>

      {activeScheduler && (
        <Modal title="Schedule generated post" onClose={closeScheduler} className="modal-wide">
          <div className="space-y-5 p-4 sm:p-5">
            {activeScheduler.prompt && <p className="wrap-anywhere text-sm text-muted"><strong className="text-ink">Prompt</strong><br />{activeScheduler.prompt}</p>}
            <div className="space-y-3 rounded-xl border border-line bg-paper p-4">
              <p className="wrap-anywhere whitespace-pre-wrap text-sm leading-relaxed">{activeScheduler.content}</p>
              {activeScheduler.mediaUrl && <img src={activeScheduler.mediaUrl} alt="Generated attachment preview" className="max-h-56 w-full rounded-lg object-contain" />}
            </div>
            <PlatformSelector selected={selectedPlatforms} onToggle={(id) => {
              setSelectedPlatforms((current) => current.includes(id) ? current.filter((platform) => platform !== id) : [...current, id]);
            }} />
            <ScheduleTimeFields date={scheduledDate} time={scheduledTime} onDateChange={setScheduledDate} onTimeChange={setScheduledTime} />
            <button type="button" onClick={() => void handleSchedule()} disabled={scheduling} className="btn btn-primary w-full">
              {scheduling ? <Loader2Icon size={17} className="animate-spin" aria-hidden="true" /> : <CalendarPlusIcon size={17} aria-hidden="true" />}
              {scheduling ? "Scheduling…" : "Schedule post"}
            </button>
          </div>
        </Modal>
      )}
    </>
  );
}
