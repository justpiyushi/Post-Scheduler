const testimonials = [
  {
    name: "Sarah K.",
    role: "Marketing Manager",
    text: "Scheduler has saved our team 10+ hours a week. The AI composer is genuinely impressive — it writes content that sounds like us.",
  },
  {
    name: "Marcus L.",
    role: "Indie Creator",
    text: "I used to dread posting. Now I queue up a whole week of content in 20 minutes. The smart scheduling feature alone is worth it.",
  },
  {
    name: "Priya D.",
    role: "Startup Founder",
    text: "Finally a scheduler that's beautiful AND powerful. The clean dashboard makes it easy to see exactly what's going out and when.",
  },
];

export default function Testimonials() {
  return (
    <section className="marketing-section testimonial-section">
      <div className="marketing-container">
        <div className="marketing-heading"><h2>What creators and teams say</h2></div>
        <div className="grid gap-4 md:grid-cols-3">
          {testimonials.map(({ name, role, text }) => (
            <figure key={name} className="quote-card">
              <blockquote>“{text}”</blockquote>
              <figcaption><span className="profile-avatar" aria-hidden="true">{name[0]}</span><span><strong>{name}</strong><small>{role}</small></span></figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
