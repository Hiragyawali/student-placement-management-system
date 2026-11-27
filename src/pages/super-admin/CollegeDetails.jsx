import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Building2,
  Mail,
  Phone,
  Globe,
  MapPin,
  Users,
  Pencil,
} from "lucide-react";
import { getCollege } from "../../services/collegeService";

function CollegeDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [college, setCollege] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchCollege = async () => {
      try {
        setLoading(true);
        setError("");

        const result = await getCollege(id);

        if (result.success) {
          setCollege(result.data);
        } else {
          setError(result.message || "College not found.");
        }
      } catch (err) {
        setError(
          err.response?.data?.message || "Unable to load college details."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchCollege();
  }, [id]);

  if (loading) {
    return <div className="rounded-2xl border border-gray-200 bg-white p-8 text-center text-gray-500">Loading college details...</div>;
  }

  if (error || !college) {
    return (
      <div className="rounded-2xl border border-gray-200 bg-white p-8 text-center">
        <Building2 size={40} className="mx-auto mb-3 text-gray-400" />
        <h2 className="text-xl font-bold text-gray-800">
          {error === "College not found." || !college ? "College not found" : "Unable to load college"}
        </h2>
        <p className="mt-2 text-gray-500">{error || "This college may have been deleted."}</p>
        <button
          onClick={() => navigate("/super-admin/colleges")}
          className="mt-5 rounded-lg bg-indigo-600 px-5 py-2.5 text-white hover:bg-indigo-700"
        >
          Back to Colleges
        </button>
      </div>
    );
  }

  const details = [
    { label: "College Code", value: college.code },
    { label: "Email Address", value: college.email, icon: Mail },
    { label: "Phone Number", value: college.phone, icon: Phone },
    { label: "Website", value: college.website, icon: Globe },
    { label: "Address", value: college.address, icon: MapPin },
    {
      label: "City / State",
      value: [college.city, college.state].filter(Boolean).join(", "),
    },
    { label: "Country", value: college.country },
    { label: "Total Students", value: college.students ?? 0, icon: Users },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <button
            onClick={() => navigate("/super-admin/colleges")}
            className="mb-3 flex items-center gap-2 text-sm text-gray-500 hover:text-indigo-600"
          >
            <ArrowLeft size={16} /> Back to Colleges
          </button>
          <h1 className="text-2xl font-bold text-gray-900">{college.name}</h1>
          <p className="mt-1 text-sm text-gray-500">College information and account details</p>
        </div>

        <Link
          to={`/super-admin/colleges/edit/${college.id}`}
          className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-indigo-700"
        >
          <Pencil size={16} /> Edit College
        </Link>
      </div>

      <div className="rounded-2xl border border-gray-200 bg-white p-6">
        <div className="flex flex-wrap items-center gap-4 border-b border-gray-100 pb-6">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
            <Building2 size={30} />
          </div>
          <div>
            <h2 className="text-lg font-bold text-gray-900">{college.name}</h2>
            <p className="mt-1 text-sm text-gray-500">Code: {college.code || "—"}</p>
          </div>
          <span
            className={`ml-auto rounded-full px-3 py-1 text-xs font-semibold ${
              college.status === "Active"
                ? "bg-green-100 text-green-700"
                : college.status === "Pending"
                ? "bg-yellow-100 text-yellow-700"
                : "bg-gray-100 text-gray-600"
            }`}
          >
            {college.status || "Unknown"}
          </span>
        </div>

        <div className="grid gap-6 pt-6 sm:grid-cols-2">
          {details.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.label} className="flex gap-3">
                {Icon && (
                  <div className="mt-0.5 text-gray-400">
                    <Icon size={18} />
                  </div>
                )}
                <div>
                  <p className="text-xs font-medium uppercase tracking-wide text-gray-400">
                    {item.label}
                  </p>
                  <p className="mt-1 break-words text-sm font-medium text-gray-800">
                    {item.value || "Not provided"}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default CollegeDetails;