
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, UserPlus } from "lucide-react";
import { getCompanies } from "../../../services/companyService";
import { createCompanyRecruiter } from "../../../services/companyRecruiterService";

export default function AddCompanyRecruiter() {
  const navigate = useNavigate();

  const [companies, setCompanies] = useState([]);
  const [loadingCompanies, setLoadingCompanies] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    company_id: "",
    name: "",
    email: "",
    password: "",
  });

  useEffect(() => {
    const loadCompanies = async () => {
      try {
        const result = await getCompanies({ page: 1, limit: 100 });

        if (!result.success) {
          throw new Error(result.message || "Unable to load companies.");
        }

        setCompanies(
          (result.data?.companies || []).filter(
            (company) => company.status === "Active"
          )
        );
      } catch (err) {
        setError(
          err.response?.data?.message ||
            err.message ||
            "Unable to load companies."
        );
      } finally {
        setLoadingCompanies(false);
      }
    };

    loadCompanies();
  }, []);

  const handleChange = (e) => {
    setForm((current) => ({
      ...current,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!form.company_id) {
      setError("Please select a company.");
      return;
    }

    if (form.password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    try {
      setSubmitting(true);

      const result = await createCompanyRecruiter({
        ...form,
        company_id: Number(form.company_id),
      });

      if (!result.success) {
        throw new Error(result.message || "Unable to create recruiter.");
      }

      navigate("/college-admin/company-recruiters", {
        state: { message: "Company Recruiter created successfully." },
      });
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Something went wrong."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex items-center gap-3">
        <Link
          to="/college-admin/company-recruiters"
          className="rounded-lg border border-gray-200 bg-white p-2 text-gray-600 hover:bg-gray-50"
        >
          <ArrowLeft size={19} />
        </Link>

        <div>
          <h1 className="text-2xl font-bold text-gray-800">
            Add Company Recruiter
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Create a login account for a company representative.
          </p>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-5 rounded-xl border border-gray-200 bg-white p-6"
      >
        {error && (
          <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
            {error}
          </div>
        )}

        <div>
          <label className="mb-2 block text-sm font-medium text-gray-700">
            Company *
          </label>
          <select
            name="company_id"
            value={form.company_id}
            onChange={handleChange}
            required
            disabled={loadingCompanies}
            className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
          >
            <option value="">
              {loadingCompanies ? "Loading companies..." : "Select company"}
            </option>
            {companies.map((company) => (
              <option key={company.id} value={company.id}>
                {company.name}
              </option>
            ))}
          </select>
          {!loadingCompanies && companies.length === 0 && (
            <p className="mt-2 text-xs text-amber-700">
              No active companies found. Add or activate a company first.
            </p>
          )}
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-gray-700">
            Recruiter Name *
          </label>
          <input
            name="name"
            value={form.name}
            onChange={handleChange}
            required
            maxLength={150}
            placeholder="Enter recruiter's full name"
            className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-gray-700">
            Email Address *
          </label>
          <input
            type="email"
            name="email"
            value={form.email}
            onChange={handleChange}
            required
            maxLength={150}
            placeholder="recruiter@company.com"
            className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-gray-700">
            Temporary Password *
          </label>
          <input
            type="password"
            name="password"
            value={form.password}
            onChange={handleChange}
            required
            minLength={8}
            placeholder="Minimum 8 characters"
            className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
          />
          <p className="mt-1 text-xs text-gray-500">
            Share the login credentials securely with the recruiter.
          </p>
        </div>

        <div className="flex justify-end gap-3 border-t border-gray-100 pt-5">
          <Link
            to="/college-admin/company-recruiters"
            className="rounded-lg border border-gray-200 px-4 py-2.5 text-sm font-medium text-gray-600 hover:bg-gray-50"
          >
            Cancel
          </Link>

          <button
            type="submit"
            disabled={submitting || loadingCompanies || companies.length === 0}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <UserPlus size={17} />
            {submitting ? "Creating..." : "Create Recruiter"}
          </button>
        </div>
      </form>
    </div>
  );
}
