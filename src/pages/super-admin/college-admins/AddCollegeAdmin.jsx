import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, UserPlus } from "lucide-react";

import {
  createCollegeAdmin,
} from "../../../services/collegeAdminService";

import { getColleges } from "../../../services/collegeService";

function AddCollegeAdmin() {
  const navigate = useNavigate();

  const [colleges, setColleges] = useState([]);
  const [loadingColleges, setLoadingColleges] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    college_id: "",
  });

  useEffect(() => {
    const fetchColleges = async () => {
      try {
        const result = await getColleges();

        if (result.success) {
          setColleges(
            result.data.filter(
              (college) => college.status === "Active"
            )
          );
        } else {
          setError(result.message || "Unable to load colleges.");
        }
      } catch {
        setError("Unable to load colleges. Please try again.");
      } finally {
        setLoadingColleges(false);
      }
    };

    fetchColleges();
  }, []);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!formData.college_id) {
      setError("Please select a college.");
      return;
    }

    setSubmitting(true);

    try {
      const result = await createCollegeAdmin({
        ...formData,
        college_id: Number(formData.college_id),
      });

      if (result.success) {
        navigate("/super-admin/college-admins");
      } else {
        setError(result.message || "Unable to create College Admin.");
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Something went wrong. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <Link
          to="/super-admin/college-admins"
          className="mb-4 inline-flex items-center gap-2 text-sm text-gray-500 hover:text-blue-600"
        >
          <ArrowLeft size={16} />
          Back to College Admins
        </Link>

        <h1 className="text-2xl font-bold text-gray-900">
          Add College Admin
        </h1>

        <p className="mt-1 text-sm text-gray-500">
          Create an administrator account and assign it to a college.
        </p>
      </div>

      <div className="max-w-2xl rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <div className="mb-6 flex items-center gap-3">
          <div className="rounded-lg bg-blue-50 p-3 text-blue-600">
            <UserPlus size={22} />
          </div>

          <div>
            <h2 className="font-semibold text-gray-900">
              Administrator Information
            </h2>
            <p className="text-sm text-gray-500">
              Enter the account details below.
            </p>
          </div>
        </div>

        {error && (
          <div className="mb-5 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Full Name
            </label>

            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="Enter administrator name"
              required
              maxLength={150}
              className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Email Address
            </label>

            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="admin@college.edu"
              required
              maxLength={150}
              className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Assign College
            </label>

            <select
              name="college_id"
              value={formData.college_id}
              onChange={handleChange}
              required
              disabled={loadingColleges}
              className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            >
              <option value="">
                {loadingColleges
                  ? "Loading colleges..."
                  : "Select a college"}
              </option>

              {colleges.map((college) => (
                <option key={college.id} value={college.id}>
                  {college.name} ({college.code})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Temporary Password
            </label>

            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Minimum 8 characters"
              required
              minLength={8}
              className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />

            <p className="mt-2 text-xs text-gray-500">
              The administrator can use this password to log in.
            </p>
          </div>

          <div className="flex justify-end gap-3 border-t border-gray-100 pt-5">
            <Link
              to="/super-admin/college-admins"
              className="rounded-lg border border-gray-300 px-5 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
            >
              Cancel
            </Link>

            <button
              type="submit"
              disabled={submitting || loadingColleges}
              className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? "Creating..." : "Create Admin"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default AddCollegeAdmin;