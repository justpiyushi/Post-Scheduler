const steps = [
  { title: "Connect your accounts", description: "Link the profiles and pages you want to publish to." },
  { title: "Prepare your post", description: "Write a caption yourself or generate a draft and image in AI Composer." },
  { title: "Choose a time", description: "Pick destinations and a date. Scheduler sends your post when it’s due." },
];

export default function HowItWorks() {
  return (
    <section id="how-it-works" className="marketing-section marketing-workflow">
      <div className="marketing-container workflow-layout">
        <div className="marketing-heading"><h2>How it works</h2></div>
        <ol className="workflow-list">
          {steps.map(({ title, description }, index) => (
            <li key={title}>
              <span className="workflow-number" aria-hidden="true">{index + 1}</span>
              <div><h3>{title}</h3><p>{description}</p></div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
