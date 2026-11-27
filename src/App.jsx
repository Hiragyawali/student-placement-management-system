
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/auth/ProtectedRoute";

import Home from "./pages/public/Home";
import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";

// Super Admin
import SuperAdminLayout from "./layouts/SuperAdminLayout";
import Dashboard from "./pages/super-admin/Dashboard";
import Colleges from "./pages/super-admin/Colleges";
import AddCollege from "./pages/super-admin/AddCollege";
import CollegeDetails from "./pages/super-admin/CollegeDetails";
import EditCollege from "./pages/super-admin/EditCollege";
import CollegeAdmins from "./pages/super-admin/college-admins/CollegeAdmins";
import AddCollegeAdmin from "./pages/super-admin/college-admins/AddCollegeAdmin";
import CollegeAdminDetails from "./pages/super-admin/college-admins/CollegeAdminDetails";
import EditCollegeAdmin from "./pages/super-admin/college-admins/EditCollegeAdmin";

// College Admin
import CollegeAdminLayout from "./layouts/CollegeAdminLayout";
import CollegeAdminDashboard from "./pages/college-admin/Dashboard";

import Students from "./pages/college-admin/Students";
import AddStudent from "./pages/college-admin/AddStudent";
import StudentDetails from "./pages/college-admin/StudentDetails";
import EditStudent from "./pages/college-admin/EditStudent";

import PlacementOfficers from "./pages/college-admin/PlacementOfficers";
import AddPlacementOfficer from "./pages/college-admin/placement-officers/AddPlacementOfficer";
import PlacementOfficerDetails from "./pages/college-admin/placement-officers/PlacementOfficerDetails";
import EditPlacementOfficer from "./pages/college-admin/placement-officers/EditPlacementOfficer";

import Companies from "./pages/college-admin/Companies";
import AddCompany from "./pages/college-admin/AddCompany";
import CompanyDetails from "./pages/college-admin/CompanyDetails";
import EditCompany from "./pages/college-admin/EditCompany";

import CompanyRecruiters from "./pages/college-admin/CompanyRecruiters";
import AddCompanyRecruiter from "./pages/college-admin/company-recruiters/AddCompanyRecruiter";

// Company Recruiter
import CompanyLayout from "./layouts/CompanyLayout";
import CompanyDashboard from "./pages/company/Dashboard";
import AddJob from "./pages/company/jobs/AddJob";
import ManageJobs from "./pages/company/jobs/ManageJobs";
import JobDetails from "./pages/company/jobs/JobDetails";
import EditJob from "./pages/company/jobs/EditJob";

// Student
import StudentJobs from "./pages/student/Jobs";
import StudentLayout from "./layouts/StudentLayout";
import StudentDashboard from "./pages/student/StudentDashboard";
import StudentJobDetails from "./pages/student/JobDetails";
import StudentProfile from "./pages/student/Profile";

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Super Admin Routes */}
          <Route element={<ProtectedRoute allowedRoles={["super_admin"]} />}>
            <Route path="/super-admin" element={<SuperAdminLayout />}>
              <Route index element={<Dashboard />} />

              <Route path="colleges" element={<Colleges />} />
              <Route path="colleges/add" element={<AddCollege />} />
              <Route path="colleges/:id" element={<CollegeDetails />} />
              <Route path="colleges/edit/:id" element={<EditCollege />} />

              <Route path="college-admins" element={<CollegeAdmins />} />
              <Route path="college-admins/add" element={<AddCollegeAdmin />} />
              <Route
                path="college-admins/edit/:id"
                element={<EditCollegeAdmin />}
              />
              <Route
                path="college-admins/:id"
                element={<CollegeAdminDetails />}
              />
            </Route>
          </Route>

          {/* College Admin Routes */}
          <Route element={<ProtectedRoute allowedRoles={["college_admin"]} />}>
            <Route path="/college-admin" element={<CollegeAdminLayout />}>
              <Route index element={<CollegeAdminDashboard />} />

              {/* Students */}
              <Route path="students" element={<Students />} />
              <Route path="students/add" element={<AddStudent />} />
              <Route path="students/:id" element={<StudentDetails />} />
              <Route path="students/:id/edit" element={<EditStudent />} />

              {/* Placement Officers */}
              <Route
                path="placement-officers"
                element={<PlacementOfficers />}
              />
              <Route
                path="placement-officers/add"
                element={<AddPlacementOfficer />}
              />
              <Route
                path="placement-officers/:id"
                element={<PlacementOfficerDetails />}
              />
              <Route
                path="placement-officers/:id/edit"
                element={<EditPlacementOfficer />}
              />

              {/* Companies */}
              <Route path="companies" element={<Companies />} />
              <Route path="companies/add" element={<AddCompany />} />
              <Route path="companies/:id" element={<CompanyDetails />} />
              <Route path="companies/:id/edit" element={<EditCompany />} />

              {/* Company Recruiters */}
              <Route
                path="company-recruiters"
                element={<CompanyRecruiters />}
              />
              <Route
                path="company-recruiters/add"
                element={<AddCompanyRecruiter />}
              />
            </Route>
          </Route>

          {/* Company Recruiter Routes */}
          <Route element={<ProtectedRoute allowedRoles={["company_recruiter"]} />}>
            <Route path="/company" element={<CompanyLayout />}>
              <Route index element={<CompanyDashboard />} />
              <Route path="jobs" element={<ManageJobs />} />
              <Route path="jobs/add" element={<AddJob />} />
              <Route path="jobs/:id/edit" element={<EditJob />} />
              <Route path="jobs/:id" element={<JobDetails />} />
            </Route>
          </Route>

{/* Student Routes */}
<Route element={<ProtectedRoute allowedRoles={["student"]} />}>
  <Route path="/student" element={<StudentLayout />}>
    <Route index element={<StudentDashboard />} />
    <Route path="jobs" element={<StudentJobs />} />
    <Route path="jobs/:id" element={<StudentJobDetails />} />
    <Route path="profile" element={<StudentProfile />} />
  </Route>
</Route>
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
