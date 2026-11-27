
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Search,
  BriefcaseBusiness,
  MapPin,
  Clock,
  Building2,
  ArrowRight,
  LoaderCircle,
  CalendarDays,
} from "lucide-react";

import { getStudentJobs } from "../../services/jobService";

function Jobs() {
  const [jobs, setJobs] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [pagination, setPagination] = useState({
    page: 1,
    total: 0,
    total_pages: 1,
  });

  const fetchJobs = async (page = 1, searchTerm = search) => {
    try {
      setLoading(true);
      setError("");

      const result = await getStudentJobs({
        page,
        limit: 10,
        search: searchTerm,
      });

      if (!result.success) {
        throw new Error(result.message || "Unable to retrieve jobs.");
      }

      const data = result.data || result;

      setJobs(data.jobs || []);
      setPagination(
        data.pagination || {
          page: 1,
          total: 0,
          total_pages: 1,
        }
      );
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
    fetchJobs(1, "");
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchJobs(1, search);
  };

  const formatSalary = (job) => {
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

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Find Jobs</h1>
        <p className="mt-1 text-sm text-gray-500">
          Discover opportunities from companies connected to your college.
        </p>
      </div>

      <form
        onSubmit={handleSearch}
        className="flex flex-col gap-3 rounded-xl border border-gray-200 bg-white p-4 sm:flex-row"
      >
        <div className="relative flex-1">
          <Search
            size={19}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search job title, company, skills or location..."
            className="w-full rounded-lg border border-gray-300 py-3 pl-10 pr-4 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="rounded-lg bg-blue-600 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
        >
          Search Jobs
        </button>
      </form>

      <div className="flex items-center justify-between">
        <h2 className="font-semibold text-gray-800">
          Available Opportunities
        </h2>
        <span className="text-sm text-gray-500">
          {pagination.total || 0} jobs found
        </span>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
          <button
            onClick={() => fetchJobs(1)}
            className="ml-2 font-semibold underline"
          >
            Retry
          </button>
        </div>
      )}

      {loading ? (
        <div className="flex min-h-60 items-center justify-center">
          <LoaderCircle
            size={32}
            className="animate-spin text-blue-600"
          />
        </div>
      ) : jobs.length === 0 ? (
        <div className="rounded-xl border border-dashed border-gray-300 bg-white p-12 text-center">
          <BriefcaseBusiness
            size={40}
            className="mx-auto text-gray-400"
          />
          <h3 className="mt-4 font-semibold text-gray-800">
            No jobs found
          </h3>
          <p className="mt-2 text-sm text-gray-500">
            There are currently no matching job opportunities.
          </p>
        </div>
      ) : (
        <div className="grid gap-5 lg:grid-cols-2">
          {jobs.map((job) => (
            <div
              key={job.id}
              className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm transition hover:border-blue-200 hover:shadow-md"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                  <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
                    <Building2 size={23} />
                  </div>

                  <div className="min-w-0">
                    <h3 className="truncate font-bold text-gray-900">
                      {job.title}
                    </h3>
                    <p className="truncate text-sm text-gray-500">
                      {job.company_name}
                    </p>
                  </div>
                </div>

                <span className="shrink-0 rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-700">
                  Open
                </span>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-3 text-sm text-gray-600">
                <div className="flex items-center gap-2">
                  <BriefcaseBusiness size={16} className="text-gray-400" />
                  {job.employment_type}
                </div>

                <div className="flex items-center gap-2">
                  <MapPin size={16} className="text-gray-400" />
                  <span className="truncate">
                    {job.location || job.work_mode}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <Clock size={16} className="text-gray-400" />
                  {job.work_mode}
                </div>

                <div className="flex items-center gap-2">
                  <CalendarDays size={16} className="text-gray-400" />
                  {formatDate(job.application_deadline)}
                </div>
              </div>

              <div className="mt-4 border-t border-gray-100 pt-4">
                <p className="text-sm font-semibold text-gray-800">
                  {formatSalary(job)}
                </p>

                <p className="mt-2 line-clamp-2 text-sm text-gray-500">
                  {job.description}
                </p>
              </div>

              <div className="mt-5 flex items-center justify-between">
                <span className="text-xs text-gray-500">
                  {job.vacancies}{" "}
                  {Number(job.vacancies) === 1 ? "vacancy" : "vacancies"}
                </span>

                <Link
                  to={`/student/jobs/${job.id}`}
                  className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
                >
                  View Details
                  <ArrowRight size={16} />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}

      {!loading && pagination.total_pages > 1 && (
        <div className="flex items-center justify-center gap-4 pt-3">
          <button
            disabled={pagination.page <= 1}
            onClick={() => fetchJobs(pagination.page - 1)}
            className="rounded-lg border border-gray-300 px-4 py-2 text-sm disabled:opacity-40"
          >
            Previous
          </button>

          <span className="text-sm text-gray-600">
            Page {pagination.page} of {pagination.total_pages}
          </span>

          <button
            disabled={pagination.page >= pagination.total_pages}
            onClick={() => fetchJobs(pagination.page + 1)}
            className="rounded-lg border border-gray-300 px-4 py-2 text-sm disabled:opacity-40"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}

export default Jobs;
