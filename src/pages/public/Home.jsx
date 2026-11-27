
import { useState } from "react";
import { Link } from "react-router-dom";
import {
  GraduationCap,
  Menu,
  X,
  ArrowRight,
  Users,
  Building2,
  BriefcaseBusiness,
  Trophy,
  FileCheck,
  CalendarCheck,
  ChartNoAxesCombined,
  ShieldCheck,
  Target,
  CheckCircle2,
  ChevronRight,
  Mail,
  Phone,
  MapPin,
} from "lucide-react";

const features = [
  {
    icon: Users,
    title: "Student Management",
    description: "Manage student profiles, academic records, skills and career information in one place.",
  },
  {
    icon: BriefcaseBusiness,
    title: "Job Opportunities",
    description: "Discover job openings, internships and career opportunities from registered companies.",
  },
  {
    icon: FileCheck,
    title: "Application Tracking",
    description: "Apply for jobs and monitor application progress from submission to final selection.",
  },
  {
    icon: CalendarCheck,
    title: "Interview Scheduling",
    description: "Organize interviews, manage schedules and keep students informed about upcoming rounds.",
  },
  {
    icon: ChartNoAxesCombined,
    title: "Placement Analytics",
    description: "Track placement rates, student performance and department-wise placement statistics.",
  },
  {
    icon: ShieldCheck,
    title: "Secure Management",
    description: "Role-based access keeps student and college information organized and protected.",
  },
];

const steps = [
  {
    number: "01",
    title: "Create Your Account",
    description: "Register using your college-approved email address and student ID.",
  },
  {
    number: "02",
    title: "Complete Your Profile",
    description: "Add your academic details, skills, projects and resume.",
  },
  {
    number: "03",
    title: "Explore Opportunities",
    description: "Find jobs and internships that match your qualifications.",
  },
  {
    number: "04",
    title: "Get Placed",
    description: "Apply, attend interviews and track your placement journey.",
  },
];

