
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  User,
  Mail,
  Phone,
  GraduationCap,
  Calendar,
  BookOpen,
  Hash,
  LoaderCircle,
  Pencil,
} from "lucide-react";
import { getStudentDetails } from "../../services/studentService";

export default function StudentDetails() {
  const { id } = useParams();

  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchStudent = async () => {
      try {
        setLoading(true);
        setError("");

        const result = await getStudentDetails(id);

        if (!result.success) {
          throw new Error(
            result.message || "Unable to load student details."
          );
        }

        setStudent(result.data.student);
      } catch (err) {
        setError(
          err.response?.data?.message ||
            err.message ||
            "Unable to load student details."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchStudent();
  }, [id]);

  const statusStyle = (status) => {
    const styles = {
      Eligible: "bg-green-100 text-green-700",
      "Not Eligible": "bg-yellow-100 text-yellow-700",
      Placed: "bg-blue-100 text-blue-700",
      Inactive: "bg-gray-100 text-gray-600",
    };

    return styles[status] || "bg-gray-100 text-gray-600";
  };

  const formatDate = (date) => {
    if (!date || date === "0000-00-00") return "-";

    return new Date(`${date}T00:00:00`).toLocaleDateString();
  };

  const DetailItem = ({ icon: Icon, label, value }) => (
    <div className="flex items-start gap-3">
      <div className="rounded-lg bg-gray-100 p-2 text-gray-600">
        <Icon size={18} />
      </div>

      <div>
        <p className="text-xs text-gray-500">{label}</p>
        <p className="mt-1 font-medium text-gray-800">
          {value || "-"}
        </p>
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center rounded-xl border border-gray-200 bg-white py-20">
        <LoaderCircle
          className="mr-3 animate-spin text-blue-600"
          size={22}
        />
        <span className="text-gray-600">
          Loading student details...
        </span>
      </div>
    );
  }

  if (error || !student) {
    return (
      <div className="space-y-4">
        <Link
          to="/college-admin/students"
          className="inline-flex items-center gap-2 text-sm text-blue-600 hover:underline"
        >
          <ArrowLeft size={17} />
          Back to Students
        </Link>

        <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-red-700">
          {error || "Student not found."}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Back Navigation */}
      <Link
        to="/college-admin/students"
        className="inline-flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-blue-600"
      >
        <ArrowLeft size={18} />
        Back to Students
      </Link>

      {/* Student Header */}
      <div className="rounded-xl border border-gray-200 bg-white p-6">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-blue-50 text-blue-600">
              <User size={32} />
            </div>

            <div>
              <h1 className="text-2xl font-bold text-gray-800">
                {student.full_name}
              </h1>

              <p className="mt-1 text-sm text-gray-500">
                Student ID: {student.student_id}
              </p>

              <span
                className={`mt-3 inline-block rounded-full px-3 py-1 text-xs font-medium ${statusStyle(
                  student.status
                )}`}
              >
                {student.status}
              </span>
            </div>
          </div>

          <Link
            to={`/college-admin/students/${student.id}/edit`}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-200 px-4 py-2.5 text-gray-700 hover:bg-gray-50"
          >
            <Pencil size={16} />
            Edit Student
          </Link>
        </div>
      </div>

      {/* Personal Information */}
      <div className="rounded-xl border border-gray-200 bg-white p-6">
        <h2 className="mb-6 text-lg font-semibold text-gray-800">
          Personal Information
        </h2>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          <DetailItem
            icon={Mail}
            label="Email Address"
            value={student.email}
          />

          <DetailItem
            icon={Phone}
            label="Phone Number"
            value={student.phone}
          />

          <DetailItem
            icon={Calendar}
            label="Date of Birth"
            value={formatDate(student.date_of_birth)}
          />

          <DetailItem
            icon={User}
            label="Gender"
            value={student.gender}
          />
        </div>
      </div>

      {/* Academic Information */}
      <div className="rounded-xl border border-gray-200 bg-white p-6">
        <h2 className="mb-6 text-lg font-semibold text-gray-800">
          Academic Information
        </h2>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          <DetailItem
            icon={Hash}
            label="Student ID"
            value={student.student_id}
          />

          <DetailItem
            icon={BookOpen}
            label="Department"
            value={student.department}
          />

          <DetailItem
            icon={GraduationCap}
            label="Course"
            value={student.course}
          />

          <DetailItem
            icon={Calendar}
            label="Admission Year"
            value={student.admission_year}
          />

          <DetailItem
            icon={Calendar}
            label="Graduation Year"
            value={student.graduation_year}
          />

          <DetailItem
            icon={BookOpen}
            label="Semester"
            value={student.semester}
          />

          <DetailItem
            icon={BookOpen}
            label="Section"
            value={student.section}
          />

          <DetailItem
            icon={GraduationCap}
            label="CGPA"
            value={student.cgpa}
          />

          <DetailItem
            icon={GraduationCap}
            label="Academic Status"
            value={student.academic_status}
          />

          <DetailItem
            icon={User}
            label="Placement Status"
            value={student.status}
          />
        </div>
      </div>

      {/* Record Information */}
      <div className="rounded-xl border border-gray-200 bg-white p-6">
        <h2 className="mb-4 text-lg font-semibold text-gray-800">
          Record Information
        </h2>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <p className="text-xs text-gray-500">Created At</p>
            <p className="mt-1 text-sm text-gray-700">
              {student.created_at
                ? new Date(student.created_at).toLocaleString()
                : "-"}
            </p>
          </div>

          <div>
            <p className="text-xs text-gray-500">Last Updated</p>
            <p className="mt-1 text-sm text-gray-700">
              {student.updated_at
                ? new Date(student.updated_at).toLocaleString()
                : "-"}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
