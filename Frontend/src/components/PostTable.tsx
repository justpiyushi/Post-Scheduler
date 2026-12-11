import { CalendarDaysIcon, SendIcon } from "lucide-react";
import { Link } from "react-router-dom";
import type { Post } from "../api/models";
import { PLATFORMS } from "../assets/assets";
import { Badge, EmptyState, PanelHeading } from "./ui/Primitives";

const dateFormat = new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" });

function Destinations({ platforms }: { platforms: string[] }) {
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {platforms.map((platform) => {
        const meta = PLATFORMS.find((item) => item.id === platform);
        return meta ? (
          <span key={platform} title={meta.name} className="grid size-7 place-items-center rounded-md bg-paper text-ink">
            <meta.icon className="size-3.5" aria-hidden="true" />
            <span className="sr-only">{meta.name}</span>
          </span>
        ) : <Badge key={platform}>{platform.replaceAll("_", " ")}</Badge>;
      })}
      {platforms.length === 0 && <span className="text-muted">None</span>}
    </div>
  );
}

export default function PostTable({ posts, published = false, overview = false, loading = false, loadError = false }: {
  posts: Post[];
  published?: boolean;
  overview?: boolean;
  loading?: boolean;
  loadError?: boolean;
}) {
  const title = published ? "Published posts" : "Upcoming posts";
  return (
    <section className="panel overflow-hidden">
      <PanelHeading
        title={title}
        action={overview
          ? <Link to="/schedule" className="btn btn-quiet">View scheduler</Link>
          : <Badge tone={published ? "success" : "accent"}>{posts.length}</Badge>}
      />
      {loading ? (
        <p className="px-5 py-7 text-sm text-muted" role="status">Loading posts…</p>
      ) : loadError && posts.length === 0 ? (
        <p className="px-5 py-7 text-sm text-muted" role="status">Posts are temporarily unavailable.</p>
      ) : posts.length === 0 ? (
        <EmptyState
          icon={published ? SendIcon : CalendarDaysIcon}
          title={published ? "No published posts yet" : "No posts in the queue"}
          description={published ? "Published posts will appear here." : "Scheduled posts will appear here in the order they are due."}
        />
      ) : (
        <table className="data-table" role="table" aria-label={title}>
          <thead role="rowgroup"><tr role="row">
            <th role="columnheader" scope="col">Post</th>
            <th role="columnheader" scope="col">Platforms</th>
            <th role="columnheader" scope="col">{published ? "Published at" : "Scheduled for"}</th>
          </tr></thead>
          <tbody role="rowgroup">
            {posts.map((post) => {
              const date = published ? post.updatedAt || post.scheduledFor : post.scheduledFor;
              return (
                <tr role="row" key={post._id}>
                  <td role="cell">
                    <p className="font-medium text-ink">{post.content || "Untitled post"}</p>
                    {post.mediaType && <span className="mt-1 inline-block text-xs capitalize text-muted">{post.mediaType}</span>}
                  </td>
                  <td role="cell" data-label="Platforms"><Destinations platforms={post.platforms ?? []} /></td>
                  <td role="cell" data-label={published ? "Published at" : "Scheduled for"}>
                    <time dateTime={date} className="text-sm text-muted tabular-nums">
                      {Number.isNaN(new Date(date).getTime()) ? "Unavailable" : dateFormat.format(new Date(date))}
                    </time>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </section>
  );
}