function Home() {
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = () => setMenuOpen(false);

  return (
    <div className="min-h-screen bg-white text-slate-800">
      {/* Navbar */}
      <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/95 backdrop-blur">
        <nav className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 lg:px-8">
          <Link to="/" className="flex items-center gap-2" onClick={closeMenu}>
            <div className="rounded-xl bg-blue-700 p-2 text-white">
              <GraduationCap size={27} />
            </div>
            <div>
              <h1 className="text-lg font-bold leading-tight text-slate-900">
                Campus<span className="text-blue-700">Connect</span>
              </h1>
              <p className="text-[10px] tracking-wider text-slate-500">
                STUDENT PLACEMENT PORTAL
              </p>
            </div>
          </Link>

          <div className="hidden items-center gap-8 md:flex">
            <a href="#home" className="text-sm font-medium hover:text-blue-700">Home</a>
            <a href="#about" className="text-sm font-medium hover:text-blue-700">About</a>
            <a href="#features" className="text-sm font-medium hover:text-blue-700">Features</a>
            <a href="#how-it-works" className="text-sm font-medium hover:text-blue-700">How It Works</a>
            <a href="#contact" className="text-sm font-medium hover:text-blue-700">Contact</a>
          </div>

          <div className="hidden items-center gap-3 md:flex">
            <Link
              to="/login"
              className="rounded-lg px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100"
            >
              Login
            </Link>
            <Link
              to="/register"
              className="rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-blue-200 hover:bg-blue-800"
            >
              Student Register
            </Link>
          </div>

          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="rounded-lg p-2 hover:bg-slate-100 md:hidden"
            aria-label="Toggle navigation"
          >
            {menuOpen ? <X /> : <Menu />}
          </button>
        </nav>

        {menuOpen && (
          <div className="border-t border-slate-200 bg-white px-5 py-5 md:hidden">
            <div className="flex flex-col gap-4">
              {["Home", "About", "Features", "How It Works", "Contact"].map((item) => (
                <a
                  key={item}
                  href={`#${item.toLowerCase().replaceAll(" ", "-")}`}
                  onClick={closeMenu}
                  className="text-sm font-medium"
                >
                  {item}
                </a>
              ))}
              <Link to="/login" onClick={closeMenu} className="font-semibold text-blue-700">
                Login
              </Link>
              <Link
                to="/register"
                onClick={closeMenu}
                className="rounded-lg bg-blue-700 px-4 py-3 text-center font-semibold text-white"
              >
                Student Register
              </Link>
            </div>
          </div>
        )}
      </header>

      {/* Hero */}
      <section id="home" className="relative overflow-hidden bg-slate-950">
        <div className="absolute -right-32 -top-32 h-96 w-96 rounded-full bg-blue-600/20 blur-3xl" />
        <div className="absolute -bottom-40 left-0 h-96 w-96 rounded-full bg-indigo-600/20 blur-3xl" />

        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-5 py-20 lg:grid-cols-2 lg:px-8 lg:py-28">
          <div>
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-blue-400/30 bg-blue-400/10 px-4 py-2 text-sm text-blue-200">
              <Target size={16} />
              Your career journey starts here
            </div>

            <h2 className="max-w-2xl text-4xl font-bold leading-tight text-white sm:text-5xl lg:text-6xl">
              Turn Your
              <span className="block text-blue-400">Education Into</span>
              <span className="block">Opportunity.</span>
            </h2>

            <p className="mt-6 max-w-xl text-base leading-8 text-slate-300 sm:text-lg">
              Connect your education with the professional world. Discover
              opportunities, showcase your skills and take the next step
              towards your dream career.
            </p>

            <div className="mt-9 flex flex-wrap gap-4">
              <Link
                to="/register"
                className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-6 py-3.5 font-semibold text-white shadow-lg shadow-blue-900/40 hover:bg-blue-500"
              >
                Get Started <ArrowRight size={19} />
              </Link>
              <a
                href="#about"
                className="rounded-lg border border-slate-500 px-6 py-3.5 font-semibold text-white hover:bg-white/10"
              >
                Learn More
              </a>
            </div>

            <div className="mt-10 flex flex-wrap gap-6 text-sm text-slate-300">
              <span className="flex items-center gap-2">
                <CheckCircle2 size={17} className="text-green-400" />
                Student-focused
              </span>
              <span className="flex items-center gap-2">
                <CheckCircle2 size={17} className="text-green-400" />
                Career opportunities
              </span>
            </div>
          </div>

          {/* Dashboard preview */}
          <div className="relative mx-auto w-full max-w-lg">
            <div className="rounded-2xl border border-white/10 bg-white p-5 shadow-2xl sm:p-7">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-500">Student Dashboard</p>
                  <h3 className="mt-1 text-xl font-bold text-slate-900">
                    Welcome Back!
                  </h3>
                </div>
                <div className="rounded-xl bg-blue-100 p-3 text-blue-700">
                  <GraduationCap size={27} />
                </div>
              </div>

              <div className="mt-7 grid grid-cols-2 gap-4">
                <div className="rounded-xl bg-blue-50 p-4">
                  <BriefcaseBusiness className="text-blue-700" size={23} />
                  <p className="mt-3 text-2xl font-bold text-slate-900">12</p>
                  <p className="mt-1 text-xs text-slate-500">Available Jobs</p>
                </div>
                <div className="rounded-xl bg-green-50 p-4">
                  <FileCheck className="text-green-700" size={23} />
                  <p className="mt-3 text-2xl font-bold text-slate-900">05</p>
                  <p className="mt-1 text-xs text-slate-500">Applications</p>
                </div>
              </div>

              <div className="mt-6">
                <div className="mb-3 flex items-center justify-between">
                  <h4 className="font-semibold text-slate-800">Recent Opportunities</h4>
                  <span className="text-xs font-semibold text-blue-700">Explore</span>
                </div>

                {[
                  ["Frontend Developer", "ABC Technologies", "Full Time"],
                  ["Junior PHP Developer", "Digital Solutions", "Internship"],
                  ["React Developer", "Tech Innovations", "Full Time"],
                ].map((job) => (
                  <div
                    key={job[0]}
                    className="mb-3 flex items-center justify-between rounded-xl border border-slate-100 p-3"
                  >
                    <div>
                      <p className="text-sm font-semibold text-slate-800">{job[0]}</p>
                      <p className="mt-1 text-xs text-slate-500">{job[1]}</p>
                    </div>
                    <span className="rounded-md bg-blue-50 px-2 py-1 text-[10px] font-semibold text-blue-700">
                      {job[2]}
                    </span>
                  </div>
                ))}
              </div>

              <div className="mt-5 flex items-center gap-3 rounded-xl bg-slate-900 p-4 text-white">
                <Trophy className="text-yellow-400" size={27} />
                <div>
                  <p className="text-sm font-semibold">Your future starts today</p>
                  <p className="mt-1 text-xs text-slate-300">Build your career with confidence.</p>
                </div>
              </div>
            </div>
            <div className="absolute -bottom-5 -left-5 -z-10 h-full w-full rounded-2xl bg-blue-600/30" />
          </div>
        </div>
      </section>

      {/* Statistics */}
      <section className="border-b border-slate-100 bg-white py-10">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-8 px-5 text-center md:grid-cols-4 lg:px-8">
          {[
            [Users, "Students", "Career-ready talent"],
            [Building2, "Colleges", "Academic institutions"],
            [BriefcaseBusiness, "Companies", "Hiring partners"],
            [Trophy, "Placements", "Career achievements"],
          ].map(([Icon, title, subtitle]) => (
            <div key={title}>
              <Icon size={27} className="mx-auto text-blue-700" />
              <h3 className="mt-3 font-bold text-slate-900">{title}</h3>
              <p className="mt-1 text-xs text-slate-500">{subtitle}</p>
            </div>
          ))}
        </div>
      </section>

      {/* About */}
      <section id="about" className="bg-slate-50 py-20">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 lg:grid-cols-2 lg:px-8">
          <div>
            <p className="text-sm font-bold uppercase tracking-widest text-blue-700">
              About Our Platform
            </p>
            <h2 className="mt-4 text-3xl font-bold leading-tight text-slate-900 sm:text-4xl">
              Making the connection between education and employment easier.
            </h2>
            <p className="mt-6 leading-8 text-slate-600">
              CampusConnect is a student placement management platform that
              helps colleges organize recruitment activities and helps students
              discover career opportunities.
            </p>
            <p className="mt-4 leading-8 text-slate-600">
              From student registration and company management to job
              applications, interviews and placement reports, everything can
              be managed through one organized platform.
            </p>
            <Link
              to="/register"
              className="mt-7 inline-flex items-center gap-2 font-semibold text-blue-700 hover:text-blue-900"
            >
              Join the platform <ChevronRight size={19} />
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="rounded-2xl bg-blue-700 p-7 text-white">
              <GraduationCap size={35} />
              <h3 className="mt-6 text-lg font-bold">For Students</h3>
              <p className="mt-2 text-sm leading-6 text-blue-100">
                Build profiles and find suitable career opportunities.
              </p>
            </div>
            <div className="mt-8 rounded-2xl bg-white p-7 shadow-sm">
              <Building2 size={35} className="text-blue-700" />
              <h3 className="mt-6 text-lg font-bold text-slate-900">For Colleges</h3>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                Manage students and organize recruitment activities.
              </p>
            </div>
            <div className="rounded-2xl bg-white p-7 shadow-sm">
              <BriefcaseBusiness size={35} className="text-blue-700" />
              <h3 className="mt-6 text-lg font-bold text-slate-900">For Companies</h3>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                Connect with qualified students and fresh graduates.
              </p>
            </div>
            <div className="mt-8 rounded-2xl bg-slate-900 p-7 text-white">
              <ChartNoAxesCombined size={35} className="text-blue-400" />
              <h3 className="mt-6 text-lg font-bold">For Management</h3>
              <p className="mt-2 text-sm leading-6 text-slate-300">
                Track recruitment progress and placement outcomes.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-20">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <div className="mx-auto mb-12 max-w-2xl text-center">
            <p className="text-sm font-bold uppercase tracking-widest text-blue-700">
              Platform Features
            </p>
            <h2 className="mt-4 text-3xl font-bold text-slate-900 sm:text-4xl">
              Everything You Need in One Place
            </h2>
            <p className="mt-4 leading-7 text-slate-500">
              A complete platform to simplify student recruitment and placement management.
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((feature) => {
              const Icon = feature.icon;
              return (
                <div
                  key={feature.title}
                  className="rounded-2xl border border-slate-200 bg-white p-7 transition hover:-translate-y-1 hover:border-blue-200 hover:shadow-lg"
                >
                  <div className="inline-flex rounded-xl bg-blue-50 p-3 text-blue-700">
                    <Icon size={27} />
                  </div>
                  <h3 className="mt-5 text-lg font-bold text-slate-900">
                    {feature.title}
                  </h3>
                  <p className="mt-3 text-sm leading-7 text-slate-500">
                    {feature.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="bg-slate-950 py-20 text-white">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <div className="mx-auto mb-14 max-w-2xl text-center">
            <p className="text-sm font-bold uppercase tracking-widest text-blue-400">
              Simple Process
            </p>
            <h2 className="mt-4 text-3xl font-bold sm:text-4xl">
              How It Works
            </h2>
            <p className="mt-4 leading-7 text-slate-400">
              Four simple steps to move from student registration to career opportunities.
            </p>
          </div>

          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((step) => (
              <div key={step.number} className="relative rounded-2xl border border-slate-800 bg-slate-900 p-7">
                <span className="text-4xl font-bold text-blue-500">{step.number}</span>
                <h3 className="mt-6 text-lg font-bold">{step.title}</h3>
                <p className="mt-3 text-sm leading-7 text-slate-400">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-blue-700 py-16">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-7 px-5 text-center md:flex-row md:text-left lg:px-8">
          <div>
            <h2 className="text-3xl font-bold text-white">
              Ready to Start Your Career Journey?
            </h2>
            <p className="mt-3 text-blue-100">
              Create your student account and explore new opportunities.
            </p>
          </div>
          <Link
            to="/register"
            className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-white px-6 py-3.5 font-bold text-blue-700 hover:bg-blue-50"
          >
            Register Now <ArrowRight size={19} />
          </Link>
        </div>
      </section>

      {/* Contact and footer */}
      <footer id="contact" className="bg-slate-950 text-slate-300">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 md:grid-cols-2 lg:grid-cols-4 lg:px-8">
          <div className="lg:col-span-2">
            <div className="flex items-center gap-2 text-white">
              <GraduationCap size={30} className="text-blue-400" />
              <span className="text-xl font-bold">
                Campus<span className="text-blue-400">Connect</span>
              </span>
            </div>
            <p className="mt-5 max-w-md text-sm leading-7 text-slate-400">
              Connecting students, colleges and companies through a smarter
              student placement management platform.
            </p>
          </div>

          <div>
            <h3 className="font-bold text-white">Quick Links</h3>
            <div className="mt-5 flex flex-col gap-3 text-sm">
              <a href="#home" className="hover:text-white">Home</a>
              <a href="#about" className="hover:text-white">About Us</a>
              <a href="#features" className="hover:text-white">Features</a>
              <Link to="/login" className="hover:text-white">Login</Link>
              <Link to="/register" className="hover:text-white">Register</Link>
            </div>
          </div>

          <div>
            <h3 className="font-bold text-white">Contact</h3>
            <div className="mt-5 flex flex-col gap-4 text-sm text-slate-400">
              <p className="flex items-center gap-3">
                <Mail size={17} className="text-blue-400" />
                support@campusconnect.com
              </p>
              <p className="flex items-center gap-3">
                <Phone size={17} className="text-blue-400" />
                +977-XXXXXXXXXX
              </p>
              <p className="flex items-center gap-3">
                <MapPin size={17} className="text-blue-400" />
                Nepal
              </p>
            </div>
          </div>
        </div>

        <div className="border-t border-slate-800 px-5 py-6 text-center text-xs text-slate-500">
          © {new Date().getFullYear()} CampusConnect. All rights reserved.
        </div>
      </footer>
    </div>
  );
}

export default Home;
