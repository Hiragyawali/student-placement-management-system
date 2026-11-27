
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  BriefcaseBusiness,
  MapPin,
  CalendarDays,
  Users,
  Banknote,
  GraduationCap,
  Building2,
  Globe,
  Mail,
  Loader2,
  Pencil,
} from "lucide-react";

import { getJobDetails } from "../../../services/jobService";

function JobDetails() {
  const { id } = useParams();

  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchDetails = async () => {
      try {
        setLoading(true);
        setError("");

        const result = await getJobDetails(id);

        if (!result.success) {
          throw new Error(result.message || "Unable to load job details.");
        }

        setJob(result.data?.job || null);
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

    fetchDetails();
  }, [id]);

  const formatDate = (date) => {
    if (!date) return "—";

    return new Date(`${date.slice(0, 10)}T00:00:00`).toLocaleDateString(
      "en-GB",
      {
        day: "2-digit",
        month: "long",
        year: "numeric",
      }
    );
  };

  const formatSalary = () => {
    if (job.salary_min == null && job.salary_max == null) {
      return "Not specified";
    }

    const minimum =
      job.salary_min == null ? null : Number(job.salary_min);

    const maximum =
      job.salary_max == null ? null : Number(job.salary_max);

    if (minimum !== null && maximum !== null) {
      return `${job.salary_currency} ${minimum.toLocaleString()} - ${maximum.toLocaleString()}`;
    }

    if (minimum !== null) {
      return `From ${job.salary_currency} ${minimum.toLocaleString()}`;
    }

    return `Up to ${job.salary_currency} ${maximum.toLocaleString()}`;
  };

  const statusStyle =
    job?.status === "Published"
      ? "bg-green-100 text-green-700"
      : job?.status === "Closed"
        ? "bg-gray-100 text-gray-700"
        : "bg-yellow-100 text-yellow-700";

  if (loading) {
    return (
      <div className="flex justify-center py-24">
        <Loader2 size={32} className="animate-spin text-blue-600" />
      </div>
    );
  }

  if (error || !job) {
    return (
      <div className="rounded-2xl border border-red-100 bg-white p-8 text-center">
        <h2 className="text-lg font-semibold text-gray-900">
          Unable to load job
        </h2>
        <p className="mt-2 text-sm text-red-600">
          {error || "Job not found."}
        </p>
        <Link
          to="/company/jobs"
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-medium text-white"
        >
          <ArrowLeft size={17} />
          Back to Jobs
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <Link
            to="/company/jobs"
            className="mb-3 inline-flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-blue-600"
          >
            <ArrowLeft size={17} />
            Back to Manage Jobs
          </Link>

          <h1 className="text-2xl font-bold text-gray-900">
            Job Details
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            View your complete job posting information.
          </p>
        </div>

        <Link
          to={`/company/jobs/${job.id}/edit`}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700"
        >
          <Pencil size={17} />
          Edit Job
        </Link>
      </div>

      {/* Job summary */}
      <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-wrap items-center gap-3">
          <span
            className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyle}`}
          >
            {job.status}
          </span>

          <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
            {job.employment_type}
          </span>

          <span className="rounded-full bg-purple-50 px-3 py-1 text-xs font-semibold text-purple-700">
            {job.work_mode}
          </span>
        </div>

        <h2 className="mt-5 text-2xl font-bold text-gray-900">
          {job.title}
        </h2>

        <div className="mt-4 flex flex-wrap gap-x-6 gap-y-3 text-sm text-gray-500">
          <span className="flex items-center gap-2">
            <Building2 size={17} />
            {job.company_name}
          </span>

          <span className="flex items-center gap-2">
            <MapPin size={17} />
            {job.location || "Location not specified"}
          </span>

          <span className="flex items-center gap-2">
            <CalendarDays size={17} />
            Deadline: {formatDate(job.application_deadline)}
          </span>
        </div>

        <div className="mt-6 grid gap-4 border-t border-gray-100 pt-6 sm:grid-cols-3">
          <div>
            <p className="text-xs text-gray-500">Salary</p>
            <p className="mt-1 font-semibold text-gray-900">
              {formatSalary()}
            </p>
          </div>

          <div>
            <p className="text-xs text-gray-500">Vacancies</p>
            <p className="mt-1 font-semibold text-gray-900">
              {job.vacancies}
            </p>
          </div>

          <div>
            <p className="text-xs text-gray-500">Published</p>
            <p className="mt-1 font-semibold text-gray-900">
              {formatDate(job.published_at)}
            </p>
          </div>
        </div>
      </div>

      {/* Description */}
      <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
        <h3 className="text-lg font-bold text-gray-900">
          Job Description
        </h3>
        <p className="mt-4 whitespace-pre-wrap text-sm leading-7 text-gray-600">
          {job.description}
        </p>
      </div>

      {/* Requirements */}
      <div className="grid gap-6 md:grid-cols-2">
        <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-2">
            <GraduationCap className="text-blue-600" size={21} />
            <h3 className="font-bold text-gray-900">Qualifications</h3>
          </div>

          <p className="mt-4 whitespace-pre-wrap text-sm leading-7 text-gray-600">
            {job.qualification || "No qualification specified."}
          </p>
        </div>

        <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-2">
            <BriefcaseBusiness className="text-blue-600" size={21} />
            <h3 className="font-bold text-gray-900">Required Skills</h3>
          </div>

          <p className="mt-4 whitespace-pre-wrap text-sm leading-7 text-gray-600">
            {job.required_skills || "No specific skills specified."}
          </p>
        </div>
      </div>

      {/* Company information */}
      <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
        <h3 className="text-lg font-bold text-gray-900">
          Company Information
        </h3>

        <div className="mt-5 space-y-4 text-sm text-gray-600">
          <p className="flex items-center gap-3">
            <Building2 size={18} className="text-gray-400" />
            {job.company_name}
          </p>

          {job.company_industry && (
            <p className="flex items-center gap-3">
              <BriefcaseBusiness size={18} className="text-gray-400" />
              {job.company_industry}
            </p>
          )}

          {job.company_email && (
            <p className="flex items-center gap-3">
              <Mail size={18} className="text-gray-400" />
              {job.company_email}
            </p>
          )}

          {job.company_website && (
            <p className="flex items-center gap-3">
              <Globe size={18} className="text-gray-400" />
              <a
                href={job.company_website}
                target="_blank"
                rel="noreferrer"
                className="text-blue-600 hover:underline"
              >
                {job.company_website}
              </a>
            </p>
          )}
        </div>
      </div>

      <div className="flex justify-end">
        <Link
          to="/company/jobs"
          className="inline-flex items-center gap-2 rounded-xl border border-gray-200 px-5 py-3 text-sm font-medium text-gray-700 hover:bg-gray-50"
        >
          <ArrowLeft size={17} />
          Back to Jobs
        </Link>
      </div>
    </div>
  );
}

export default JobDetails;
