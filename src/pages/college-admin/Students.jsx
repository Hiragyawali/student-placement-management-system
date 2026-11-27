
import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  Search,
  Users,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  Plus,
  Eye,
} from "lucide-react";
import { getStudents } from "../../services/studentService";

export default function Students() {
  const location = useLocation();

  const [students, setStudents] = useState([]);
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: 10,
    total_pages: 0,
  });

  const [search, setSearch] = useState("");
  const [academicStatus, setAcademicStatus] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchStudents = async (
    page = 1,
    searchValue = search,
    academicStatusValue = academicStatus
  ) => {
    try {
      setLoading(true);
      setError("");

      const result = await getStudents({
        page,
        limit: 10,
        search: searchValue,
        academic_status: academicStatusValue,
      });

      if (!result.success) {
        throw new Error(result.message || "Unable to load students.");
      }

      setStudents(result.data.students || []);
      setPagination(result.data.pagination);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to load students."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents(1, "", "");
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchStudents(1, search, academicStatus);
  };

  const handleAcademicStatusChange = (value) => {
    setAcademicStatus(value);
    fetchStudents(1, search, value);
  };

  const statusStyle = (status) => {
    const styles = {
      Eligible: "bg-green-100 text-green-700",
      "Not Eligible": "bg-yellow-100 text-yellow-700",
      Placed: "bg-blue-100 text-blue-700",
      Inactive: "bg-gray-100 text-gray-600",
    };

    return styles[status] || "bg-gray-100 text-gray-600";
  };

  const academicStatusStyle = (status) => {
    const styles = {
      "Currently Studying": "bg-blue-100 text-blue-700",
      Graduated: "bg-purple-100 text-purple-700",
      Discontinued: "bg-gray-100 text-gray-600",
    };

    return styles[status] || "bg-gray-100 text-gray-600";
  };

  return (
    <div className="space-y-6">
      {/* Success Message */}
      {location.state?.message && (
        <div className="rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-700">
          {location.state.message}
        </div>
      )}

      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">
            Students
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Manage and view students registered in your college.
          </p>
        </div>

        <div className="flex gap-3">
          <button
            onClick={() => fetchStudents(pagination.page)}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-gray-700 hover:bg-gray-50 disabled:opacity-50"
          >
            <RefreshCw size={16} />
            Refresh
          </button>

          <Link
            to="/college-admin/students/add"
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-white hover:bg-blue-700"
          >
            <Plus size={18} />
            Add Student
          </Link>
        </div>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Total Students</p>
              <h2 className="mt-2 text-2xl font-bold text-gray-800">
                {pagination.total}
              </h2>
            </div>

            <div className="rounded-lg bg-blue-50 p-3 text-blue-600">
              <Users size={23} />
            </div>
          </div>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="rounded-xl border border-gray-200 bg-white p-5">
        <form
          onSubmit={handleSearch}
          className="flex flex-col gap-3 lg:flex-row"
        >
          <div className="relative flex-1">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, email or student ID..."
              className="w-full rounded-lg border border-gray-200 py-2.5 pl-10 pr-4 outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <select
            value={academicStatus}
            onChange={(e) =>
              handleAcademicStatusChange(e.target.value)
            }
            className="rounded-lg border border-gray-200 px-4 py-2.5 text-gray-700 outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">All Academic Statuses</option>
            <option value="Currently Studying">
              Currently Studying
            </option>
            <option value="Graduated">Graduated</option>
            <option value="Discontinued">Discontinued</option>
          </select>

          <button
            type="submit"
            disabled={loading}
            className="rounded-lg bg-blue-600 px-6 py-2.5 text-white hover:bg-blue-700 disabled:opacity-50"
          >
            Search
          </button>
        </form>
      </div>

      {/* Students Table */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
        {error && (
          <div className="m-5 rounded-lg bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 text-gray-600">
              <tr>
                <th className="px-5 py-4 font-semibold">Student</th>
                <th className="px-5 py-4 font-semibold">Student ID</th>
                <th className="px-5 py-4 font-semibold">Course</th>
                <th className="px-5 py-4 font-semibold">Department</th>
                <th className="px-5 py-4 font-semibold">Graduation</th>
                <th className="px-5 py-4 font-semibold">CGPA</th>
                <th className="px-5 py-4 font-semibold">Academic Status</th>
                <th className="px-5 py-4 font-semibold">Placement Status</th>
                <th className="px-5 py-4 font-semibold">Action</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td
                    colSpan="9"
                    className="px-5 py-12 text-center text-gray-500"
                  >
                    Loading students...
                  </td>
                </tr>
              ) : students.length === 0 ? (
                <tr>
                  <td colSpan="9" className="px-5 py-12 text-center">
                    <Users
                      className="mx-auto mb-3 text-gray-300"
                      size={35}
                    />

                    <p className="font-medium text-gray-700">
                      No students found
                    </p>

                    <p className="mt-1 text-gray-500">
                      Add your first student to get started.
                    </p>

                    <Link
                      to="/college-admin/students/add"
                      className="mt-4 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
                    >
                      <Plus size={16} />
                      Add Student
                    </Link>
                  </td>
                </tr>
              ) : (
                students.map((student) => (
                  <tr key={student.id} className="hover:bg-gray-50">
                    <td className="px-5 py-4">
                      <Link
                        to={`/college-admin/students/${student.id}`}
                        className="font-medium text-blue-600 hover:text-blue-800 hover:underline"
                      >
                        {student.full_name}
                      </Link>

                      <p className="mt-1 text-xs text-gray-500">
                        {student.email}
                      </p>
                    </td>

                    <td className="px-5 py-4 text-gray-700">
                      {student.student_id}
                    </td>

                    <td className="px-5 py-4 text-gray-700">
                      {student.course || "-"}
                    </td>

                    <td className="px-5 py-4 text-gray-700">
                      {student.department || "-"}
                    </td>

                    <td className="px-5 py-4 text-gray-700">
                      {student.graduation_year || "-"}
                    </td>

                    <td className="px-5 py-4 text-gray-700">
                      {student.cgpa ?? "-"}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium ${academicStatusStyle(
                          student.academic_status
                        )}`}
                      >
                        {student.academic_status || "-"}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium ${statusStyle(
                          student.status
                        )}`}
                      >
                        {student.status}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <Link
                        to={`/college-admin/students/${student.id}`}
                        title="View student details"
                        className="inline-flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-gray-600 hover:bg-gray-50 hover:text-blue-600"
                      >
                        <Eye size={16} />
                        View
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex flex-col items-center justify-between gap-3 border-t border-gray-100 px-5 py-4 sm:flex-row">
          <p className="text-sm text-gray-500">
            Showing {students.length} of {pagination.total} students
          </p>

          <div className="flex items-center gap-2">
            <button
              onClick={() => fetchStudents(pagination.page - 1)}
              disabled={loading || pagination.page <= 1}
              className="rounded-lg border border-gray-200 p-2 hover:bg-gray-50 disabled:opacity-40"
              aria-label="Previous page"
            >
              <ChevronLeft size={18} />
            </button>

            <span className="text-sm text-gray-600">
              Page {pagination.page} of{" "}
              {Math.max(pagination.total_pages, 1)}
            </span>

            <button
              onClick={() => fetchStudents(pagination.page + 1)}
              disabled={
                loading ||
                pagination.page >= pagination.total_pages
              }
              className="rounded-lg border border-gray-200 p-2 hover:bg-gray-50 disabled:opacity-40"
              aria-label="Next page"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
