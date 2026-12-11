import { useState, type SubmitEvent } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { CalendarDaysIcon, EyeIcon, EyeOffIcon, Loader2Icon, SendIcon } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import api from "../api/axios.api";
import { errorMessage } from "../api/errorMessage";
import { Brand } from "../components/ui/Primitives";
import ThemeToggle from "../components/ui/ThemeToggle";

export default function Login() {
  const [loginState, setLoginState] = useState(true);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const { login, user } = useAuth();

  const handleSubmit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);
    setError("");
    try {
      const { data } = await api.post(`/api/v1/auth/${loginState ? "login" : "register"}`, { name, email, password });
      login(data.user, data.token);
      navigate("/dashboard");
    } catch (requestError) {
      setError(errorMessage(requestError, "Couldn’t complete the request. Please try again."));
    } finally {
      setLoading(false);
    }
  };

  if (user) return <Navigate to="/dashboard" replace />;

  return (
    <div className="auth-layout">
      <main className="auth-main">
        <div className="flex w-full items-center justify-between gap-3">
          <Brand />
          <ThemeToggle />
        </div>
        <div className="w-full">
          <h1 className="font-display text-4xl font-bold tracking-[-.05em]">{loginState ? "Welcome back" : "Create your account"}</h1>
          <p className="mt-2 text-muted">{loginState ? "Sign in to manage your publishing schedule." : "Set up your workspace to start scheduling posts."}</p>
          <form className="mt-7 space-y-4" onSubmit={handleSubmit}>
            {!loginState && (
              <div>
                <label className="field-label" htmlFor="auth-name">Name</label>
                <input className="field" id="auth-name" autoComplete="name" required value={name} onChange={(event) => setName(event.target.value)} />
              </div>
            )}
            <div>
              <label className="field-label" htmlFor="auth-email">Email address</label>
              <input className="field" id="auth-email" type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} />
            </div>
            <div>
              <label className="field-label" htmlFor="auth-password">Password</label>
              <div className="relative">
                <input className="field field-with-action" id="auth-password" type={showPassword ? "text" : "password"} autoComplete={loginState ? "current-password" : "new-password"} required value={password} onChange={(event) => setPassword(event.target.value)} />
                <button type="button" className="icon-button absolute right-0.5 top-0.5" aria-label={showPassword ? "Hide password" : "Show password"} onClick={() => setShowPassword(!showPassword)}>
                  {showPassword ? <EyeOffIcon size={18} aria-hidden="true" /> : <EyeIcon size={18} aria-hidden="true" />}
                </button>
              </div>
            </div>
            {error && <p role="alert" className="notice">{error}</p>}
            <button type="submit" className="btn btn-primary w-full" disabled={loading}>
              {loading && <Loader2Icon size={17} className="animate-spin" aria-hidden="true" />}
              {loading ? (loginState ? "Signing in…" : "Creating account…") : (loginState ? "Sign in" : "Create account")}
            </button>
          </form>
          <p className="mt-4 flex flex-wrap items-center gap-x-1 text-sm text-muted">
            {loginState ? "New to Scheduler?" : "Already have an account?"}
            <button type="button" className="btn btn-quiet" disabled={loading} onClick={() => { setLoginState(!loginState); setError(""); }}>
              {loginState ? "Create an account" : "Sign in"}
            </button>
          </p>
        </div>
      </main>
      <aside className="auth-art" aria-label="About Scheduler">
        <div className="auth-art-pattern" aria-hidden="true" />
        <span className="brand-mark mb-5"><SendIcon size={18} aria-hidden="true" /></span>
        <p className="max-w-[13ch] font-display text-[clamp(2.75rem,5vw,5.4rem)] leading-[.99] font-bold tracking-[-.055em]">Find your publishing rhythm.</p>
        <div className="mt-7 flex items-center gap-2 text-sm font-semibold text-glow"><CalendarDaysIcon size={17} aria-hidden="true" /> Plan, compose, and schedule from one workspace.</div>
      </aside>
    </div>
  );
}
