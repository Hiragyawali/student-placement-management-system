
import { useEffect, useRef, useState } from "react";
import {
  UserRound,
  GraduationCap,
  Building2,
  Mail,
  Phone,
  CalendarDays,
  BookOpen,
  Hash,
  Award,
  BriefcaseBusiness,
  LoaderCircle,
  AlertCircle,
  FileText,
  Upload,
  CheckCircle2,
  RefreshCw,
} from "lucide-react";

import {
  getStudentProfile,
  uploadStudentCV,
} from "../../services/studentPortalService";

function Profile() {
  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [selectedCV, setSelectedCV] = useState(null);
  const [uploadingCV, setUploadingCV] = useState(false);
  const [cvMessage, setCvMessage] = useState("");
  const [cvError, setCvError] = useState("");

  const fileInputRef = useRef(null);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        setLoading(true);
        setError("");

        const result = await getStudentProfile();

        if (!result.success) {
          throw new Error(result.message || "Unable to load profile.");
        }

        const data = result.data || result;

        if (!data.student) {
          throw new Error("Student information was not found.");
        }

        setStudent(data.student);
      } catch (err) {
        setError(
          err.response?.data?.message ||
            err.message ||
            "Unable to load student profile."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  const formatDate = (date) => {
    if (!date) return "Not provided";

    return new Date(`${String(date).slice(0, 10)}T00:00:00`).toLocaleDateString(
      undefined,
      {
        day: "numeric",
        month: "long",
        year: "numeric",
      }
    );
  };

  const formatFileSize = (bytes) => {
    if (!bytes) return "Unknown size";

    return `${(Number(bytes) / (1024 * 1024)).toFixed(2)} MB`;
  };

const handleCVSelection = (event) => {
  const file = event.target.files?.[0];

  setCvMessage("");
  setCvError("");
  setSelectedCV(null);

  if (!file) return;

  const isPDF = file.name.toLowerCase().trim().endsWith(".pdf");

  if (!isPDF) {
    setCvError("Please select a PDF file.");
    event.target.value = "";
    return;
  }

  if (file.size > 5 * 1024 * 1024) {
    setCvError("CV file must be smaller than 5 MB.");
    event.target.value = "";
    return;
  }

  setSelectedCV(file);
};

  const handleCVUpload = async () => {
    if (!selectedCV) {
      setCvError("Please select a PDF file first.");
      return;
    }

    try {
      setUploadingCV(true);
      setCvError("");
      setCvMessage("");

      const result = await uploadStudentCV(selectedCV);

      if (!result.success) {
        throw new Error(result.message || "CV upload failed.");
      }

      setStudent((previous) => ({
        ...previous,
        cv_original_name:
          result.data?.original_name || selectedCV.name,
        cv_file_size:
          result.data?.file_size || selectedCV.size,
        cv_uploaded_at:
          result.data?.uploaded_at || new Date().toISOString(),
      }));

      setSelectedCV(null);
      setCvMessage("Your CV has been uploaded successfully.");

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    } catch (err) {
      setCvError(
        err.response?.data?.message ||
          err.message ||
          "Unable to upload CV. Please try again."
      );
    } finally {
      setUploadingCV(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-80 items-center justify-center">
        <LoaderCircle size={36} className="animate-spin text-blue-600" />
      </div>
    );
  }

  if (error || !student) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-8 text-center">
        <AlertCircle size={36} className="mx-auto text-red-500" />
        <h2 className="mt-3 font-semibold text-gray-900">
          Unable to load profile
        </h2>
        <p className="mt-2 text-sm text-red-600">
          {error || "Student profile not found."}
        </p>
      </div>
    );
  }

  const academicStatusColors = {
    "Currently Studying": "bg-blue-50 text-blue-700",
    Graduated: "bg-purple-50 text-purple-700",
    Discontinued: "bg-gray-100 text-gray-700",
  };

  const placementStatusColors = {
    Eligible: "bg-green-50 text-green-700",
    "Not Eligible": "bg-red-50 text-red-700",
    Placed: "bg-purple-50 text-purple-700",
    Inactive: "bg-gray-100 text-gray-700",
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      {/* Page Heading */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">My Profile</h1>
        <p className="mt-1 text-sm text-gray-500">
          View your personal, academic and placement information.
        </p>
      </div>

      {/* Profile Header */}
      <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
        <div className="h-28 bg-gradient-to-r from-blue-700 to-indigo-600" />

        <div className="px-6 pb-6 sm:px-8">
          <div className="-mt-12 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="flex items-end gap-4">
              <div className="flex h-24 w-24 items-center justify-center rounded-2xl border-4 border-white bg-blue-50 text-blue-600 shadow-sm">
                <UserRound size={42} />
              </div>

              <div className="pb-1">
                <h2 className="text-xl font-bold text-gray-900">
                  {student.full_name}
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  {student.student_id}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 sm:pb-2">
              <span
                className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                  academicStatusColors[student.academic_status] ||
                  "bg-gray-100 text-gray-700"
                }`}
              >
                {student.academic_status}
              </span>

              <span
                className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                  placementStatusColors[student.placement_status] ||
                  "bg-gray-100 text-gray-700"
                }`}
              >
                {student.placement_status}
              </span>
            </div>
          </div>

          <div className="mt-6 grid gap-3 border-t border-gray-100 pt-5 sm:grid-cols-2">
            <Info icon={Mail} label="Email Address" value={student.email} />
            <Info icon={Phone} label="Phone Number" value={student.phone} />
            <Info icon={Building2} label="College" value={student.college_name} />
            <Info icon={Hash} label="College Code" value={student.college_code} />
          </div>
        </div>
      </div>

      {/* CV Section */}
      <Section icon={FileText} title="My CV / Resume">
        <div className="space-y-5">
          {student.cv_original_name ? (
            <div className="flex flex-col gap-4 rounded-xl border border-green-200 bg-green-50 p-4 sm:flex-row sm:items-center">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white text-green-600">
                <FileText size={25} />
              </div>

              <div className="min-w-0 flex-1">
                <p className="break-all text-sm font-semibold text-gray-900">
                  {student.cv_original_name}
                </p>
                <p className="mt-1 text-xs text-gray-500">
                  {formatFileSize(student.cv_file_size)} · Uploaded{" "}
                  {formatDate(student.cv_uploaded_at)}
                </p>
                <p className="mt-2 flex items-center gap-1 text-xs font-medium text-green-700">
                  <CheckCircle2 size={14} />
                  CV uploaded
                </p>
              </div>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-green-300 bg-white px-4 py-2.5 text-sm font-semibold text-green-700 transition hover:bg-green-100"
              >
                <RefreshCw size={16} />
                Replace CV
              </button>
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-blue-300 bg-blue-50/50 p-6 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-blue-100 text-blue-600">
                <Upload size={26} />
              </div>

              <h3 className="mt-3 font-semibold text-gray-900">
                Upload your CV
              </h3>

              <p className="mt-1 text-sm text-gray-500">
                Upload your latest resume to apply for placement opportunities.
              </p>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="mt-4 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
              >
                <Upload size={17} />
                Choose PDF
              </button>
            </div>
          )}

          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,application/pdf"
            onChange={handleCVSelection}
            className="hidden"
          />

          {selectedCV && (
            <div className="rounded-lg border border-blue-200 bg-blue-50 p-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex min-w-0 items-center gap-3">
                  <FileText className="shrink-0 text-blue-600" size={22} />
                  <div className="min-w-0">
                    <p className="break-all text-sm font-semibold text-gray-800">
                      {selectedCV.name}
                    </p>
                    <p className="text-xs text-gray-500">
                      {formatFileSize(selectedCV.size)}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleCVUpload}
                  disabled={uploadingCV}
                  className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {uploadingCV ? (
                    <>
                      <LoaderCircle size={17} className="animate-spin" />
                      Uploading...
                    </>
                  ) : (
                    <>
                      <Upload size={17} />
                      Upload CV
                    </>
                  )}
                </button>
              </div>
            </div>
          )}

          {cvMessage && (
            <p className="flex items-center gap-2 rounded-lg bg-green-50 p-3 text-sm text-green-700">
              <CheckCircle2 size={17} />
              {cvMessage}
            </p>
          )}

          {cvError && (
            <p className="flex items-center gap-2 rounded-lg bg-red-50 p-3 text-sm text-red-600">
              <AlertCircle size={17} />
              {cvError}
            </p>
          )}

          <p className="text-xs leading-5 text-gray-500">
            Accepted format: PDF only. Maximum file size: 5 MB.
            You can replace your CV whenever you need to.
          </p>
        </div>
      </Section>

      {/* Academic Information */}
      <Section icon={GraduationCap} title="Academic Information">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <Info icon={BookOpen} label="Course" value={student.course} />
          <Info icon={Building2} label="Department" value={student.department} />
          <Info icon={CalendarDays} label="Current Semester" value={student.semester} />
          <Info icon={Hash} label="Section" value={student.section} />
          <Info icon={CalendarDays} label="Admission Year" value={student.admission_year} />
          <Info icon={CalendarDays} label="Graduation Year" value={student.graduation_year} />
          <Info
            icon={Award}
            label="CGPA"
            value={student.cgpa != null ? Number(student.cgpa).toFixed(2) : null}
          />
          <Info
            icon={CalendarDays}
            label="Date of Birth"
            value={formatDate(student.date_of_birth)}
          />
          <Info icon={UserRound} label="Gender" value={student.gender} />
        </div>
      </Section>

      {/* Placement Information */}
      <Section icon={BriefcaseBusiness} title="Placement Information">
        <div className="grid gap-5 sm:grid-cols-2">
          <Info
            icon={GraduationCap}
            label="Academic Status"
            value={student.academic_status}
          />
          <Info
            icon={BriefcaseBusiness}
            label="Placement Eligibility"
            value={student.placement_status}
          />
        </div>

        <p className="mt-5 rounded-lg bg-blue-50 p-4 text-sm leading-6 text-blue-800">
          Your academic and placement records are maintained by your college.
          Contact your College Admin if any information needs correction.
        </p>
      </Section>
    </div>
  );
}

function Section({ icon: Icon, title, children }) {
  return (
    <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
      <div className="mb-6 flex items-center gap-3">
        <div className="rounded-lg bg-blue-50 p-2 text-blue-600">
          <Icon size={20} />
        </div>
        <h2 className="text-lg font-bold text-gray-900">{title}</h2>
      </div>
      {children}
    </section>
  );
}

function Info({ icon: Icon, label, value }) {
  return (
    <div className="flex min-w-0 items-start gap-3">
      <div className="rounded-lg bg-gray-100 p-2 text-gray-500">
        <Icon size={17} />
      </div>
      <div className="min-w-0">
        <p className="text-xs text-gray-500">{label}</p>
        <p className="mt-1 break-words text-sm font-semibold text-gray-800">
          {value === null || value === undefined || value === ""
            ? "Not provided"
            : value}
        </p>
      </div>
    </div>
  );
}

export default Profile;
