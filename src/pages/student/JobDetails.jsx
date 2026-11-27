
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  BriefcaseBusiness,
  MapPin,
  Clock,
  Building2,
  CalendarDays,
  GraduationCap,
  Users,
  Banknote,
  LoaderCircle,
  AlertCircle,
  Globe,
  Send,
  CheckCircle2,
  FileText,
  Sparkles,
  RefreshCw,
  XCircle,
  HelpCircle,
  ClipboardList,
  Info,
} from "lucide-react";

import { getStudentJobDetails } from "../../services/jobService";
import {
  applyForJob,
  checkJobCVMatch,
} from "../../services/studentPortalService";

function JobDetails() {
  const { id } = useParams();

  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeTab, setActiveTab] = useState("overview");

  const [coverLetter, setCoverLetter] = useState("");
  const [applying, setApplying] = useState(false);
  const [applicationError, setApplicationError] = useState("");
  const [applicationSuccess, setApplicationSuccess] = useState("");
  const [alreadyApplied, setAlreadyApplied] = useState(false);

  const [cvMatch, setCvMatch] = useState(null);
  const [matching, setMatching] = useState(false);
  const [matchError, setMatchError] = useState("");

  useEffect(() => {
    const fetchJob = async () => {
      try {
        setLoading(true);
        setError("");

        const result = await getStudentJobDetails(id);

        if (!result.success) {
          throw new Error(result.message || "Unable to load job details.");
        }

        const data = result.data || result;

        if (!data.job) {
          throw new Error("Job details were not found.");
        }

        setJob(data.job);
      } catch (err) {
        setError(
          err.response?.data?.message ||
            err.message ||
            "Unable to load job details."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchJob();

    setCvMatch(null);
    setMatchError("");
    setApplicationError("");
    setApplicationSuccess("");
    setAlreadyApplied(false);
    setActiveTab("overview");
  }, [id]);

  const handleCheckCVMatch = async () => {
    try {
      setMatching(true);
      setMatchError("");
      setCvMatch(null);
      setApplicationError("");

      const result = await checkJobCVMatch(id);

      if (!result.success) {
        throw new Error(
          result.message || "Unable to check CV compatibility."
        );
      }

      const matchData = result.data?.match;

      if (!matchData) {
        throw new Error("Invalid CV matching response.");
      }

      setCvMatch(matchData);
    } catch (err) {
      setMatchError(
        err.response?.data?.message ||
          err.message ||
          "Unable to check your CV. Please try again."
      );
    } finally {
      setMatching(false);
    }
  };

  const canApply = Boolean(cvMatch);

  const handleApply = async (e) => {
    e.preventDefault();

    if (applying || alreadyApplied) return;

    if (!cvMatch) {
      setApplicationError("Please check your CV compatibility first.");
      return;
    }

    try {
      setApplying(true);
      setApplicationError("");
      setApplicationSuccess("");

      const result = await applyForJob({
        job_id: Number(id),
        cover_letter: coverLetter.trim(),
      });

      if (!result.success) {
        throw new Error(result.message || "Unable to submit application.");
      }

      setAlreadyApplied(true);
      setApplicationSuccess(
        result.message || "Your application was submitted successfully!"
      );
      setCoverLetter("");
    } catch (err) {
      const status = err.response?.status;
      const message =
        err.response?.data?.message ||
        err.message ||
        "Unable to submit your application.";

      if (status === 409) {
        setAlreadyApplied(true);
      }

      setApplicationError(message);
    } finally {
      setApplying(false);
    }
  };

  const formatSalary = () => {
    if (job.salary_min == null && job.salary_max == null) {
      return "Salary not disclosed";
    }

    const currency = job.salary_currency || "NPR";

    if (job.salary_min != null && job.salary_max != null) {
      return `${currency} ${Number(job.salary_min).toLocaleString()} - ${Number(
        job.salary_max
      ).toLocaleString()}`;
    }

    if (job.salary_min != null) {
      return `From ${currency} ${Number(job.salary_min).toLocaleString()}`;
    }

    return `Up to ${currency} ${Number(job.salary_max).toLocaleString()}`;
  };

  const formatDate = (date) => {
    if (!date) return "Not specified";

    return new Date(`${String(date).slice(0, 10)}T00:00:00`).toLocaleDateString(
      undefined,
      {
        day: "numeric",
        month: "short",
        year: "numeric",
      }
    );
  };

  const formatExperience = () => {
    if (!job) return "Not specified";

    const min =
      job.experience_min_years !== null &&
      job.experience_min_years !== undefined &&
      job.experience_min_years !== ""
        ? Number(job.experience_min_years)
        : null;

    const max =
      job.experience_max_years !== null &&
      job.experience_max_years !== undefined &&
      job.experience_max_years !== ""
        ? Number(job.experience_max_years)
        : null;

    const type = String(job.experience_type || "").toLowerCase();

    if (type === "fresher" || (min === 0 && max === 0)) {
      return "Fresher (0 years)";
    }

    if (type === "none" || (min === null && max === null)) {
      return "No experience required";
    }

    if (min !== null && max !== null) {
      return `${min} - ${max} years`;
    }

    if (min !== null) {
      return `${min}+ years`;
    }

    return "Not specified";
  };

  if (loading) {
    return (
      <div className="flex min-h-96 items-center justify-center">
        <LoaderCircle size={34} className="animate-spin text-blue-600" />
      </div>
    );
  }

  if (error || !job) {
    return (
      <div className="space-y-5">
        <Link
          to="/student/jobs"
          className="inline-flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-blue-600"
        >
          <ArrowLeft size={17} />
          Back to Jobs
        </Link>

        <div className="rounded-xl border border-red-200 bg-red-50 p-8 text-center">
          <AlertCircle size={36} className="mx-auto text-red-500" />
          <h2 className="mt-3 font-semibold text-gray-900">
            Unable to display job
          </h2>
          <p className="mt-2 text-sm text-red-600">
            {error || "Job details not found."}
          </p>
        </div>
      </div>
    );
  }

  const skills = job.required_skills
    ? job.required_skills
        .split(/[,;\n]+/)
        .map((skill) => skill.trim())
        .filter(Boolean)
    : [];

  return (
    <div className="mx-auto max-w-6xl space-y-4 pb-8">
      {/* Back Navigation */}
      <Link
        to="/student/jobs"
        className="inline-flex items-center gap-2 text-sm font-medium text-gray-500 transition hover:text-blue-600"
      >
        <ArrowLeft size={17} />
        Back to Jobs
      </Link>

      {/* Compact Job Header */}
      <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
            <Building2 size={27} />
          </div>

          <div className="min-w-0 flex-1">
            <div className="mb-1 flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-green-50 px-2.5 py-1 text-xs font-semibold text-green-700">
                Open for Applications
              </span>
              {job.company_industry && (
                <span className="text-xs text-gray-400">
                  {job.company_industry}
                </span>
              )}
            </div>

            <h1 className="text-xl font-bold text-gray-900 sm:text-2xl">
              {job.title}
            </h1>

            <p className="mt-1 text-sm font-medium text-gray-600">
              {job.company_name}
            </p>

            <div className="mt-2 flex flex-wrap gap-x-4 gap-y-2 text-xs text-gray-500">
              <span className="flex items-center gap-1">
                <MapPin size={14} />
                {job.location || "Location not specified"}
              </span>
              <span className="flex items-center gap-1">
                <BriefcaseBusiness size={14} />
                {job.employment_type}
              </span>
              <span className="flex items-center gap-1">
                <Clock size={14} />
                {job.work_mode}
              </span>
            </div>
          </div>

          <div className="shrink-0 sm:text-right">
            <p className="text-xs text-gray-400">Offered Salary</p>
            <p className="mt-1 text-base font-bold text-gray-900">
              {formatSalary()}
            </p>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3 border-t border-gray-100 pt-4 sm:grid-cols-4">
          <HeaderInfo
            icon={GraduationCap}
            label="Experience"
            value={formatExperience()}
          />
          <HeaderInfo
            icon={Users}
            label="Vacancies"
            value={job.vacancies ?? "Not specified"}
          />
          <HeaderInfo
            icon={CalendarDays}
            label="Deadline"
            value={formatDate(job.application_deadline)}
          />
          <HeaderInfo
            icon={Banknote}
            label="Salary"
            value={formatSalary()}
          />
        </div>
      </div>

      {/* Main Layout */}
      <div className="grid items-start gap-5 lg:grid-cols-3">
        {/* Left Content */}
        <div className="min-w-0 space-y-4 lg:col-span-2">
          {/* Tabs */}
          <div className="flex overflow-x-auto rounded-xl border border-gray-200 bg-white p-1 shadow-sm">
            <TabButton
              active={activeTab === "overview"}
              onClick={() => setActiveTab("overview")}
              icon={Info}
            >
              Overview
            </TabButton>

            <TabButton
              active={activeTab === "requirements"}
              onClick={() => setActiveTab("requirements")}
              icon={ClipboardList}
            >
              Requirements
            </TabButton>

            <TabButton
              active={activeTab === "company"}
              onClick={() => setActiveTab("company")}
              icon={Building2}
            >
              About Company
            </TabButton>
          </div>

          {/* Overview Tab */}
          {activeTab === "overview" && (
            <Section title="Job Description">
              <p className="whitespace-pre-line text-sm leading-7 text-gray-600">
                {job.description || "No description provided."}
              </p>
            </Section>
          )}

          {/* Requirements Tab */}
          {activeTab === "requirements" && (
            <div className="space-y-4">
              <Section title="Required Qualifications">
                <p className="whitespace-pre-line text-sm leading-7 text-gray-600">
                  {job.qualification ||
                    "No specific qualification provided."}
                </p>
              </Section>

              <Section title="Required Skills">
                {skills.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {skills.map((skill, index) => (
                      <span
                        key={`${skill}-${index}`}
                        className="rounded-lg border border-blue-100 bg-blue-50 px-3 py-1.5 text-sm font-medium text-blue-700"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-gray-500">
                    No specific skills listed.
                  </p>
                )}
              </Section>

              <Section title="Experience Requirement">
                <div className="flex items-center gap-3 rounded-lg bg-gray-50 p-4">
                  <div className="rounded-lg bg-blue-100 p-2.5 text-blue-600">
                    <GraduationCap size={21} />
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">
                      Required Experience
                    </p>
                    <p className="mt-1 text-sm font-semibold text-gray-900">
                      {formatExperience()}
                    </p>
                  </div>
                </div>
              </Section>
            </div>
          )}

          {/* Company Tab */}
          {activeTab === "company" && (
            <Section title={`About ${job.company_name}`}>
              <div className="mb-4 flex items-center gap-3">
                <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
                  <Building2 size={25} />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">
                    {job.company_name}
                  </h3>
                  <p className="text-sm text-gray-500">
                    {job.company_industry || "Company"}
                  </p>
                </div>
              </div>

              <p className="whitespace-pre-line text-sm leading-7 text-gray-600">
                {job.company_description ||
                  "Company information has not been provided."}
              </p>

              {job.company_website && (
                <a
                  href={job.company_website}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-4 inline-flex items-center gap-2 rounded-lg border border-blue-200 px-4 py-2 text-sm font-medium text-blue-600 transition hover:bg-blue-50"
                >
                  <Globe size={16} />
                  Visit Company Website
                </a>
              )}
            </Section>
          )}

          <p className="text-right text-xs text-gray-400">
            Published {formatDate(job.published_at)}
          </p>
        </div>

        {/* Right Sidebar */}
        <div className="space-y-4 lg:sticky lg:top-5">
          {/* CV Compatibility */}
          <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm sm:p-5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <div className="rounded-lg bg-purple-50 p-2 text-purple-600">
                  <Sparkles size={18} />
                </div>
                <h3 className="font-semibold text-gray-900">
                  CV Compatibility
                </h3>
              </div>

              {cvMatch && (
                <span className="rounded-full bg-purple-50 px-2 py-1 text-xs font-semibold text-purple-700">
                  Checked
                </span>
              )}
            </div>

            {!cvMatch && (
              <>
                <p className="mt-3 text-sm leading-6 text-gray-500">
                  Check how your CV matches this job's skills, education and
                  experience requirements.
                </p>

                <button
                  type="button"
                  onClick={handleCheckCVMatch}
                  disabled={matching}
                  className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg bg-purple-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-purple-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {matching ? (
                    <>
                      <LoaderCircle size={17} className="animate-spin" />
                      Checking CV...
                    </>
                  ) : (
                    <>
                      <FileText size={17} />
                      Check My CV
                    </>
                  )}
                </button>
              </>
            )}

            {matchError && (
              <div className="mt-3 rounded-lg border border-red-200 bg-red-50 p-3">
                <p className="flex gap-2 text-sm text-red-700">
                  <AlertCircle size={17} className="shrink-0" />
                  {matchError}
                </p>

                {matchError.toLowerCase().includes("upload") && (
                  <Link
                    to="/student/profile"
                    className="mt-2 inline-block text-sm font-semibold text-blue-600 hover:underline"
                  >
                    Upload your CV →
                  </Link>
                )}

                <button
                  type="button"
                  onClick={handleCheckCVMatch}
                  disabled={matching}
                  className="mt-2 flex items-center gap-2 text-xs font-medium text-gray-600 hover:text-blue-600"
                >
                  <RefreshCw size={14} />
                  Try again
                </button>
              </div>
            )}

            {cvMatch && (
              <div className="mt-4 space-y-3">
                {/* Overall Score */}
                <div className="rounded-xl bg-purple-50 p-4 text-center">
                  <p className="text-xs font-medium text-purple-700">
                    Overall Compatibility
                  </p>

                  {cvMatch.match_percentage !== null &&
                  cvMatch.match_percentage !== undefined ? (
                    <>
                      <p className="mt-1 text-3xl font-bold text-purple-800">
                        {cvMatch.match_percentage}%
                      </p>
                      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-purple-200">
                        <div
                          className="h-full rounded-full bg-purple-600 transition-all"
                          style={{
                            width: `${Math.min(
                              100,
                              Math.max(0, Number(cvMatch.match_percentage))
                            )}%`,
                          }}
                        />
                      </div>
                    </>
                  ) : (
                    <p className="mt-2 text-lg font-semibold text-purple-800">
                      Could not calculate
                    </p>
                  )}

                  <p className="mt-2 text-xs text-purple-700">
                    {cvMatch.verified_weight_percentage ?? 0}% of requirements
                    evaluated
                  </p>
                </div>

                {/* Expandable Categories */}
                <MatchCategory
                  title="Skills"
                  weight={50}
                  result={cvMatch.skills}
                  matchedItems={cvMatch.skills?.matched_skills || []}
                  missingItems={cvMatch.skills?.missing_skills || []}
                  itemLabel="Skills"
                />

                <MatchCategory
                  title="Qualification"
                  weight={25}
                  result={cvMatch.qualification}
                  matchedItems={cvMatch.qualification?.matched_fields || []}
                  missingItems={cvMatch.qualification?.missing_fields || []}
                  itemLabel="Education fields"
                />

                <MatchCategory
                  title="Experience"
                  weight={25}
                  result={cvMatch.experience}
                />

                <div className="rounded-lg bg-blue-50 p-3">
                  <p className="flex items-center gap-2 text-xs font-semibold text-blue-800">
                    <HelpCircle size={15} />
                    Important information
                  </p>
                  <p className="mt-1 text-xs leading-5 text-blue-700">
                    This is an automated estimate based on your CV text, not a
                    hiring decision. Employers make the final decision.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleCheckCVMatch}
                  disabled={matching}
                  className="flex w-full items-center justify-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-xs font-medium text-gray-600 transition hover:bg-gray-50 disabled:opacity-60"
                >
                  {matching ? (
                    <LoaderCircle size={14} className="animate-spin" />
                  ) : (
                    <RefreshCw size={14} />
                  )}
                  Recheck CV
                </button>
              </div>
            )}
          </div>

          {/* Application Card */}
          <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm sm:p-5">
            <h3 className="font-semibold text-gray-900">
              Apply for this Position
            </h3>

            <p className="mt-1 text-xs leading-5 text-gray-500">
              Submit your application to express your interest.
            </p>

            {alreadyApplied ? (
              <div className="mt-4 rounded-lg border border-green-200 bg-green-50 p-3">
                <CheckCircle2 size={23} className="text-green-600" />
                <p className="mt-2 text-sm font-semibold text-green-800">
                  Application Submitted
                </p>
                <p className="mt-1 text-xs text-green-700">
                  {applicationSuccess ||
                    applicationError ||
                    "You have already applied for this job."}
                </p>
              </div>
            ) : !cvMatch ? (
              <div className="mt-4 rounded-lg bg-gray-50 p-3">
                <p className="flex items-center gap-2 text-sm font-semibold text-gray-700">
                  <FileText size={17} />
                  CV check required
                </p>
                <p className="mt-1 text-xs leading-5 text-gray-500">
                  Check your CV compatibility to unlock the application form.
                </p>
              </div>
            ) : (
              <form onSubmit={handleApply} className="mt-4 space-y-3">
                <div className="flex items-center gap-2 rounded-lg bg-green-50 p-3 text-xs font-medium text-green-800">
                  <CheckCircle2 size={16} />
                  You can apply for this position.
                </div>

                <div>
                  <label
                    htmlFor="coverLetter"
                    className="mb-1.5 block text-sm font-medium text-gray-700"
                  >
                    Cover Letter
                    <span className="ml-1 text-xs font-normal text-gray-400">
                      (Optional)
                    </span>
                  </label>

                  <textarea
                    id="coverLetter"
                    value={coverLetter}
                    onChange={(e) => setCoverLetter(e.target.value)}
                    rows={3}
                    maxLength={10000}
                    placeholder="Why are you interested in this position?"
                    className="w-full resize-y rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />

                  <p className="mt-1 text-right text-xs text-gray-400">
                    {coverLetter.length}/10,000
                  </p>
                </div>

                {applicationError && (
                  <div className="flex gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700">
                    <AlertCircle size={16} className="shrink-0" />
                    <p>{applicationError}</p>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={applying || !canApply}
                  className="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {applying ? (
                    <>
                      <LoaderCircle size={17} className="animate-spin" />
                      Submitting...
                    </>
                  ) : (
                    <>
                      <Send size={16} />
                      Apply Now
                    </>
                  )}
                </button>

                <p className="text-center text-xs text-gray-400">
                  You can apply only once for this job.
                </p>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function HeaderInfo({ icon: Icon, label, value }) {
  return (
    <div className="flex min-w-0 items-center gap-2">
      <div className="rounded-lg bg-gray-50 p-2 text-gray-500">
        <Icon size={16} />
      </div>
      <div className="min-w-0">
        <p className="text-xs text-gray-400">{label}</p>
        <p className="truncate text-xs font-semibold text-gray-800">
          {value}
        </p>
      </div>
    </div>
  );
}

function TabButton({ active, onClick, icon: Icon, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex shrink-0 items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium transition ${
        active
          ? "bg-blue-600 text-white shadow-sm"
          : "text-gray-500 hover:bg-gray-50 hover:text-gray-900"
      }`}
    >
      <Icon size={16} />
      {children}
    </button>
  );
}

function MatchCategory({
  title,
  weight,
  result,
  matchedItems = [],
  missingItems = [],
  itemLabel = "Items",
}) {
  if (!result) return null;

  const status = result.status;
  const score = result.score;

  const isMatched = status === "matched";
  const isPartial = status === "partial";
  const isNotRequired = status === "not_required";
  const isNotVerifiable = status === "not_verifiable";
  const isNotMatched = status === "not_matched";

  const statusText = isNotRequired
    ? "Not required"
    : isNotVerifiable
      ? "Could not verify"
      : isMatched
        ? "Matched"
        : isPartial
          ? "Partial"
          : isNotMatched
            ? "Not matched"
            : "Not evaluated";

  const statusClass =
    isMatched || isNotRequired
      ? "bg-green-50 text-green-700"
      : isPartial
        ? "bg-yellow-50 text-yellow-700"
        : isNotVerifiable
          ? "bg-gray-100 text-gray-600"
          : "bg-red-50 text-red-700";

  const Icon =
    isMatched || isNotRequired
      ? CheckCircle2
      : isNotVerifiable
        ? HelpCircle
        : isPartial
          ? AlertCircle
          : XCircle;

  return (
    <details className="group rounded-lg border border-gray-200">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-2 p-3">
        <div className="flex min-w-0 items-center gap-2">
          <span className="text-sm font-semibold text-gray-800">{title}</span>
          <span className="text-xs text-gray-400">{weight}%</span>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <span
            className={`inline-flex items-center gap-1 rounded-full px-2 py-1 text-xs font-medium ${statusClass}`}
          >
            <Icon size={12} />
            {statusText}
          </span>
          <span className="text-xs font-semibold text-gray-700">
            {score === null || score === undefined ? "—" : `${score}%`}
          </span>
          <span className="text-gray-400 transition group-open:rotate-180">
            ▾
          </span>
        </div>
      </summary>

      <div className="border-t border-gray-100 px-3 pb-3 pt-3">
        {score !== null && score !== undefined && (
          <div className="mb-3 h-1.5 overflow-hidden rounded-full bg-gray-100">
            <div
              className={`h-full rounded-full ${
                isMatched || isNotRequired
                  ? "bg-green-500"
                  : isPartial
                    ? "bg-yellow-500"
                    : "bg-red-500"
              }`}
              style={{
                width: `${Math.min(100, Math.max(0, Number(score)))}%`,
              }}
            />
          </div>
        )}

        {result.message && (
          <p className="text-xs leading-5 text-gray-500">{result.message}</p>
        )}

        {result.requirement && (
          <p className="mt-2 text-xs text-gray-600">
            <strong>Required:</strong> {result.requirement}
          </p>
        )}

        {result.detected_degree && (
          <p className="mt-2 text-xs text-gray-600">
            <strong>Detected education:</strong> {result.detected_degree}
          </p>
        )}

        {result.candidate_years !== null &&
          result.candidate_years !== undefined && (
            <p className="mt-2 text-xs text-gray-600">
              <strong>Experience found:</strong> {result.candidate_years} years
            </p>
          )}

        {matchedItems.length > 0 && (
          <div className="mt-3">
            <p className="mb-1.5 text-xs font-semibold text-green-700">
              Matched {itemLabel}
            </p>
            <div className="flex flex-wrap gap-1.5">
              {matchedItems.map((item, index) => (
                <span
                  key={`${item}-${index}`}
                  className="rounded-md bg-green-50 px-2 py-1 text-xs text-green-700"
                >
                  {item}
                </span>
              ))}
            </div>
          </div>
        )}

        {missingItems.length > 0 && (
          <div className="mt-3">
            <p className="mb-1.5 text-xs font-semibold text-red-700">
              Not found in CV
            </p>
            <div className="flex flex-wrap gap-1.5">
              {missingItems.map((item, index) => (
                <span
                  key={`${item}-${index}`}
                  className="rounded-md bg-red-50 px-2 py-1 text-xs text-red-700"
                >
                  {item}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    </details>
  );
}

function Section({ title, children }) {
  return (
    <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
      <h2 className="mb-4 text-base font-bold text-gray-900">{title}</h2>
      {children}
    </section>
  );
}

export default JobDetails;
