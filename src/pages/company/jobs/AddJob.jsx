
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  BriefcaseBusiness,
  Loader2,
  Send,
  GraduationCap,
} from "lucide-react";
import { createJob } from "../../../services/jobService";

const initialForm = {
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
  experience_min_years: "",
  experience_max_years: "",
  vacancies: 1,
  application_deadline: "",
};

function AddJob() {
  const navigate = useNavigate();

  const [form, setForm] = useState(initialForm);
  const [experienceType, setExperienceType] = useState("none");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleExperienceTypeChange = (value) => {
    setExperienceType(value);

    setForm((prev) => ({
      ...prev,
      experience_min_years:
        value === "none" ? "" : value === "fresher" ? "0" : "",
      experience_max_years:
        value === "none" || value === "minimum"
          ? ""
          : value === "fresher"
            ? "0"
            : "",
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (
      form.salary_min !== "" &&
      form.salary_max !== "" &&
      Number(form.salary_max) < Number(form.salary_min)
    ) {
      setError("Maximum salary cannot be less than minimum salary.");
      return;
    }

    if (
      (experienceType === "range" ||
        experienceType === "minimum") &&
      form.experience_min_years === ""
    ) {
      setError("Please enter minimum experience.");
      return;
    }

    if (
      experienceType === "range" &&
      form.experience_max_years === ""
    ) {
      setError("Please enter maximum experience.");
      return;
    }

    if (
      experienceType === "range" &&
      Number(form.experience_max_years) <
        Number(form.experience_min_years)
    ) {
      setError("Maximum experience cannot be less than minimum experience.");
      return;
    }

    setLoading(true);

    try {
      const payload = {
        ...form,

        // Experience requirement
        experience_type: experienceType,

        salary_min:
          form.salary_min === ""
            ? null
            : Number(form.salary_min),

        salary_max:
          form.salary_max === ""
            ? null
            : Number(form.salary_max),

        experience_min_years:
          form.experience_min_years === ""
            ? null
            : Number(form.experience_min_years),

        experience_max_years:
          form.experience_max_years === ""
            ? null
            : Number(form.experience_max_years),

        vacancies: Number(form.vacancies),
      };

      const result = await createJob(payload);

      if (!result.success) {
        throw new Error(result.message || "Unable to publish job.");
      }

      setSuccess("Job published successfully!");

      setTimeout(() => {
        navigate("/company");
      }, 1200);

    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

  const labelClass =
    "mb-2 block text-sm font-medium text-gray-700";

  const experienceOptions = [
    {
      value: "none",
      label: "No requirement",
      detail: "Any experience level",
    },
    {
      value: "fresher",
      label: "Fresher",
      detail: "0 years of experience",
    },
    {
      value: "range",
      label: "Experience range",
      detail: "Example: 1–3 years",
    },
    {
      value: "minimum",
      label: "Minimum experience",
      detail: "Example: 2+ years",
    },
  ];

  return (
    <div className="mx-auto max-w-5xl space-y-6">

      {/* Page Header */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => navigate("/company")}
          className="rounded-xl border border-gray-200 p-2 text-gray-600 hover:bg-gray-100"
        >
          <ArrowLeft size={20} />
        </button>

        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Post a New Job
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Create a job opportunity for students.
          </p>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-6 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-8"
      >

        {/* Form Header */}
        <div className="flex items-center gap-3 border-b border-gray-100 pb-5">
          <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
            <BriefcaseBusiness size={24} />
          </div>

          <div>
            <h2 className="font-semibold text-gray-900">
              Job Information
            </h2>
            <p className="text-sm text-gray-500">
              Enter the details of your vacancy.
            </p>
          </div>
        </div>

        {/* Messages */}
        {error && (
          <div className="rounded-xl bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {success && (
          <div className="rounded-xl bg-green-50 p-4 text-sm text-green-700">
            {success}
          </div>
        )}

        {/* Job Title */}
        <div>
          <label className={labelClass}>Job Title *</label>
          <input
            name="title"
            value={form.title}
            onChange={handleChange}
            className={inputClass}
            placeholder="e.g. React Developer"
            maxLength={180}
            required
          />
        </div>

        {/* Job Description */}
        <div>
          <label className={labelClass}>Job Description *</label>
          <textarea
            name="description"
            value={form.description}
            onChange={handleChange}
            className={inputClass}
            rows={6}
            placeholder="Describe the role, responsibilities and expectations..."
            required
          />
        </div>

        {/* Employment Details */}
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label className={labelClass}>Employment Type *</label>
            <select
              name="employment_type"
              value={form.employment_type}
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
            <label className={labelClass}>Work Mode *</label>
            <select
              name="work_mode"
              value={form.work_mode}
              onChange={handleChange}
              className={inputClass}
            >
              <option>On-site</option>
              <option>Remote</option>
              <option>Hybrid</option>
            </select>
          </div>
        </div>

        {/* Location */}
        <div>
          <label className={labelClass}>Job Location</label>
          <input
            name="location"
            value={form.location}
            onChange={handleChange}
            className={inputClass}
            placeholder="e.g. Kathmandu, Nepal"
          />
        </div>

        {/* Salary Details */}
        <div>
          <h3 className="mb-4 font-semibold text-gray-900">
            Salary Details
          </h3>

          <div className="grid gap-5 sm:grid-cols-3">
            <div>
              <label className={labelClass}>Minimum Salary</label>
              <input
                type="number"
                name="salary_min"
                value={form.salary_min}
                onChange={handleChange}
                className={inputClass}
                min="0"
                step="0.01"
                placeholder="30000"
              />
            </div>

            <div>
              <label className={labelClass}>Maximum Salary</label>
              <input
                type="number"
                name="salary_max"
                value={form.salary_max}
                onChange={handleChange}
                className={inputClass}
                min="0"
                step="0.01"
                placeholder="50000"
              />
            </div>

            <div>
              <label className={labelClass}>Currency</label>
              <select
                name="salary_currency"
                value={form.salary_currency}
                onChange={handleChange}
                className={inputClass}
              >
                <option value="NPR">NPR</option>
                <option value="INR">INR</option>
                <option value="USD">USD</option>
                <option value="EUR">EUR</option>
              </select>
            </div>
          </div>
        </div>

        {/* Qualification */}
        <div>
          <label className={labelClass}>
            Required Qualification
          </label>
          <textarea
            name="qualification"
            value={form.qualification}
            onChange={handleChange}
            className={inputClass}
            rows={3}
            placeholder="e.g. BCA, BIT, or equivalent qualification"
          />
        </div>

        {/* Skills */}
        <div>
          <label className={labelClass}>Required Skills</label>
          <textarea
            name="required_skills"
            value={form.required_skills}
            onChange={handleChange}
            className={inputClass}
            rows={3}
            placeholder="e.g. React, JavaScript, PHP, MySQL"
          />
          <p className="mt-1 text-xs text-gray-500">
            Separate each skill using a comma.
          </p>
        </div>

        {/* Experience Requirements */}
        <div className="rounded-2xl border border-gray-200 p-5">
          <div className="mb-4 flex items-center gap-3">
            <div className="rounded-xl bg-purple-50 p-3 text-purple-600">
              <GraduationCap size={22} />
            </div>

            <div>
              <h3 className="font-semibold text-gray-900">
                Experience Requirements
              </h3>
              <p className="text-sm text-gray-500">
                Choose the experience required for this position.
              </p>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {experienceOptions.map((option) => (
              <label
                key={option.value}
                className={`cursor-pointer rounded-xl border p-4 transition ${
                  experienceType === option.value
                    ? "border-blue-500 bg-blue-50"
                    : "border-gray-200 hover:border-gray-300"
                }`}
              >
                <div className="flex items-start gap-3">
                  <input
                    type="radio"
                    name="experience_type"
                    value={option.value}
                    checked={experienceType === option.value}
                    onChange={() =>
                      handleExperienceTypeChange(option.value)
                    }
                    className="mt-1 accent-blue-600"
                  />

                  <div>
                    <p className="text-sm font-semibold text-gray-800">
                      {option.label}
                    </p>
                    <p className="mt-1 text-xs text-gray-500">
                      {option.detail}
                    </p>
                  </div>
                </div>
              </label>
            ))}
          </div>

          {/* Experience Inputs */}
          {(experienceType === "range" ||
            experienceType === "minimum") && (
            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              <div>
                <label className={labelClass}>
                  Minimum Experience (Years) *
                </label>
                <input
                  type="number"
                  name="experience_min_years"
                  value={form.experience_min_years}
                  onChange={handleChange}
                  className={inputClass}
                  min="0"
                  max="999.9"
                  step="0.1"
                  placeholder="e.g. 1"
                  required
                />
              </div>

              {experienceType === "range" && (
                <div>
                  <label className={labelClass}>
                    Maximum Experience (Years) *
                  </label>
                  <input
                    type="number"
                    name="experience_max_years"
                    value={form.experience_max_years}
                    onChange={handleChange}
                    className={inputClass}
                    min={form.experience_min_years || "0"}
                    max="999.9"
                    step="0.1"
                    placeholder="e.g. 3"
                    required
                  />
                </div>
              )}
            </div>
          )}

          <p className="mt-4 text-xs text-gray-500">
            Experience is an optional job requirement. You can change
            it according to your company's needs.
          </p>
        </div>

        {/* Vacancies and Deadline */}
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label className={labelClass}>
              Number of Vacancies *
            </label>
            <input
              type="number"
              name="vacancies"
              value={form.vacancies}
              onChange={handleChange}
              className={inputClass}
              min="1"
              required
            />
          </div>

          <div>
            <label className={labelClass}>
              Application Deadline *
            </label>
            <input
              type="date"
              name="application_deadline"
              value={form.application_deadline}
              onChange={handleChange}
              min={new Date().toLocaleDateString("en-CA")}
              className={inputClass}
              required
            />
          </div>
        </div>

        {/* Publishing Notice */}
        <div className="rounded-xl bg-blue-50 p-4 text-sm text-blue-800">
          <strong>Automatic Publishing:</strong> Once you submit this
          form, your job will be published automatically. No college
          approval is required.
        </div>

        {/* Actions */}
        <div className="flex flex-col-reverse gap-3 border-t border-gray-100 pt-5 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={() => navigate("/company")}
            className="rounded-xl border border-gray-200 px-6 py-3 text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={loading}
            className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? (
              <>
                <Loader2 size={18} className="animate-spin" />
                Publishing...
              </>
            ) : (
              <>
                <Send size={18} />
                Publish Job
              </>
            )}
          </button>
        </div>

      </form>
    </div>
  );
}

export default AddJob;
