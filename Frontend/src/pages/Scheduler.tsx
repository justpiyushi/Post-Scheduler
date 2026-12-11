import { useEffect, useState, type SubmitEvent } from "react";
import { CalendarPlusIcon, ImagePlusIcon, Loader2Icon, XIcon } from "lucide-react";
import toast from "react-hot-toast";
import api from "../api/axios.api";
import { errorMessage } from "../api/errorMessage";
import type { Post } from "../api/models";
import PostTable from "../components/PostTable";
import { PageIntro, PanelHeading } from "../components/ui/Primitives";
import { PlatformSelector, ScheduleTimeFields } from "../components/ui/ScheduleFields";

export default function Scheduler() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [content, setContent] = useState("");
  const [scheduledDate, setScheduledDate] = useState("");
  const [scheduledTime, setScheduledTime] = useState("");
  const [selectedPlatforms, setSelectedPlatforms] = useState<string[]>([]);
  const [media, setMedia] = useState<{ file: File; previewUrl: string } | null>(null);
  const [loading, setLoading] = useState(false);
  const [loadingPosts, setLoadingPosts] = useState(true);
  const [postsError, setPostsError] = useState(false);
  const previewUrl = media?.previewUrl;

  useEffect(() => {
    if (previewUrl) return () => URL.revokeObjectURL(previewUrl);
  }, [previewUrl]);

  const fetchPosts = (signal?: AbortSignal) =>
    api.get<Post[]>("/api/v1/posts", { signal })
      .then(({ data }) => {
        if (signal?.aborted) return;
        setPosts(data);
        setPostsError(false);
      })
      .catch(() => {
        if (!signal?.aborted) setPostsError(true);
      })
      .finally(() => {
        if (!signal?.aborted) setLoadingPosts(false);
      });

  useEffect(() => {
    const controller = new AbortController();
    void fetchPosts(controller.signal);
    const interval = window.setInterval(() => void fetchPosts(controller.signal), 10_000);
    return () => {
      window.clearInterval(interval);
      controller.abort();
    };
  }, []);

  const scheduled = posts.filter((post) => post.status === "scheduled").sort((a, b) => Date.parse(a.scheduledFor) - Date.parse(b.scheduledFor));
  const published = posts.filter((post) => post.status === "published");

  const togglePlatform = (id: string) => {
    setSelectedPlatforms((current) => current.includes(id) ? current.filter((platform) => platform !== id) : [...current, id]);
  };

  const handleSchedule = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (selectedPlatforms.length === 0) {
      toast.error("Select at least one platform");
      return;
    }
    if (!scheduledDate || !scheduledTime) {
      toast.error("Select date and time");
      return;
    }
    if (selectedPlatforms.includes("instagram") && !media) {
      toast.error("Instagram requires an image or video");
      return;
    }

    const scheduledFor = new Date(scheduledDate + "T" + scheduledTime).toISOString();
    const formData = new FormData();
    formData.append("content", content);
    formData.append("scheduledFor", scheduledFor);
    formData.append("status", "scheduled");
    formData.append("platforms", JSON.stringify(selectedPlatforms));
    if (media) formData.append("media", media.file);

    setLoading(true);
    try {
      await api.post("/api/v1/posts", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      toast.success("Post scheduled!");
      setContent("");
      setScheduledDate("");
      setScheduledTime("");
      setSelectedPlatforms([]);
      setMedia(null);
      await fetchPosts();
    } catch (error) {
      toast.error(errorMessage(error, "Couldn’t schedule the post"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <PageIntro title="Post scheduler" description="Compose a post, choose where it goes, and set a publishing time." />
      <div className="schedule-layout">
        <section className="panel">
          <PanelHeading title="Compose post" />
          <form className="space-y-5 p-4 sm:p-5" onSubmit={handleSchedule}>
            <PlatformSelector selected={selectedPlatforms} onToggle={togglePlatform} />
            <div>
              <label className="field-label" htmlFor="post-content">Post content</label>
              <textarea id="post-content" className="field" required rows={5} placeholder="What do you want to share?" value={content} onChange={(event) => setContent(event.target.value)} aria-describedby="post-length" />
              <p id="post-length" className={`mt-1 text-right text-xs tabular-nums ${content.length > 270 ? "text-danger" : "text-muted"}`}>{content.length}/280 characters</p>
            </div>
            <div>
              <p className="field-label">Media <span className="font-normal text-muted">(optional)</span></p>
              {media ? (
                <div className="relative overflow-hidden rounded-xl border border-line bg-paper">
                  {media.file.type.startsWith("image/") ? (
                    <img src={media.previewUrl} alt="Selected attachment preview" className="h-40 w-full object-contain" />
                  ) : (
                    <video src={media.previewUrl} controls className="h-40 w-full object-contain" aria-label="Selected video preview" />
                  )}
                  <button type="button" className="icon-button absolute right-2 top-2 bg-surface shadow-sm" aria-label="Remove attachment" onClick={() => setMedia(null)}>
                    <XIcon size={18} aria-hidden="true" />
                  </button>
                </div>
              ) : (
                <label className="upload-target">
                  <span className="icon-tile"><ImagePlusIcon size={19} aria-hidden="true" /></span>
                  <span><span className="block text-sm font-bold text-brand">Choose an attachment</span><span className="block text-xs text-muted">Image or video</span></span>
                  <input className="sr-only" type="file" accept="image/*,video/*" onChange={(event) => {
                    const file = event.target.files?.[0];
                    if (file) setMedia({ file, previewUrl: URL.createObjectURL(file) });
                  }} />
                </label>
              )}
            </div>
            <ScheduleTimeFields date={scheduledDate} time={scheduledTime} onDateChange={setScheduledDate} onTimeChange={setScheduledTime} />
            <button type="submit" disabled={loading} className="btn btn-primary w-full">
              {loading ? <Loader2Icon size={17} className="animate-spin" aria-hidden="true" /> : <CalendarPlusIcon size={17} aria-hidden="true" />}
              {loading ? "Scheduling…" : "Schedule post"}
            </button>
          </form>
        </section>
        <div className="min-w-0 space-y-4">
          {postsError && <p className="notice" role="alert">Couldn’t refresh posts. Retrying shortly.</p>}
          <PostTable posts={scheduled} loading={loadingPosts} loadError={postsError} />
          <PostTable posts={published} published loading={loadingPosts} loadError={postsError} />
        </div>
      </div>
    </>
  );
}
