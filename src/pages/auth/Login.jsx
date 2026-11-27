
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  GraduationCap,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
ArrowLeft,
  ShieldCheck,
  BriefcaseBusiness,
} from "lucide-react";
import { loginUser } from "../../services/authService";
import { useAuth } from "../../context/AuthContext";

function Login() {
  const navigate = useNavigate();
  const { setUser } = useAuth();

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    email: "",
    password: "",
    remember: false,
  });

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));

    if (error) setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const result = await loginUser({
        email: formData.email.trim(),
        password: formData.password,
      });

      if (!result.success || !result.data?.user) {
        setError(result.message || "Login failed. Please try again.");
        return;
      }

      const user = result.data.user;
      setUser(user);

      const roleRoutes = {
        super_admin: "/super-admin",
        college_admin: "/college-admin",
        placement_officer: "/placement",
        student: "/student",
        company_recruiter: "/company",
      };

      const destination = roleRoutes[user.role];

      if (!destination) {
        setError("Invalid account role. Please contact the administrator.");
        return;
      }

      navigate(destination, { replace: true });
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to connect to the server. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-4 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-500/10";

  return (

    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-100 via-indigo-50 to-blue-100 p-4">
<Link
  to="/"
  className="fixed left-5 top-5 z-50 inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white/90 px-4 py-2 text-sm font-semibold text-slate-600 shadow-sm backdrop-blur transition hover:border-indigo-200 hover:text-indigo-600"
>
  <ArrowLeft size={16} />
  Back to Home
</Link>
      <div className="grid w-full max-w-4xl overflow-hidden rounded-3xl border border-white bg-white shadow-2xl shadow-slate-300/50 md:grid-cols-2">

        {/* Brand panel */}
        <div className="relative hidden flex-col justify-between overflow-hidden bg-slate-950 p-9 text-white md:flex">
          <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-indigo-600/20 blur-3xl" />
          <div className="absolute -bottom-20 -left-20 h-64 w-64 rounded-full bg-blue-500/20 blur-3xl" />

          <Link to="/" className="relative flex items-center gap-3">
            <div className="rounded-xl bg-indigo-600 p-2.5">
              <GraduationCap size={27} />
            </div>
            <div>
              <h1 className="text-xl font-bold">
                Campus<span className="text-indigo-400">Connect</span>
              </h1>
              <p className="text-[10px] tracking-[0.2em] text-slate-400">
                PLACEMENT PORTAL
              </p>
            </div>
          </Link>

          <div className="relative py-10">
            <span className="inline-flex items-center gap-2 rounded-full border border-indigo-400/30 bg-indigo-500/10 px-3 py-1.5 text-xs font-medium text-indigo-300">
              <BriefcaseBusiness size={14} />
              Your career starts here
            </span>

            <h2 className="mt-6 text-4xl font-bold leading-tight">
              Connect.
              <span className="block text-indigo-400">Discover.</span>
              Succeed.
            </h2>

            <p className="mt-5 max-w-xs text-sm leading-7 text-slate-400">
              Discover opportunities, manage applications and take the next
              step in your professional journey.
            </p>
          </div>

          <div className="relative flex items-center gap-2 border-t border-slate-800 pt-5 text-xs text-slate-400">
            <ShieldCheck size={17} className="text-indigo-400" />
            Secure access for the CampusConnect community.
          </div>
        </div>

        {/* Login form */}
        <div className="flex flex-col justify-center p-6 sm:p-9 lg:p-11">
          <div className="mb-7 md:hidden">
            <Link to="/" className="inline-flex items-center gap-2">
              <div className="rounded-xl bg-indigo-600 p-2 text-white">
                <GraduationCap size={25} />
              </div>
              <span className="text-xl font-bold text-slate-900">
                Campus<span className="text-indigo-600">Connect</span>
              </span>
            </Link>
          </div>

          <div className="mb-7">
            <p className="text-xs font-bold tracking-widest text-indigo-600">
              WELCOME BACK
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
              Sign in to your account
            </h2>
            <p className="mt-2 text-sm text-slate-500">
              Enter your account details to continue.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Email address
              </label>
              <div className="relative">
                <Mail
                  size={18}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="you@example.com"
                  required
                  disabled={loading}
                  autoComplete="username"
                  className={inputClass}
                />
              </div>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Password
              </label>
              <div className="relative">
                <Lock
                  size={18}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Enter your password"
                  required
                  disabled={loading}
                  autoComplete="current-password"
                  className={`${inputClass} pr-12`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-indigo-600"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <div className="flex items-center">
              <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-600">
                <input
                  type="checkbox"
                  name="remember"
                  checked={formData.remember}
                  onChange={handleChange}
                  disabled={loading}
                  className="h-4 w-4 accent-indigo-600"
                />
                Remember me
              </label>
            </div>

            {error && (
              <div
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
              >
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 py-3.5 text-sm font-semibold text-white shadow-lg shadow-indigo-200 transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Signing in..." : "Sign In"}
              {!loading && <ArrowRight size={18} />}
            </button>
          </form>

          <div className="mt-7 border-t border-slate-100 pt-6 text-center">
            <p className="text-sm text-slate-500">
              Don't have an account?{" "}
              <Link
                to="/register"
                className="font-semibold text-indigo-600 hover:text-indigo-700"
              >
                Create account
              </Link>
            </p>
          </div>

          <p className="mt-5 flex items-center justify-center gap-2 text-xs text-slate-400">
            <ShieldCheck size={15} />
            Secure login to CampusConnect
          </p>
        </div>
      </div>
    </div>
  );
}

export default Login;
