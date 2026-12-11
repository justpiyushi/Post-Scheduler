import { BarChart3Icon, CalendarDaysIcon, HashIcon, Link2Icon, SparklesIcon } from "lucide-react";

const features = [
  { icon: CalendarDaysIcon, title: "Multi-platform scheduling", description: "Choose your channels and publishing time in one form. See scheduled and published posts in the same workspace." },
  { icon: SparklesIcon, title: "AI captions and images", description: "Start with a prompt, choose a tone, and generate a caption with an optional image." },
  { icon: BarChart3Icon, title: "Publishing dashboard", description: "See what’s due today, check the next seven days, and follow recent publishing activity." },
  { icon: Link2Icon, title: "Connected accounts", description: "Manage your X, LinkedIn, Facebook, and Instagram connections in one place." },
  { icon: HashIcon, title: "Hashtag suggestions", description: "Get relevant hashtags as part of your generated captions." },
];

export default function Features() {
  return (
    <section id="features" className="marketing-section">
      <div className="marketing-container">
        <div className="marketing-heading">
          <h2>From first draft to published post.</h2>
          <p>Plan content, connect your channels, and keep track of the queue from one workspace.</p>
        </div>
        <div className="feature-grid">
          {features.map(({ icon: Icon, title, description }) => (
            <article className="feature-card" key={title}>
              <span className="icon-tile"><Icon size={22} aria-hidden="true" /></span>
              <h3>{title}</h3>
              <p>{description}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
