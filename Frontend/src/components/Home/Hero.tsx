import { CalendarDaysIcon, CalendarPlusIcon, Clock3Icon, SparklesIcon } from "lucide-react";
import { Link } from "react-router-dom";
import { PLATFORMS } from "../../assets/assets";
import { useAuth } from "../../context/AuthContext";
import { Badge } from "../ui/Primitives";

const previewPosts = [
  { title: "Share the spring collection", platform: "instagram", time: "09:00", day: "Mon", tone: "lavender" },
  { title: "Behind the launch", platform: "linkedin", time: "12:30", day: "Tue", tone: "peach" },
  { title: "A first look at what’s next", platform: "twitter", time: "16:00", day: "Wed", tone: "mint" },
];

export default function Hero() {
  const { user } = useAuth();
  return (
    <>
      <section className="marketing-hero marketing-dark">
        <div className="marketing-container hero-grid">
          <div>
            <h1>Put every post on the calendar.</h1>
            <p className="hero-lead">Draft with AI, schedule across your social channels, and see exactly what’s going out next.</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link to={user ? "/dashboard" : "/login"} className="btn hero-primary"><CalendarPlusIcon size={18} aria-hidden="true" />{user ? "Open workspace" : "Start for free"}</Link>
              <a href="#how-it-works" className="btn hero-secondary">See how it works</a>
            </div>
          </div>
          <figure className="preview-frame">
            <div className="preview-schedule">
              <div className="preview-heading">
                <div className="flex min-w-0 items-center gap-2.5">
                  <span className="icon-tile"><CalendarDaysIcon size={19} aria-hidden="true" /></span>
                  <div><p className="font-bold">Publishing queue</p><p className="text-xs text-muted">Sample week</p></div>
                </div>
                <Badge tone="accent">Preview</Badge>
              </div>
              <div className="preview-rows">
                {previewPosts.map(({ title, platform, time, day, tone }) => {
                  const Icon = PLATFORMS.find(({ id }) => id === platform)?.icon;
                  return (
                    <div key={title} className={`preview-row preview-${tone}`}>
                      <span className="preview-date">{day}<strong>{time}</strong></span>
                      <span className="min-w-0 text-sm font-bold">{title}</span>
                      {Icon && <Icon className="size-4" aria-label={platform} />}
                    </div>
                  );
                })}
              </div>
              <div className="preview-foot"><Clock3Icon size={15} aria-hidden="true" /> <span>3 posts scheduled</span><span className="ml-auto flex items-center gap-1.5"><SparklesIcon size={14} aria-hidden="true" /> AI Composer</span></div>
            </div>
          </figure>
        </div>
      </section>
      <div className="platform-strip">
        <div className="marketing-container flex flex-wrap items-center justify-between gap-x-6 gap-y-4 py-5">
          <p className="text-sm font-bold text-muted">Supported channels</p>
          <ul className="flex flex-wrap items-center gap-x-6 gap-y-3 text-sm font-semibold text-ink">
            {PLATFORMS.map(({ id, name, icon: Icon }) => <li className="flex items-center gap-2" key={id}><Icon className="size-4" aria-hidden="true" />{name}</li>)}
          </ul>
        </div>
      </div>
    </>
  );
}
