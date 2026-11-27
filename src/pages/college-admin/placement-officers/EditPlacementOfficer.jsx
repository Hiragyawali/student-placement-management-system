import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Save } from "lucide-react";
import {
  getPlacementOfficerDetails,
  updatePlacementOfficer,
} from "../../../services/placementOfficerService";

export default function EditPlacementOfficer() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    status: "Active",
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadOfficer = async () => {
      try {
        const result = await getPlacementOfficerDetails(id);

        if (!result.success) {
          throw new Error(result.message || "Unable to load officer.");
        }

        const officer = result.data?.officer;

        if (!officer) {
          throw new Error("Placement Officer not found.");
        }

        setForm({
          name: officer.name || "",
          email: officer.email || "",
          status: officer.status || "Active",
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

    loadOfficer();
  }, [id]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      setSaving(true);

      const result = await updatePlacementOfficer({
        id: Number(id),
        ...form,
      });

      if (!result.success) {
        throw new Error(result.message || "Unable to update officer.");
      }

      navigate(`/college-admin/placement-officers/${id}`, {
        replace: true,
        state: { message: "Placement Officer updated successfully." },
      });
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Something went wrong."
      );
    } finally {
      setSaving(false);
    }
  };

  const inputClass =
    "w-full rounded-lg border border-gray-200 px-4 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

  if (loading) {
    return (
      <p className="py-10 text-center text-gray-500">
        Loading officer information...
      </p>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex items-center gap-3">
        <Link
          to={`/college-admin/placement-officers/${id}`}
          className="rounded-lg border border-gray-200 bg-white p-2.5 text-gray-600"
        >
          <ArrowLeft size={19} />
        </Link>

        <div>
          <h1 className="text-2xl font-bold text-gray-800">
            Edit Placement Officer
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Update officer account information.
          </p>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-5 rounded-xl border border-gray-200 bg-white p-6"
      >
        {error && (
          <div className="rounded-lg bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        <div>
          <label className="mb-2 block text-sm font-medium text-gray-700">
            Full Name *
          </label>
          <input
            name="name"
            value={form.name}
            onChange={handleChange}
            required
            maxLength={150}
            className={inputClass}
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-gray-700">
            Email Address *
          </label>
          <input
            name="email"
            type="email"
            value={form.email}
            onChange={handleChange}
            required
            maxLength={150}
            className={inputClass}
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-gray-700">
            Account Status *
          </label>
          <select
            name="status"
            value={form.status}
            onChange={handleChange}
            required
            className={inputClass}
          >
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
            <option value="Blocked">Blocked</option>
          </select>
        </div>

        <div className="flex flex-col-reverse justify-end gap-3 border-t border-gray-100 pt-5 sm:flex-row">
          <Link
            to={`/college-admin/placement-officers/${id}`}
            className="rounded-lg border border-gray-200 px-5 py-2.5 text-center text-sm text-gray-700"
          >
            Cancel
          </Link>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
          >
            <Save size={17} />
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </form>
    </div>
  );
}
