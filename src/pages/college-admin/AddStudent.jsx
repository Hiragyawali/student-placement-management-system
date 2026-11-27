
import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { ArrowLeft, UserPlus, Save } from "lucide-react";
import { createStudent } from "../../services/studentService";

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

export default function AddStudent() {
  const navigate = useNavigate();

  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!form.student_id.trim() || !form.full_name.trim() || !form.email.trim()) {
      setError("Student ID, full name and email are required.");
      return;
    }

    try {
      setLoading(true);

      const result = await createStudent(form);

      if (!result.success) {
        throw new Error(result.message || "Unable to add student.");
      }

      navigate("/college-admin/students", {
        replace: true,
        state: { message: "Student added successfully." },
      });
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

  const inputClass =
    "w-full rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

  const labelClass = "mb-2 block text-sm font-medium text-gray-700";

  const renderInput = (label, name, options = {}) => (
    <div>
      <label htmlFor={name} className={labelClass}>
        {label}
        {options.required && <span className="text-red-500"> *</span>}
      </label>

      <input
        id={name}
        name={name}
        type={options.type || "text"}
        value={form[name]}
        onChange={handleChange}
        placeholder={options.placeholder || ""}
        required={options.required || false}
        min={options.min}
        max={options.max}
        step={options.step}
        className={inputClass}
      />
    </div>
  );

  const renderSelect = (label, name, options) => (
    <div>
      <label htmlFor={name} className={labelClass}>
        {label}
      </label>

      <select
        id={name}
        name={name}
        value={form[name]}
        onChange={handleChange}
        className={inputClass}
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

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex items-center gap-3">
        <Link
          to="/college-admin/students"
          className="rounded-lg border border-gray-200 bg-white p-2.5 text-gray-600 hover:bg-gray-50"
        >
          <ArrowLeft size={19} />
        </Link>

        <div>
          <h1 className="text-2xl font-bold text-gray-800">Add Student</h1>
          <p className="mt-1 text-sm text-gray-500">
            Add a student record to your college.
          </p>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="overflow-hidden rounded-xl border border-gray-200 bg-white"
      >
        {error && (
          <div className="m-6 rounded-lg bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* Personal Information */}
        <div className="border-b border-gray-100 p-6">
          <div className="mb-6 flex items-center gap-3">
            <div className="rounded-lg bg-blue-50 p-2.5 text-blue-600">
              <UserPlus size={20} />
            </div>
            <div>
              <h2 className="font-semibold text-gray-800">
                Personal Information
              </h2>
              <p className="text-xs text-gray-500">
                Enter the student's personal details.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {renderInput("Full Name", "full_name", {
              required: true,
              placeholder: "Enter full name",
            })}

            {renderInput("Email Address", "email", {
              type: "email",
              required: true,
              placeholder: "student@example.com",
            })}

            {renderInput("Phone Number", "phone", {
              type: "tel",
              placeholder: "Enter phone number",
            })}

            {renderInput("Date of Birth", "date_of_birth", {
              type: "date",
            })}

            {renderSelect("Gender", "gender", [
              "Male",
              "Female",
              "Other",
            ])}
          </div>
        </div>

        {/* Academic Information */}
        <div className="border-b border-gray-100 p-6">
          <div className="mb-6">
            <h2 className="font-semibold text-gray-800">
              Academic Information
            </h2>
            <p className="mt-1 text-xs text-gray-500">
              Enter student identification and academic details.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {renderInput("Student ID", "student_id", {
              required: true,
              placeholder: "e.g. BCA-2024-001",
            })}

            {renderInput("Department", "department", {
              placeholder: "e.g. Computer Science",
            })}

            {renderInput("Course / Program", "course", {
              placeholder: "e.g. BCA",
            })}

            {renderSelect("Academic Status", "academic_status", [
              "Currently Studying",
              "Graduated",
              "Discontinued",
            ])}

            {renderInput("Admission Year", "admission_year", {
              type: "number",
              min: 1901,
              max: 2155,
              placeholder: "e.g. 2024",
            })}

            {renderInput("Graduation Year", "graduation_year", {
              type: "number",
              min: 1901,
              max: 2155,
              placeholder: "e.g. 2027",
            })}

            {renderInput("Semester", "semester", {
              placeholder: "e.g. 6th Semester",
            })}

            {renderInput("Section", "section", {
              placeholder: "e.g. A",
            })}

            {renderInput("CGPA", "cgpa", {
              type: "number",
              min: 0,
              max: 99.99,
              step: "0.01",
              placeholder: "e.g. 3.50",
            })}
          </div>
        </div>

        {/* Placement Information */}
        <div className="p-6">
          <h2 className="mb-2 font-semibold text-gray-800">
            Placement Information
          </h2>
          <p className="mb-5 text-xs text-gray-500">
            Academic status and placement status are independent. Graduated
            students can still be eligible for placement opportunities.
          </p>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {renderSelect("Placement Status", "status", [
              "Eligible",
              "Not Eligible",
              "Placed",
              "Inactive",
            ])}
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-col-reverse justify-end gap-3 border-t border-gray-100 bg-gray-50 p-6 sm:flex-row">
          <Link
            to="/college-admin/students"
            className="rounded-lg border border-gray-200 bg-white px-5 py-2.5 text-center text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            Cancel
          </Link>

          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Save size={17} />
            {loading ? "Saving..." : "Save Student"}
          </button>
        </div>
      </form>
    </div>
  );
}
