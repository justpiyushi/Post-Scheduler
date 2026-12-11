import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

export default function CTA() {
  const { user } = useAuth();
  return (
    <section className="marketing-container pb-12 sm:pb-20">
      <div className="marketing-cta marketing-dark">
        <h2>Plan your next post with Scheduler.</h2>
        <Link to={user ? "/dashboard" : "/login"} className="btn hero-primary">{user ? "Open workspace" : "Get started"}</Link>
      </div>
    </section>
  );
}
