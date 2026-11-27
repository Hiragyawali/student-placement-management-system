
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Save } from "lucide-react";
import {
  getCompanyDetails,
  updateCompany,
} from "../../services/companyService";

const initialForm = {
  name: "",
  industry: "",
  website: "",
  email: "",
  phone: "",
  address: "",
  city: "",
  country: "",
  description: "",
  status: "Active",
};

function EditCompany() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchCompany = async () => {
      try {
        const response = await getCompanyDetails(id);

        if (response.success) {
          setForm({
            ...initialForm,
            ...response.data.company,
          });
        } else {
          setError(response.message || "Company not found.");
        }
      } catch (err) {
        setError(err.response?.data?.message || "Failed to load company.");
      } finally {
        setLoading(false);
      }
    };

    fetchCompany();
  }, [id]);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSaving(true);

    try {
      const response = await updateCompany({
        ...form,
        id: Number(id),
      });

      if (response.success) {
        navigate(`/college-admin/companies/${id}`);
      } else {
        setError(response.message || "Failed to update company.");
      }
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update company.");
    } finally {
      setSaving(false);
    }
  };

  const fields = [
    { name: "name", label: "Company Name", required: true },
    { name: "industry", label: "Industry" },
    { name: "website", label: "Website" },
    { name: "email", label: "Email", type: "email" },
    { name: "phone", label: "Phone" },
    { name: "city", label: "City" },
    { name: "country", label: "Country" },
  ];

  if (loading) {
    return <div className="p-6">Loading company...</div>;
  }

  return (
    <div className="p-6">
      <Link
        to={`/college-admin/companies/${id}`}
        className="mb-4 flex items-center gap-2 text-sm text-gray-500 hover:text-blue-600"
      >
        <ArrowLeft size={16} /> Back to Company
      </Link>

      <h1 className="mb-6 text-2xl font-bold text-gray-800">
        Edit Company
      </h1>

      <form
        onSubmit={handleSubmit}
        className="max-w-4xl rounded-xl border border-gray-200 bg-white p-6 shadow-sm"
      >
        {error && (
          <div className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {fields.map((field) => (
            <div key={field.name}>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                {field.label}
                {field.required && " *"}
              </label>

              <input
                type={field.type || "text"}
                name={field.name}
                value={form[field.name] || ""}
                onChange={handleChange}
                required={field.required}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-blue-500"
              />
            </div>
          ))}

          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Status
            </label>
            <select
              name="status"
              value={form.status}
              onChange={handleChange}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-blue-500"
            >
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>
        </div>

        <div className="mt-5">
          <label className="mb-2 block text-sm font-medium text-gray-700">
            Address
          </label>
          <textarea
            name="address"
            rows="3"
            value={form.address || ""}
            onChange={handleChange}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-blue-500"
          />
        </div>

        <div className="mt-5">
          <label className="mb-2 block text-sm font-medium text-gray-700">
            Description
          </label>
          <textarea
            name="description"
            rows="4"
            value={form.description || ""}
            onChange={handleChange}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-blue-500"
          />
        </div>

        <div className="mt-6 flex gap-3">
          <button
            type="submit"
            disabled={saving}
            className="flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2 text-white hover:bg-blue-700 disabled:opacity-50"
          >
            <Save size={16} />
            {saving ? "Saving..." : "Save Changes"}
          </button>

          <Link
            to={`/college-admin/companies/${id}`}
            className="rounded-lg border border-gray-300 px-5 py-2 text-gray-700 hover:bg-gray-50"
          >
            Cancel
          </Link>
        </div>
      </form>
    </div>
  );
}

export default EditCompany;
