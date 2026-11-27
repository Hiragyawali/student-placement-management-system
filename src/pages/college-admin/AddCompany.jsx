import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, Save } from "lucide-react";
import { createCompany } from "../../services/companyService";

export default function AddCompany() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    industry: "",
    website: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    country: "",
    description: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      setLoading(true);

      const result = await createCompany(form);

      if (!result.success) {
        throw new Error(result.message || "Unable to create company.");
      }

      navigate("/college-admin/companies", {
        replace: true,
        state: { message: "Company added successfully." },
      });
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "w-full rounded-lg border border-gray-200 px-4 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

  const fields = [
    { name: "name", label: "Company Name", required: true, placeholder: "Enter company name" },
    { name: "industry", label: "Industry", placeholder: "e.g. Information Technology" },
    { name: "website", label: "Website", type: "url", placeholder: "https://example.com" },
    { name: "email", label: "Email Address", type: "email", placeholder: "contact@example.com" },
    { name: "phone", label: "Phone Number", placeholder: "Enter phone number" },
    { name: "city", label: "City", placeholder: "Enter city" },
    { name: "country", label: "Country", placeholder: "Enter country" },
  ];

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex items-center gap-3">
        <Link
          to="/college-admin/companies"
          className="rounded-lg border border-gray-200 bg-white p-2.5 text-gray-600"
        >
          <ArrowLeft size={19} />
        </Link>

        <div>
          <h1 className="text-2xl font-bold text-gray-800">Add Company</h1>
          <p className="mt-1 text-sm text-gray-500">
            Add a company to your college's placement network.
          </p>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-6 rounded-xl border border-gray-200 bg-white p-6"
      >
        {error && (
          <div className="rounded-lg bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        <div>
          <h2 className="mb-4 font-semibold text-gray-800">
            Company Information
          </h2>

          <div className="grid gap-5 sm:grid-cols-2">
            {fields.map((field) => (
              <div key={field.name}>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  {field.label} {field.required && "*"}
                </label>
                <input
                  name={field.name}
                  type={field.type || "text"}
                  value={form[field.name]}
                  onChange={handleChange}
                  required={field.required}
                  placeholder={field.placeholder}
                  className={inputClass}
                />
              </div>
            ))}
          </div>
        </div>

        <div className="border-t border-gray-100 pt-5">
          <h2 className="mb-4 font-semibold text-gray-800">
            Address and Description
          </h2>

          <div className="space-y-5">
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Full Address
              </label>
              <textarea
                name="address"
                value={form.address}
                onChange={handleChange}
                rows={3}
                placeholder="Enter company address"
                className={inputClass}
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Company Description
              </label>
              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                rows={4}
                placeholder="Describe the company..."
                className={inputClass}
              />
            </div>
          </div>
        </div>

        <div className="flex flex-col-reverse justify-end gap-3 border-t border-gray-100 pt-5 sm:flex-row">
          <Link
            to="/college-admin/companies"
            className="rounded-lg border border-gray-200 px-5 py-2.5 text-center text-sm text-gray-700"
          >
            Cancel
          </Link>

          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
          >
            <Save size={17} />
            {loading ? "Saving..." : "Save Company"}
          </button>
        </div>
      </form>
    </div>
  );
}
