
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Save,
  LoaderCircle,
} from "lucide-react";
import {
  getStudentDetails,
  updateStudent,
} from "../../services/studentService";

const initialForm = {
  student_id: "",
  full_name: "",
  email: "",
  phone: "",
  date_of_birth: "",
  gender: "",
  department: "",
  course: "",
  admission_year: "",
  graduation_year: "",
  academic_status: "Currently Studying",
  semester: "",
  section: "",
  cgpa: "",
  status: "Eligible",
};

export default function EditStudent() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchStudent = async () => {
      try {
        setLoading(true);
        setError("");

        const result = await getStudentDetails(id);

        if (!result.success) {
          throw new Error(result.message || "Unable to load student.");
        }

        const student = result.data.student;

        setForm({
          student_id: student.student_id || "",
          full_name: student.full_name || "",
          email: student.email || "",
          phone: student.phone || "",
          date_of_birth:
            student.date_of_birth === "0000-00-00"
              ? ""
              : student.date_of_birth || "",
          gender: student.gender || "",
          department: student.department || "",
          course: student.course || "",
          admission_year: student.admission_year || "",
          graduation_year: student.graduation_year || "",
          academic_status:
            student.academic_status || "Currently Studying",
          semester: student.semester || "",
          section: student.section || "",
          cgpa: student.cgpa ?? "",
          status: student.status || "Eligible",
        });
      } catch (err) {
        setError(
          err.response?.data?.message ||
            err.message ||
            "Unable to load student."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchStudent();
  }, [id]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");

      const result = await updateStudent({
        ...form,
        id: Number(id),
      });

      if (!result.success) {
        throw new Error(result.message || "Unable to update student.");
      }

      navigate(`/college-admin/students/${id}`, {
        state: { message: "Student updated successfully." },
      });
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to update student."
      );
    } finally {
      setSaving(false);
    }
  };

  const renderInput = (
    label,
    name,
    type = "text",
    required = false
  ) => (
    <div>
      <label
        htmlFor={name}
        className="mb-2 block text-sm font-medium text-gray-700"
      >
        {label}
        {required && <span className="text-red-500"> *</span>}
      </label>

      <input
        id={name}
        type={type}
        name={name}
        value={form[name]}
        onChange={handleChange}
        required={required}
        step={name === "cgpa" ? "0.01" : undefined}
        min={
          name === "cgpa"
            ? "0"
            : ["admission_year", "graduation_year"].includes(name)
              ? "1901"
              : undefined
        }
        max={
          name === "cgpa"
            ? "99.99"
            : ["admission_year", "graduation_year"].includes(name)
              ? "2155"
              : undefined
        }
        className="w-full rounded-lg border border-gray-200 px-4 py-2.5 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
      />
    </div>
  );

  const renderSelect = (label, name, options) => (
    <div>
      <label
        htmlFor={name}
        className="mb-2 block text-sm font-medium text-gray-700"
      >
        {label}
      </label>

      <select
        id={name}
        name={name}
        value={form[name]}
        onChange={handleChange}
        className="w-full rounded-lg border border-gray-200 bg-white px-4 py-2.5 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
      >
        <option value="">Select {label}</option>

        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </div>
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center rounded-xl border border-gray-200 bg-white py-20">
        <LoaderCircle className="mr-3 animate-spin text-blue-600" size={22} />
        <span className="text-gray-600">
          Loading student information...
        </span>
      </div>
    );
  }

  if (error && !form.student_id) {
    return (
      <div className="space-y-4">
        <Link
          to={`/college-admin/students/${id}`}
          className="inline-flex items-center gap-2 text-sm text-blue-600 hover:underline"
        >
          <ArrowLeft size={17} />
          Back to Student
        </Link>

        <div className="rounded-lg bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      {/* Header */}
      <div>
        <Link
          to={`/college-admin/students/${id}`}
          className="mb-4 inline-flex items-center gap-2 text-sm text-gray-600 hover:text-blue-600"
        >
          <ArrowLeft size={17} />
          Back to Student Details
        </Link>

        <h1 className="text-2xl font-bold text-gray-800">
          Edit Student
        </h1>

        <p className="mt-1 text-sm text-gray-500">
          Update the student's personal and academic information.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {error && (
          <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* Personal Information */}
        <div className="rounded-xl border border-gray-200 bg-white p-6">
          <h2 className="mb-5 text-lg font-semibold text-gray-800">
            Personal Information
          </h2>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            {renderInput("Full Name", "full_name", "text", true)}
            {renderInput("Email Address", "email", "email", true)}
            {renderInput("Phone Number", "phone", "tel")}
            {renderInput("Date of Birth", "date_of_birth", "date")}

            {renderSelect("Gender", "gender", [
              "Male",
              "Female",
              "Other",
            ])}
          </div>
        </div>

        {/* Academic Information */}
        <div className="rounded-xl border border-gray-200 bg-white p-6">
          <h2 className="mb-5 text-lg font-semibold text-gray-800">
            Academic Information
          </h2>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            {renderInput("Student ID", "student_id", "text", true)}
            {renderInput("Department", "department")}
            {renderInput("Course", "course")}

            {renderSelect("Academic Status", "academic_status", [
              "Currently Studying",
              "Graduated",
              "Discontinued",
            ])}

            {renderInput("Admission Year", "admission_year", "number")}
            {renderInput("Graduation Year", "graduation_year", "number")}
            {renderInput("Semester", "semester")}
            {renderInput("Section", "section")}
            {renderInput("CGPA", "cgpa", "number")}
          </div>
        </div>

        {/* Placement Information */}
        <div className="rounded-xl border border-gray-200 bg-white p-6">
          <h2 className="mb-2 text-lg font-semibold text-gray-800">
            Placement Information
          </h2>

          <p className="mb-5 text-sm text-gray-500">
            Placement status is independent of academic status. Graduated
            students can still be eligible for placement.
          </p>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            {renderSelect("Placement Status", "status", [
              "Eligible",
              "Not Eligible",
              "Placed",
              "Inactive",
            ])}
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-col-reverse justify-end gap-3 sm:flex-row">
          <Link
            to={`/college-admin/students/${id}`}
            className="rounded-lg border border-gray-200 px-6 py-2.5 text-center text-gray-700 hover:bg-gray-50"
          >
            Cancel
          </Link>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-6 py-2.5 text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {saving ? (
              <>
                <LoaderCircle size={17} className="animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save size={17} />
                Save Changes
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
