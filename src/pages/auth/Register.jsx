
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  GraduationCap,
  Mail,
  Lock,
  Eye,
  EyeOff,
  Building2,
  IdCard,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  LoaderCircle,
} from "lucide-react";

import {
  getRegistrationColleges,
  registerStudent,
} from "../../services/registrationService";

function Register() {
  const navigate = useNavigate();

  const [colleges, setColleges] = useState([]);
  const [loadingColleges, setLoadingColleges] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [formData, setFormData] = useState({
    college_id: "",
    student_id: "",
    email: "",
    password: "",
    confirmPassword: "",
    terms: false,
  });

  useEffect(() => {
    loadColleges();
  }, []);

  const loadColleges = async () => {
    try {
      setLoadingColleges(true);
      const result = await getRegistrationColleges();

      if (!result.success) {
        throw new Error(result.message || "Unable to load colleges.");
      }

      setColleges(result.data?.colleges || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to load colleges."
      );
    } finally {
      setLoadingColleges(false);
    }
  };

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
    setSuccess("");

    if (!formData.college_id) {
      setError("Please select your college.");
      return;
    }

    if (!formData.student_id.trim() || !formData.email.trim()) {
      setError("Please complete all required fields.");
      return;
    }

    if (formData.password.length < 8 || formData.password.length > 72) {
      setError("Password must be between 8 and 72 characters.");
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (!formData.terms) {
      setError("Please accept the terms and conditions.");
      return;
    }

    try {
      setSubmitting(true);

      const result = await registerStudent({
        college_id: Number(formData.college_id),
        student_id: formData.student_id.trim(),
        email: formData.email.trim().toLowerCase(),
        password: formData.password,
      });

      if (!result.success) {
        throw new Error(result.message || "Registration failed.");
      }

      setSuccess("Your account has been created successfully.");

      setFormData({
        college_id: "",
        student_id: "",
        email: "",
        password: "",
        confirmPassword: "",
        terms: false,
      });
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Registration failed. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass =
    "w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-10 pr-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-500/10";

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-100 via-indigo-50 to-blue-100 p-4">
      <div className="w-full max-w-2xl overflow-hidden rounded-3xl border border-white bg-white shadow-2xl shadow-slate-300/50">

        {/* Header */}
        <div className="border-b border-slate-100 px-6 py-5 sm:px-9">
          <div className="flex items-center justify-between gap-3">
            <Link to="/" className="flex items-center gap-2.5">
              <div className="rounded-xl bg-indigo-600 p-2.5 text-white">
                <GraduationCap size={25} />
              </div>
              <span className="text-xl font-bold text-slate-900">
                Campus<span className="text-indigo-600">Connect</span>
              </span>
            </Link>

            <span className="hidden items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1.5 text-xs font-medium text-indigo-700 sm:flex">
              <ShieldCheck size={14} />
              Student registration
            </span>
          </div>
        </div>

        <div className="px-6 py-7 sm:px-9 sm:py-8">
          <div className="mb-6">
            <p className="text-xs font-bold tracking-widest text-indigo-600">
              JOIN CAMPUSCONNECT
            </p>
            <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Create your account
            </h1>
            <p className="mt-2 text-sm text-slate-500">
              Use your college-registered details to get started.
            </p>
          </div>

          <div className="mb-6 flex items-start gap-3 rounded-xl border border-indigo-100 bg-indigo-50/70 p-3.5">
            <ShieldCheck className="mt-0.5 shrink-0 text-indigo-600" size={20} />
            <p className="text-xs leading-5 text-indigo-800">
              Your student ID and email will be verified against your
              college records. Your name will be retrieved automatically.
            </p>
          </div>

          {error && (
            <div
              role="alert"
              className="mb-5 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700"
            >
              <AlertCircle size={18} className="mt-0.5 shrink-0" />
              {error}
            </div>
          )}

          {success && (
            <div className="mb-5 rounded-xl border border-green-200 bg-green-50 p-4">
              <div className="flex items-center gap-2 text-sm font-semibold text-green-800">
                <CheckCircle2 size={19} />
                {success}
              </div>
              <button
                type="button"
                onClick={() => navigate("/login")}
                className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-green-600 py-2.5 text-sm font-semibold text-white transition hover:bg-green-700"
              >
                Continue to Login <ArrowRight size={17} />
              </button>
            </div>
          )}

          <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-4 sm:grid-cols-2">

            {/* College */}
            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                College
              </label>
              <div className="relative">
                <Building2
                  size={17}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <select
                  name="college_id"
                  value={formData.college_id}
                  onChange={handleChange}
                  disabled={loadingColleges || submitting || colleges.length === 0}
                  required
                  className={`${inputClass} appearance-none`}
                >
                  <option value="">
                    {loadingColleges ? "Loading colleges..." : "Select your college"}
                  </option>
                  {colleges.map((college) => (
                    <option key={college.id} value={college.id}>
                      {college.name}
                    </option>
                  ))}
                </select>
              </div>
              {!loadingColleges && colleges.length === 0 && (
                <p className="mt-1.5 text-xs text-amber-600">
                  No active colleges are available for registration.
                </p>
              )}
            </div>

            {/* Student ID */}
            <div>
              <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                Student ID
              </label>
              <div className="relative">
                <IdCard
                  size={17}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  type="text"
                  name="student_id"
                  value={formData.student_id}
                  onChange={handleChange}
                  placeholder="Your student ID"
                  maxLength={100}
                  required
                  className={inputClass}
                />
              </div>
            </div>

            {/* Email */}
            <div>
              <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                College email
              </label>
              <div className="relative">
                <Mail
                  size={17}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="Your registered email"
                  autoComplete="email"
                  required
                  className={inputClass}
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                Password
              </label>
              <div className="relative">
                <Lock
                  size={17}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Minimum 8 characters"
                  minLength={8}
                  maxLength={72}
                  autoComplete="new-password"
                  required
                  className={`${inputClass} pr-10`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-indigo-600"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </div>

            {/* Confirm password */}
            <div>
              <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                Confirm password
              </label>
              <div className="relative">
                <Lock
                  size={17}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  placeholder="Re-enter password"
                  minLength={8}
                  maxLength={72}
                  autoComplete="new-password"
                  required
                  className={`${inputClass} pr-10`}
                />
                <button
                  type="button"
                  onClick={() =>
                    setShowConfirmPassword(!showConfirmPassword)
                  }
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-indigo-600"
                  aria-label={
                    showConfirmPassword ? "Hide password" : "Show password"
                  }
                >
                  {showConfirmPassword ? (
                    <EyeOff size={17} />
                  ) : (
                    <Eye size={17} />
                  )}
                </button>
              </div>
            </div>

            {/* Terms */}
            <div className="sm:col-span-2">
              <label className="flex cursor-pointer items-start gap-2 text-xs leading-5 text-slate-600">
                <input
                  type="checkbox"
                  name="terms"
                  checked={formData.terms}
                  onChange={handleChange}
                  className="mt-1 h-4 w-4 accent-indigo-600"
                />
                I confirm that my information is accurate and agree to the
                CampusConnect terms and conditions.
              </label>
            </div>

            {/* Submit */}
            <div className="sm:col-span-2">
              <button
                type="submit"
                disabled={submitting || loadingColleges || colleges.length === 0}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 py-3.5 text-sm font-semibold text-white shadow-lg shadow-indigo-200 transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting ? (
                  <>
                    <LoaderCircle size={18} className="animate-spin" />
                    Creating account...
                  </>
                ) : (
                  <>
                    Create Student Account
                    <ArrowRight size={18} />
                  </>
                )}
              </button>
            </div>
          </form>

          <div className="mt-6 border-t border-slate-100 pt-5 text-center">
            <p className="text-sm text-slate-500">
              Already registered?{" "}
              <Link
                to="/login"
                className="font-semibold text-indigo-600 hover:text-indigo-700"
              >
                Sign in
              </Link>
            </p>
          </div>
        </div>

        <div className="border-t border-slate-100 bg-slate-50 px-6 py-3 text-center text-xs text-slate-400">
          <ShieldCheck size={14} className="mr-1 inline" />
          Secure student registration · CampusConnect
        </div>
      </div>
    </div>
  );
}

export default Register;
