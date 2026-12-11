import {
  CalendarDaysIcon,
  PlusIcon,
  ActivityIcon,
  CircleCheckIcon,
  ClockIcon,
  MessageSquareIcon,
  SendIcon,
  Share2Icon,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios.api";
import type { Post, SocialAccount } from "../api/models";
import PostTable from "../components/PostTable";
import { Badge, EmptyState, PanelHeading } from "../components/ui/Primitives";
import { useAuth } from "../context/AuthContext";

interface DashboardActivity {
  _id: string;
  actionType: string;
  createdAt: string;
  description: string;
}

interface DashboardData {
  posts: Post[];
  accounts: SocialAccount[];
  activities: DashboardActivity[];
}

const activityTypes: Partial<
  Record<string, { label: string; icon: typeof SendIcon }>
> = {
  POST_PUBLISHED: { label: "Published", icon: SendIcon },
  AI_REPLY: { label: "AI reply", icon: MessageSquareIcon },
};

const Dashboard = () => {
  const { user } = useAuth();
  const [data, setData] = useState<DashboardData | null>(null);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    const request = { signal: controller.signal, timeout: 15_000 };
    let refreshTimer: number | undefined;

    const fetchDashboardData = async () => {
      try {
        const [posts, accounts, activity] = await Promise.all([
          api.get<Post[]>("/api/v1/posts", request),
          api.get<SocialAccount[]>("/api/v1/accounts", request),
          api.get<DashboardActivity[]>("/api/v1/activity", request),
        ]);

        if (controller.signal.aborted) return;
        setData({
          posts: posts.data,
          accounts: accounts.data,
          activities: activity.data,
        });
        setLoadError(false);
      } catch {
        if (!controller.signal.aborted) setLoadError(true);
      } finally {
        if (!controller.signal.aborted) {
          refreshTimer = window.setTimeout(fetchDashboardData, 30_000);
        }
      }
    };

    void fetchDashboardData();
    return () => {
      controller.abort();
      window.clearTimeout(refreshTimer);
    };
  }, []);

  const now = new Date();
  const hour = now.getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
  const name = user?.name?.trim();
  const scheduled = data?.posts.filter((post) => post.status === "scheduled") ?? [];
  const connected = data?.accounts.filter((account) => account.status === "connected") ?? [];
  const platforms = new Set(connected.map((account) => account.platform)).size;
  const upcoming = [...scheduled].sort((a, b) => Date.parse(a.scheduledFor) - Date.parse(b.scheduledFor));
  const activities = data?.activities;
  const loading = !data && !loadError;

  const postsByDate = new Map<string, number>();
  for (const post of scheduled) {
    const day = new Date(post.scheduledFor).toDateString();
    postsByDate.set(day, (postsByDate.get(day) ?? 0) + 1);
  }

  const week = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(now);
    date.setDate(date.getDate() + index);
    return {
      date,
      label: index === 0 ? "Today" : date.toLocaleDateString(undefined, { weekday: "short" }),
      count: postsByDate.get(date.toDateString()) ?? 0,
    };
  });
  const maxDay = Math.max(1, ...week.map(({ count }) => count));
  const weekTotal = week.reduce((sum, { count }) => sum + count, 0);
  const cards = [
    { label: "Scheduled posts", value: scheduled.length, detail: week[0].count + " due today", icon: ClockIcon, tone: "" },
    { label: "Published posts", value: data?.posts.filter((post) => post.status === "published").length, icon: CircleCheckIcon, tone: "success" },
    { label: "Connected accounts", value: connected.length, detail: platforms + (platforms === 1 ? " platform" : " platforms"), icon: Share2Icon, tone: "warm" },
  ];

  return (
    <div className="space-y-4">
      <section className="dashboard-welcome">
        <div className="dashboard-orbits" aria-hidden="true"><span /><span /><span /><span /><span /></div>
        <div className="min-w-0">
          <p className="mb-2 flex items-center gap-2 text-sm font-semibold">
            <CalendarDaysIcon size={16} aria-hidden="true" />
            {now.toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" })}
          </p>
          <h1>{greeting}{name ? ", " + name : ""}.</h1>
          <p className="mt-2 text-sm">Keep track of what’s scheduled and what’s already live.</p>
        </div>
        <Link to="/schedule" className="btn btn-primary"><PlusIcon size={17} aria-hidden="true" /> Schedule a post</Link>
      </section>

      {loadError && (
        <p role="alert" className="notice">
          {data ? "Couldn’t refresh the dashboard. Showing the last loaded data." : "Couldn’t load the dashboard. Retrying shortly."}
        </p>
      )}

      <div className="grid gap-3 min-[620px]:grid-cols-3">
        {cards.map(({ label, value, detail, icon: Icon, tone }) => (
          <section className="panel metric-card" key={label}>
            <div className="metric-label mb-3 flex items-center justify-between gap-2">
              <h2 className="text-sm font-semibold text-muted">{label}</h2>
              <span className={`icon-tile ${tone}`}><Icon size={18} aria-hidden="true" /></span>
            </div>
            <div className="metric-reading flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <span className="metric-value">{data ? value : "—"}</span>
              {data && detail && <span className="text-xs font-semibold text-muted">{detail}</span>}
            </div>
          </section>
        ))}
      </div>

      <div className="dashboard-split">
        <section className="panel">
          <PanelHeading title="Publishing schedule" description="Scheduled posts over the next seven days" action={data && <Badge tone="accent">{weekTotal} {weekTotal === 1 ? "post" : "posts"}</Badge>} />
          {data ? (
            <>
              <ul className="chart-grid" role="list" aria-label="Scheduled posts by day">
                {week.map(({ date, label, count }) => (
                  <li key={date.toDateString()} className="chart-cell">
                    <span className="sr-only">{date.toLocaleDateString(undefined, { weekday: "long", month: "short", day: "numeric" })}: {count} {count === 1 ? "post" : "posts"}</span>
                    <span className="tabular-nums font-bold" aria-hidden="true">{count}</span>
                    <span className="chart-track" aria-hidden="true">
                      <span className="chart-bar" data-empty={count === 0} style={{ height: (count / maxDay * 100) + "%" }} />
                    </span>
                    <span className={label === "Today" ? "font-bold text-brand" : "text-muted"} aria-hidden="true">{label}</span>
                  </li>
                ))}
              </ul>
              {weekTotal ? <p className="chart-key">Scheduled posts</p> : <p className="px-5 pb-4 text-xs text-muted">Nothing scheduled for the next seven days.</p>}
            </>
          ) : <p role="status" className="px-5 py-7 text-sm text-muted">{loading ? "Loading schedule…" : "Schedule is temporarily unavailable."}</p>}
        </section>

        <section className="panel">
          <PanelHeading title="Recent activity" description="Updates from your workspace" action={activities && <Badge>{activities.length} {activities.length === 1 ? "event" : "events"}</Badge>} />
          {!activities ? (
            <p role="status" className="px-5 py-7 text-sm text-muted">{loading ? "Loading activity…" : "Activity is temporarily unavailable."}</p>
          ) : activities.length === 0 ? (
            <EmptyState icon={ActivityIcon} title="No activity yet" description="Publishing updates will show up here." />
          ) : (
            <ul className="activity-feed divide-y divide-line" tabIndex={0} aria-label="Recent activity events">
              {activities.map((activity) => {
                const { label, icon: Icon } = activityTypes[activity.actionType] ?? { label: "Activity", icon: ActivityIcon };
                return (
                  <li key={activity._id} className="flex items-start gap-3 px-5 py-3">
                    <span className={`icon-tile ${activity.actionType === "POST_PUBLISHED" ? "success" : ""}`}><Icon size={16} aria-hidden="true" /></span>
                    <div className="min-w-0">
                      <p className="text-sm font-bold">{label}</p>
                      <p className="wrap-anywhere text-sm text-muted">{activity.description}</p>
                      <time dateTime={activity.createdAt} className="text-xs text-muted">{new Date(activity.createdAt).toLocaleString()}</time>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>

      <PostTable posts={upcoming.slice(0, 5)} overview loading={loading} loadError={loadError && !data} />
    </div>
  );
};

export default Dashboard;
