import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Save } from "lucide-react";
import {
  getCollege,
  updateCollege,
} from "../../services/collegeService";

const emptyCollege = {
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
};

function EditCollege() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [formData, setFormData] = useState(emptyCollege);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const fetchCollege = async () => {
      try {
        setLoading(true);
        setError("");

        const result = await getCollege(id);

        if (!result.success || !result.data) {
          setError(result.message || "College not found.");
          return;
        }

        setFormData({
          ...emptyCollege,
          ...result.data,
        });
      } catch (err) {
        setError(
          err.response?.data?.message || "Unable to load college."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchCollege();
  }, [id]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    if (
      !formData.name.trim() ||
      !formData.code.trim() ||
      !formData.email.trim()
    ) {
      setError("College name, code and email are required.");
      return;
    }

    setSaving(true);

    try {
      const collegeData = {
        ...formData,
        id: Number(id),
        name: formData.name.trim(),
        code: formData.code.trim().toUpperCase(),
        email: formData.email.trim().toLowerCase(),
        phone: formData.phone.trim(),
        website: formData.website.trim(),
        address: formData.address.trim(),
        city: formData.city.trim(),
        state: formData.state.trim(),
      };

      const result = await updateCollege(collegeData);

      if (result.success) {
        navigate("/super-admin/colleges");
      } else {
        setError(result.message || "Unable to update college.");
      }
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to update college."
      );
    } finally {
      setSaving(false);
    }
  };

  const fields = [
    { label: "College Name", name: "name", required: true },
    { label: "College Code", name: "code", required: true },
    { label: "Official Email", name: "email", type: "email", required: true },
    { label: "Phone Number", name: "phone" },
    { label: "Website", name: "website" },
    { label: "Address", name: "address" },
    { label: "City", name: "city" },
    { label: "State / Province", name: "state" },
    { label: "Country", name: "country" },
  ];

  if (loading) {
    return (
      <div className="rounded-xl border border-gray-200 bg-white p-6 text-center text-gray-500">
        Loading college information...
      </div>
    );
  }

  if (error === "College not found.") {
    return (
      <div className="rounded-xl border border-red-200 bg-white p-6 text-center">
        <p className="font-medium text-red-600">{error}</p>
        <button
          onClick={() => navigate("/super-admin/colleges")}
          className="mt-4 text-sm font-medium text-indigo-600"
        >
          Back to Colleges
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <button
          onClick={() => navigate("/super-admin/colleges")}
          className="mb-3 flex items-center gap-2 text-sm text-gray-500 hover:text-indigo-600"
        >
          <ArrowLeft size={16} /> Back to Colleges
        </button>
        <h1 className="text-2xl font-bold text-gray-900">Edit College</h1>
        <p className="mt-1 text-sm text-gray-500">
          Update the college information below.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-gray-200 bg-white p-6"
      >
        <div className="grid gap-5 sm:grid-cols-2">
          {fields.map((field) => (
            <div
              key={field.name}
              className={field.name === "address" ? "sm:col-span-2" : ""}
            >
              <label className="mb-2 block text-sm font-medium text-gray-700">
                {field.label}{" "}
                {field.required && <span className="text-red-500">*</span>}
              </label>
              <input
                type={field.type || "text"}
                name={field.name}
                value={formData[field.name] || ""}
                onChange={handleChange}
                required={field.required}
                className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              />
            </div>
          ))}

          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Status
            </label>
            <select
              name="status"
              value={formData.status}
              onChange={handleChange}
              className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm outline-none focus:border-indigo-500"
            >
              <option value="Active">Active</option>
              <option value="Pending">Pending</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>
        </div>

        {error && (
          <p className="mt-5 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600">
            {error}
          </p>
        )}

        <div className="mt-7 flex flex-wrap justify-end gap-3 border-t border-gray-100 pt-5">
          <button
            type="button"
            onClick={() => navigate("/super-admin/colleges")}
            className="rounded-lg border border-gray-300 px-5 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={saving}
            className="flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Save size={16} />
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </form>
    </div>
  );
}

export default EditCollege;
