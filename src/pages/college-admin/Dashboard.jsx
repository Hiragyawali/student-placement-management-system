
import { useEffect, useState } from "react";
import {
  GraduationCap,
  Building2,
  Users,
  BriefcaseBusiness,
  MapPin,
  Mail,
  Phone,
  Globe,
  AlertCircle,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";
import { getCollegeAdminDashboard } from "../../services/collegeAdminDashboardService";

function Dashboard() {
  const { user } = useAuth();

  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        setLoading(true);
        setError("");

        const result = await getCollegeAdminDashboard();

        if (result.success) {
          setDashboard(result.data);
        } else {
          setError(result.message || "Unable to load dashboard.");
        }
      } catch (err) {
        setError(
          err.response?.data?.message ||
            "Unable to connect to the server. Please try again."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-64 items-center justify-center">
        <p className="text-sm font-medium text-slate-500">
          Loading dashboard...
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-5">
        <div className="flex items-center gap-3 text-red-700">
          <AlertCircle size={22} />
          <p className="text-sm font-medium">{error}</p>
        </div>
      </div>
    );
  }

  const stats = [
    {
      title: "Total Students",
      value: dashboard.total_students,
      icon: GraduationCap,
      color: "blue",
      description: "Registered students",
    },
    {
      title: "Placement Officers",
      value: dashboard.total_placement_officers,
      icon: Users,
      color: "purple",
      description: "College placement team",
    },
  ];

  const colorStyles = {
    blue: "bg-blue-100 text-blue-700",
    purple: "bg-purple-100 text-purple-700",
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Welcome, {dashboard.admin_name || user?.name || "College Admin"}
        </h1>

        <p className="mt-2 text-sm text-slate-500">
          Here's an overview of your college's placement management system.
        </p>
      </div>

      {/* Statistics */}
      <div className="grid gap-5 sm:grid-cols-2">
        {stats.map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.title}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-500">
                    {item.title}
                  </p>

                  <h2 className="mt-3 text-3xl font-bold text-slate-900">
                    {item.value ?? 0}
                  </h2>

                  <p className="mt-2 text-xs text-slate-400">
                    {item.description}
                  </p>
                </div>

                <div
                  className={`flex h-14 w-14 items-center justify-center rounded-xl ${colorStyles[item.color]}`}
                >
                  <Icon size={27} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* College Information */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center gap-3 border-b border-slate-100 p-6">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-100 text-blue-700">
            <Building2 size={25} />
          </div>

          <div>
            <h2 className="text-lg font-bold text-slate-900">
              College Information
            </h2>
            <p className="text-sm text-slate-500">
              Your registered college details
            </p>
          </div>
        </div>

        <div className="grid gap-6 p-6 sm:grid-cols-2">
          <div>
            <p className="text-xs text-slate-400">College Name</p>
            <p className="mt-1 font-semibold text-slate-800">
              {dashboard.college_name}
            </p>
          </div>

          <div>
            <p className="text-xs text-slate-400">College Code</p>
            <p className="mt-1 font-semibold text-slate-800">
              {dashboard.college_code}
            </p>
          </div>

          <div className="flex items-start gap-3">
            <Mail size={18} className="mt-1 text-slate-400" />
            <div>
              <p className="text-xs text-slate-400">College Email</p>
              <p className="mt-1 break-all font-medium text-slate-700">
                {dashboard.college_email || "Not provided"}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <Phone size={18} className="mt-1 text-slate-400" />
            <div>
              <p className="text-xs text-slate-400">Phone</p>
              <p className="mt-1 font-medium text-slate-700">
                {dashboard.college_phone || "Not provided"}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <MapPin size={18} className="mt-1 text-slate-400" />
            <div>
              <p className="text-xs text-slate-400">Address</p>
              <p className="mt-1 font-medium text-slate-700">
                {[dashboard.address, dashboard.city, dashboard.state, dashboard.country]
                  .filter(Boolean)
                  .join(", ") || "Not provided"}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <Globe size={18} className="mt-1 text-slate-400" />
            <div>
              <p className="text-xs text-slate-400">Website</p>
              {dashboard.college_website ? (
                <a
                  href={dashboard.college_website}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-1 block break-all font-medium text-blue-600 hover:underline"
                >
                  {dashboard.college_website}
                </a>
              ) : (
                <p className="mt-1 font-medium text-slate-700">
                  Not provided
                </p>
              )}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 bg-slate-50 px-6 py-4">
          <span className="text-sm text-slate-500">
            College Account Status
          </span>

          <span
            className={`rounded-full px-3 py-1 text-xs font-semibold ${
              dashboard.college_status === "Active"
                ? "bg-green-100 text-green-700"
                : "bg-amber-100 text-amber-700"
            }`}
          >
            {dashboard.college_status}
          </span>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
