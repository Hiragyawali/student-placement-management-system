
import {
  BriefcaseBusiness,
  Users,
  Building2,
  ArrowRight,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";

function Dashboard() {
  const { user } = useAuth();

  const features = [
    {
      title: "Manage Jobs",
      description: "Create, edit, publish, and close your company's job posts.",
      icon: BriefcaseBusiness,
    },
    {
      title: "Applications",
      description: "Review student applications and manage candidates.",
      icon: Users,
    },
    {
      title: "Company Profile",
      description: "View your company information and connected colleges.",
      icon: Building2,
    },
  ];

  return (
    <div className="space-y-8">
      <div>
        <p className="text-sm font-semibold text-blue-700">
          COMPANY RECRUITER
        </p>

        <h1 className="mt-2 text-2xl font-bold text-slate-900 sm:text-3xl">
          Welcome, {user?.name || "Recruiter"}!
        </h1>

        <p className="mt-2 text-slate-500">
          Manage your company's recruitment activities from one place.
        </p>
      </div>

      <div className="rounded-2xl bg-slate-950 p-6 text-white sm:p-8">
        <div className="max-w-2xl">
          <p className="text-sm font-semibold text-blue-400">
            CAMPUSCONNECT COMPANY PORTAL
          </p>

          <h2 className="mt-3 text-2xl font-bold sm:text-3xl">
            Find the right talent for your company.
          </h2>

          <p className="mt-3 leading-7 text-slate-300">
            Publish job opportunities directly to connected colleges,
            discover talented students, and manage your recruitment process.
          </p>
        </div>
      </div>

      <div>
        <h2 className="text-lg font-bold text-slate-900">
          Recruitment Management
        </h2>

        <p className="mt-1 text-sm text-slate-500">
          Your company tools will be available here.
        </p>

        <div className="mt-5 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {features.map((feature) => {
            const Icon = feature.icon;

            return (
              <div
                key={feature.title}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
                  <Icon size={24} />
                </div>

                <h3 className="mt-5 font-bold text-slate-900">
                  {feature.title}
                </h3>

                <p className="mt-2 text-sm leading-6 text-slate-500">
                  {feature.description}
                </p>

                <div className="mt-5 flex items-center gap-2 text-sm font-semibold text-blue-700">
                  Coming next
                  <ArrowRight size={16} />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
