
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  BriefcaseBusiness,
  Save,
  LoaderCircle,
} from "lucide-react";

import { getJobDetails, updateJob } from "../../../services/jobService";

function EditJob() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    employment_type: "Full-time",
    work_mode: "On-site",
    location: "",
    salary_min: "",
    salary_max: "",
    salary_currency: "NPR",
    qualification: "",
    required_skills: "",
    vacancies: 1,
    application_deadline: "",
    status: "Published",
  });

  useEffect(() => {
    const loadJob = async () => {
      try {
        setLoading(true);

        const response = await getJobDetails(id);

const job = response.data?.job || response.job;

if (!response.success || !job) {
  throw new Error(response.message || "Unable to load job details.");
}

        setFormData({
          title: job.title || "",
          description: job.description || "",
          employment_type: job.employment_type || "Full-time",
          work_mode: job.work_mode || "On-site",
          location: job.location || "",
          salary_min: job.salary_min ?? "",
          salary_max: job.salary_max ?? "",
          salary_currency: job.salary_currency || "NPR",
          qualification: job.qualification || "",
          required_skills: job.required_skills || "",
          vacancies: job.vacancies || 1,
          application_deadline: job.application_deadline
            ? String(job.application_deadline).slice(0, 10)
            : "",
          status: job.status || "Published",
        });
      } catch (err) {
        setError(err.response?.data?.message || err.message || "Unable to load job.");
      } finally {
        setLoading(false);
      }
    };

    loadJob();
  }, [id]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    try {
      setSaving(true);

      const result = await updateJob({
        ...formData,
        id: Number(id),
        vacancies: Number(formData.vacancies),
        salary_min: formData.salary_min === "" ? null : Number(formData.salary_min),
        salary_max: formData.salary_max === "" ? null : Number(formData.salary_max),
      });

      if (!result.success) {
        throw new Error(result.message || "Unable to update job.");
      }

      setMessage("Job updated successfully!");

      setTimeout(() => {
        navigate(`/company/jobs/${id}`);
      }, 800);
    } catch (err) {
      setError(
        err.response?.data?.message || err.message || "Unable to update job."
      );
    } finally {
      setSaving(false);
    }
  };

  const inputClass =
    "w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

  const labelClass = "mb-2 block text-sm font-medium text-gray-700";

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <LoaderCircle className="animate-spin text-blue-600" size={32} />
      </div>
    );
  }

  if (error && !formData.title) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-6">
        <p className="text-red-700">{error}</p>
        <Link
          to="/company/jobs"
          className="mt-4 inline-block font-medium text-blue-600"
        >
          Back to Jobs
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <Link
          to={`/company/jobs/${id}`}
          className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-blue-600"
        >
          <ArrowLeft size={17} />
          Back to Job Details
        </Link>

        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-blue-100 p-3 text-blue-600">
            <BriefcaseBusiness size={24} />
          </div>

          <div>
            <h1 className="text-2xl font-bold text-gray-900">Edit Job</h1>
            <p className="text-sm text-gray-500">
              Update your job posting information.
            </p>
          </div>
        </div>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {message && (
        <div className="rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-700">
          {message}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="space-y-6 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm"
      >
        <div>
          <label className={labelClass}>Job Title *</label>
          <input
            name="title"
            value={formData.title}
            onChange={handleChange}
            className={inputClass}
            maxLength={180}
            required
          />
        </div>

        <div>
          <label className={labelClass}>Job Description *</label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleChange}
            className={inputClass}
            rows={6}
            required
          />
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          <div>
            <label className={labelClass}>Employment Type</label>
            <select
              name="employment_type"
              value={formData.employment_type}
              onChange={handleChange}
              className={inputClass}
            >
              <option>Full-time</option>
              <option>Part-time</option>
              <option>Internship</option>
              <option>Contract</option>
            </select>
          </div>

          <div>
            <label className={labelClass}>Work Mode</label>
            <select
              name="work_mode"
              value={formData.work_mode}
              onChange={handleChange}
              className={inputClass}
            >
              <option>On-site</option>
              <option>Remote</option>
              <option>Hybrid</option>
            </select>
          </div>

          <div>
            <label className={labelClass}>Location</label>
            <input
              name="location"
              value={formData.location}
              onChange={handleChange}
              className={inputClass}
              placeholder="e.g. Kathmandu, Nepal"
            />
          </div>

          <div>
            <label className={labelClass}>Salary Currency</label>
            <select
              name="salary_currency"
              value={formData.salary_currency}
              onChange={handleChange}
              className={inputClass}
            >
              <option value="NPR">NPR</option>
              <option value="INR">INR</option>
              <option value="USD">USD</option>
              <option value="EUR">EUR</option>
            </select>
          </div>

          <div>
            <label className={labelClass}>Minimum Salary</label>
            <input
              type="number"
              name="salary_min"
              value={formData.salary_min}
              onChange={handleChange}
              className={inputClass}
              min="0"
            />
          </div>

          <div>
            <label className={labelClass}>Maximum Salary</label>
            <input
              type="number"
              name="salary_max"
              value={formData.salary_max}
              onChange={handleChange}
              className={inputClass}
              min="0"
            />
          </div>

          <div>
            <label className={labelClass}>Number of Vacancies *</label>
            <input
              type="number"
              name="vacancies"
              value={formData.vacancies}
              onChange={handleChange}
              className={inputClass}
              min="1"
              required
            />
          </div>

          <div>
            <label className={labelClass}>Application Deadline *</label>
            <input
              type="date"
              name="application_deadline"
              value={formData.application_deadline}
              onChange={handleChange}
              className={inputClass}
              required
            />
          </div>
        </div>

        <div>
          <label className={labelClass}>Required Qualification</label>
          <textarea
            name="qualification"
            value={formData.qualification}
            onChange={handleChange}
            className={inputClass}
            rows={3}
          />
        </div>

        <div>
          <label className={labelClass}>Required Skills</label>
          <textarea
            name="required_skills"
            value={formData.required_skills}
            onChange={handleChange}
            className={inputClass}
            rows={3}
            placeholder="React, PHP, JavaScript..."
          />
        </div>

        <div>
          <label className={labelClass}>Job Status</label>
          <select
            name="status"
            value={formData.status}
            onChange={handleChange}
            className={inputClass}
          >
            <option value="Published">Published</option>
            <option value="Draft">Draft</option>
            <option value="Closed">Closed</option>
          </select>
        </div>

        <div className="flex flex-wrap justify-end gap-3 border-t border-gray-100 pt-5">
          <Link
            to={`/company/jobs/${id}`}
            className="rounded-lg border border-gray-300 px-5 py-3 text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            Cancel
          </Link>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {saving ? (
              <LoaderCircle size={18} className="animate-spin" />
            ) : (
              <Save size={18} />
            )}
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </form>
    </div>
  );
}

export default EditJob;
