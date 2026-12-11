import { CheckIcon } from "lucide-react";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

const pricingPlans = [
  { name: "Starter", price: "Free", description: "For creators getting started with scheduling.", features: ["2 social accounts", "10 scheduled posts/month", "AI content (5 credits/mo)", "Basic dashboard"] },
  { name: "Pro", price: "$29", period: "/month", description: "For creators publishing across more channels.", features: ["Unlimited accounts", "Unlimited scheduling", "AI content (200 credits/mo)", "Priority support"] },
  { name: "Agency", price: "$79", period: "/month", description: "For teams managing multiple brands.", features: ["Everything in Pro", "5 team members", "Unlimited AI credits", "Custom AI personas", "Dedicated support"] },
];

export default function Pricing() {
  const { user } = useAuth();
  return (
    <section id="pricing" className="marketing-section">
      <div className="marketing-container">
        <div className="marketing-heading"><h2>Pricing</h2><p>Start with the workspace. Paid plans are shown as a preview.</p></div>
        <div className="grid items-stretch gap-4 md:grid-cols-3">
          {pricingPlans.map(({ name, price, period, description, features }) => (
            <article className={`price-card ${name === "Pro" ? "price-featured" : ""}`} key={name}>
              <h3>{name}</h3>
              <p className="mt-2"><strong>{price}</strong>{period && <span className="text-sm text-muted"> {period}</span>}</p>
              <p className="mt-2 text-sm text-muted">{description}</p>
              <ul className="my-5 space-y-3">
                {features.map((feature) => <li key={feature} className="flex items-start gap-2 text-sm"><CheckIcon size={16} className="mt-0.5 text-brand" aria-hidden="true" />{feature}</li>)}
              </ul>
              {name === "Starter" && <Link className="btn btn-primary mt-auto" to={user ? "/dashboard" : "/login"}>{user ? "Open workspace" : "Get started free"}</Link>}
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
