
import { Link } from "react-router-dom";
import {
  BriefcaseBusiness,
  UserRound,
  FileText,
  CalendarDays,
  ArrowRight,
  GraduationCap,
  Sparkles,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";

function StudentDashboard() {
  const { user } = useAuth();

  const quickActions = [
    {
      title: "Explore Jobs",
      description: "Discover internships and job opportunities.",
      icon: BriefcaseBusiness,
      link: "/student/jobs",
      color: "bg-indigo-50 text-indigo-600",
    },
    {
      title: "My Profile",
      description: "View and manage your student information.",
      icon: UserRound,
      link: "/student/profile",
      color: "bg-blue-50 text-blue-600",
    },
    {
      title: "My Applications",
      description: "Keep track of your submitted applications.",
      icon: FileText,
      link: "/student/applications",
      color: "bg-violet-50 text-violet-600",
    },
    {
      title: "Interviews",
      description: "Stay updated about your interview schedules.",
      icon: CalendarDays,
      link: "/student/interviews",
      color: "bg-emerald-50 text-emerald-600",
    },
  ];

  return (
    <div className="space-y-7">
      {/* Welcome */}
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-indigo-700 to-blue-600 p-6 text-white shadow-lg sm:p-8">
        <div className="absolute -right-12 -top-16 h-64 w-64 rounded-full bg-white/10 blur-3xl" />

        <div className="relative z-10 max-w-2xl">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-medium">
            <Sparkles size={14} />
            Student Portal
          </div>

          <h1 className="text-2xl font-bold sm:text-3xl">
            Welcome back, {user?.name || "Student"}!
          </h1>

          <p className="mt-3 text-sm leading-6 text-indigo-100 sm:text-base">
            Your career journey continues here. Explore opportunities,
            prepare for interviews and take your next step toward success.
          </p>

          <Link
            to="/student/jobs"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-indigo-700 transition hover:bg-indigo-50"
          >
            Explore Opportunities
            <ArrowRight size={17} />
          </Link>
        </div>

        <GraduationCap
          size={150}
          className="absolute -bottom-8 right-5 hidden text-white/10 sm:block"
        />
      </section>

      {/* Section heading */}
      <section>
        <div className="mb-4">
          <h2 className="text-lg font-bold text-slate-900">
            Your Student Workspace
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Everything you need to manage your placement journey.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {quickActions.map((action) => {
            const Icon = action.icon;

            return (
              <Link
                key={action.title}
                to={action.link}
                className="group rounded-2xl border border-slate-200 bg-white p-5 transition hover:-translate-y-1 hover:border-indigo-200 hover:shadow-lg hover:shadow-slate-200/60"
              >
                <div className={`mb-4 inline-flex rounded-xl p-3 ${action.color}`}>
                  <Icon size={22} />
                </div>

                <h3 className="font-semibold text-slate-900">
                  {action.title}
                </h3>

                <p className="mt-2 text-sm leading-5 text-slate-500">
                  {action.description}
                </p>

                <div className="mt-4 flex items-center gap-1 text-sm font-semibold text-indigo-600">
                  Open
                  <ArrowRight
                    size={15}
                    className="transition group-hover:translate-x-1"
                  />
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Career message */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6">
        <div className="flex items-start gap-4">
          <div className="rounded-xl bg-amber-50 p-3 text-amber-600">
            <GraduationCap size={24} />
          </div>

          <div>
            <h3 className="font-semibold text-slate-900">
              Take the next step in your career
            </h3>
            <p className="mt-1 text-sm leading-6 text-slate-500">
              Keep your student profile updated and regularly explore
              opportunities that match your skills and qualifications.
            </p>

            <Link
              to="/student/jobs"
              className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-indigo-600 hover:text-indigo-700"
            >
              Browse available jobs
              <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

export default StudentDashboard;
