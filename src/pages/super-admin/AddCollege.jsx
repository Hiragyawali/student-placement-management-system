
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Building2,
  MapPin,
  Mail,
  Phone,
  Globe,
  Save,
  Hash,
} from "lucide-react";
import { createCollege } from "../../services/collegeService";

function AddCollege() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    code: "",
    email: "",
    phone: "",
    website: "",
    address: "",
    city: "",
    state: "",
    country: "Nepal",
    status: "Active",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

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
    setLoading(true);

    try {
      const collegeData = {
        ...formData,
        name: formData.name.trim(),
        code: formData.code.trim().toUpperCase(),
        email: formData.email.trim().toLowerCase(),
        phone: formData.phone.trim(),
        website: formData.website.trim(),
        address: formData.address.trim(),
        city: formData.city.trim(),
        state: formData.state.trim(),
      };

      const result = await createCollege(collegeData);

      if (result.success) {
        navigate("/super-admin/colleges");
      } else {
        setError(result.message || "Unable to register college.");
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Something went wrong. Please check your backend connection."
      );
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-100";

  const fields = [
    {
      name: "name",
      label: "College Name",
      placeholder: "Enter official college name",
      icon: Building2,
      required: true,
    },
    {
      name: "code",
      label: "College Code",
      placeholder: "Example: ABC001",
      icon: Hash,
      required: true,
    },
    {
      name: "email",
      label: "Official Email",
      placeholder: "info@college.edu.np",
      icon: Mail,
      type: "email",
      required: true,
    },
    {
      name: "phone",
      label: "Contact Number",
      placeholder: "Enter college contact number",
      icon: Phone,
      type: "tel",
      required: true,
    },
    {
      name: "website",
      label: "Website",
      placeholder: "https://www.college.edu.np",
      icon: Globe,
      type: "url",
    },
  ];

  return (
    <div>
      <div className="mb-7">
        <Link
          to="/super-admin/colleges"
          className="mb-5 inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-blue-700"
        >
          <ArrowLeft size={17} />
          Back to Colleges
        </Link>

        <h1 className="text-2xl font-bold text-slate-900">
          Add New College
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Register a college on the CampusConnect platform.
        </p>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8">
          <div className="mb-7 flex items-center gap-3 border-b border-slate-100 pb-5">
            <div className="rounded-xl bg-blue-100 p-3 text-blue-700">
              <Building2 size={23} />
            </div>
            <div>
              <h2 className="font-bold text-slate-900">
                College Information
              </h2>
              <p className="text-xs text-slate-500">
                Enter the official details of the institution.
              </p>
            </div>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            {fields.map((field) => {
              const Icon = field.icon;

              return (
                <div key={field.name}>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    {field.label}
                    {field.required && (
                      <span className="ml-1 text-red-500">*</span>
                    )}
                  </label>

                  <div className="relative">
                    <Icon
                      size={18}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                    />
                    <input
                      type={field.type || "text"}
                      name={field.name}
                      value={formData[field.name]}
                      onChange={handleChange}
                      placeholder={field.placeholder}
                      required={field.required}
                      className={`${inputClass} pl-10`}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mb-6 mt-9 flex items-center gap-3 border-b border-slate-100 pb-5">
            <div className="rounded-xl bg-purple-100 p-3 text-purple-700">
              <MapPin size={23} />
            </div>
            <div>
              <h2 className="font-bold text-slate-900">
                College Address
              </h2>
              <p className="text-xs text-slate-500">
                Provide the institution's location.
              </p>
            </div>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            <div className="md:col-span-2">
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Street Address *
              </label>
              <input
                name="address"
                value={formData.address}
                onChange={handleChange}
                placeholder="Building, street, area..."
                required
                className={inputClass}
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                City *
              </label>
              <input
                name="city"
                value={formData.city}
                onChange={handleChange}
                placeholder="Enter city"
                required
                className={inputClass}
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                State / Province *
              </label>
              <input
                name="state"
                value={formData.state}
                onChange={handleChange}
                placeholder="Enter province or state"
                required
                className={inputClass}
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Country *
              </label>
              <select
                name="country"
                value={formData.country}
                onChange={handleChange}
                required
                className={inputClass}
              >
                <option value="Nepal">Nepal</option>
                <option value="India">India</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                College Status
              </label>
              <select
                name="status"
                value={formData.status}
                onChange={handleChange}
                className={inputClass}
              >
                <option value="Active">Active</option>
                <option value="Pending">Pending</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>
          </div>

          {error && (
            <p className="mt-6 rounded-lg bg-red-50 p-3 text-sm text-red-700">
              {error}
            </p>
          )}

          <div className="mt-9 flex flex-col-reverse justify-end gap-3 border-t border-slate-100 pt-6 sm:flex-row">
            <Link
              to="/super-admin/colleges"
              className="rounded-lg border border-slate-300 px-6 py-3 text-center text-sm font-semibold text-slate-600 hover:bg-slate-50"
            >
              Cancel
            </Link>

            <button
              type="submit"
              disabled={loading}
              className="flex items-center justify-center gap-2 rounded-lg bg-blue-700 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Save size={18} />
              {loading ? "Saving..." : "Save College"}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

export default AddCollege;
