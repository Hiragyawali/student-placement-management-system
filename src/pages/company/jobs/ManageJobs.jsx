
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Plus,
  Search,
  BriefcaseBusiness,
  MapPin,
  CalendarDays,
  Users,
  Loader2,
  RefreshCw,
} from "lucide-react";
import { getJobs } from "../../../services/jobService";

function ManageJobs() {
  const [jobs, setJobs] = useState([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchJobs = async () => {
    try {
      setLoading(true);
      setError("");

      const result = await getJobs({
        search,
        status,
        page: 1,
        limit: 100,
      });

      if (!result.success) {
        throw new Error(result.message || "Unable to load jobs.");
      }

      setJobs(result.data?.jobs || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to load jobs."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, [search, status]);

  const formatDate = (date) => {
    if (!date) return "—";

    return new Date(`${date}T00:00:00`).toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const getStatusStyle = (jobStatus) => {
    switch (jobStatus) {
      case "Published":
        return "bg-green-100 text-green-700";
      case "Closed":
        return "bg-gray-100 text-gray-700";
      default:
        return "bg-yellow-100 text-yellow-700";
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Manage Jobs
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            View and manage your company's job postings.
          </p>
        </div>

        <Link
          to="/company/jobs/add"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700"
        >
          <Plus size={18} />
          Post New Job
        </Link>
      </div>

      {/* Search and filter */}
      <div className="flex flex-col gap-3 rounded-2xl border border-gray-200 bg-white p-4 sm:flex-row">
        <div className="relative flex-1">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by job title or location..."
            className="w-full rounded-xl border border-gray-200 py-3 pl-10 pr-4 text-sm outline-none focus:border-blue-500"
          />
        </div>

        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-blue-500"
        >
          <option value="">All Statuses</option>
          <option value="Published">Published</option>
          <option value="Closed">Closed</option>
          <option value="Draft">Draft</option>
        </select>

        <button
          type="button"
          onClick={fetchJobs}
          className="flex items-center justify-center gap-2 rounded-xl border border-gray-200 px-4 py-3 text-sm font-medium text-gray-700 hover:bg-gray-50"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {/* Error */}
      {error && (
        <div className="rounded-xl bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Jobs */}
      {loading ? (
        <div className="flex justify-center rounded-2xl border border-gray-200 bg-white p-16">
          <Loader2 size={28} className="animate-spin text-blue-600" />
        </div>
      ) : jobs.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-gray-300 bg-white px-6 py-16 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
            <BriefcaseBusiness size={26} />
          </div>

          <h2 className="text-lg font-semibold text-gray-900">
            No jobs found
          </h2>

          <p className="mt-2 text-sm text-gray-500">
            You haven't posted any jobs yet.
          </p>

          <Link
            to="/company/jobs/add"
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700"
          >
            <Plus size={18} />
            Post Your First Job
          </Link>
        </div>
      ) : (
        <div className="grid gap-4">
          {jobs.map((job) => (
            <div
              key={job.id}
              className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm"
            >
              <div className="flex flex-col justify-between gap-4 sm:flex-row">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-3">
                    <h2 className="text-lg font-semibold text-gray-900">
                      {job.title}
                    </h2>

                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${getStatusStyle(
                        job.status
                      )}`}
                    >
                      {job.status}
                    </span>
                  </div>

                  <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm text-gray-500">
                    <span className="flex items-center gap-1.5">
                      <BriefcaseBusiness size={15} />
                      {job.employment_type}
                    </span>

                    <span className="flex items-center gap-1.5">
                      <MapPin size={15} />
                      {job.location || job.work_mode}
                    </span>

                    <span className="flex items-center gap-1.5">
                      <Users size={15} />
                      {job.vacancies} vacancies
                    </span>

                    <span className="flex items-center gap-1.5">
                      <CalendarDays size={15} />
                      Deadline: {formatDate(job.application_deadline)}
                    </span>
                  </div>

                  {(job.salary_min || job.salary_max) && (
                    <p className="mt-3 text-sm font-medium text-gray-700">
                      {job.salary_currency} {job.salary_min || "—"} –{" "}
                      {job.salary_max || "—"}
                    </p>
                  )}
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <Link
                    to={`/company/jobs/${job.id}`}
                    className="rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
                  >
                    View Details
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default ManageJobs;
