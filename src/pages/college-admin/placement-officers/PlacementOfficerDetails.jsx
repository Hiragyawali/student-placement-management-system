import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Edit, Mail, User, ShieldCheck } from "lucide-react";
import { getPlacementOfficerDetails } from "../../../services/placementOfficerService";

export default function PlacementOfficerDetails() {
  const { id } = useParams();

  const [officer, setOfficer] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadOfficer = async () => {
      try {
        const result = await getPlacementOfficerDetails(id);

        if (!result.success) {
          throw new Error(result.message || "Unable to load officer.");
        }

        setOfficer(result.data?.officer || null);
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

  if (loading) {
    return <p className="py-10 text-center text-gray-500">Loading officer...</p>;
  }

  if (error || !officer) {
    return (
      <div className="rounded-lg bg-red-50 p-4 text-sm text-red-700">
        {error || "Placement Officer not found."}
        <div className="mt-3">
          <Link
            to="/college-admin/placement-officers"
            className="underline"
          >
            Back to Placement Officers
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="flex items-center gap-3">
          <Link
            to="/college-admin/placement-officers"
            className="rounded-lg border border-gray-200 bg-white p-2.5 text-gray-600"
          >
            <ArrowLeft size={19} />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-gray-800">
              Placement Officer Details
            </h1>
            <p className="mt-1 text-sm text-gray-500">
              View account information.
            </p>
          </div>
        </div>

        <Link
          to={`/college-admin/placement-officers/${id}/edit`}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
        >
          <Edit size={17} />
          Edit Officer
        </Link>
      </div>

      <div className="rounded-xl border border-gray-200 bg-white p-6">
        <div className="flex items-center gap-4 border-b border-gray-100 pb-6">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-blue-50 text-blue-600">
            <User size={30} />
          </div>

          <div>
            <h2 className="text-xl font-semibold text-gray-800">
              {officer.name}
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Placement Officer
            </p>
            <span
              className={`mt-2 inline-flex rounded-full px-3 py-1 text-xs font-medium ${
                officer.status === "Active"
                  ? "bg-green-50 text-green-700"
                  : officer.status === "Inactive"
                    ? "bg-gray-100 text-gray-600"
                    : "bg-red-50 text-red-700"
              }`}
            >
              {officer.status}
            </span>
          </div>
        </div>

        <div className="grid gap-6 pt-6 sm:grid-cols-2">
          <div>
            <p className="mb-2 text-xs font-medium uppercase tracking-wide text-gray-400">
              Full Name
            </p>
            <div className="flex items-center gap-2 text-sm text-gray-800">
              <User size={17} className="text-gray-400" />
              {officer.name}
            </div>
          </div>

          <div>
            <p className="mb-2 text-xs font-medium uppercase tracking-wide text-gray-400">
              Email Address
            </p>
            <div className="flex items-center gap-2 text-sm text-gray-800">
              <Mail size={17} className="text-gray-400" />
              {officer.email}
            </div>
          </div>

          <div>
            <p className="mb-2 text-xs font-medium uppercase tracking-wide text-gray-400">
              Account Role
            </p>
            <div className="flex items-center gap-2 text-sm text-gray-800">
              <ShieldCheck size={17} className="text-gray-400" />
              {officer.role || "placement_officer"}
            </div>
          </div>

          <div>
            <p className="mb-2 text-xs font-medium uppercase tracking-wide text-gray-400">
              Account Status
            </p>
            <p className="text-sm text-gray-800">{officer.status}</p>
          </div>

          <div>
            <p className="mb-2 text-xs font-medium uppercase tracking-wide text-gray-400">
              Account Created
            </p>
            <p className="text-sm text-gray-800">
              {officer.created_at
                ? new Date(officer.created_at).toLocaleDateString()
                : "Not available"}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
