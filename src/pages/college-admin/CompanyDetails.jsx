
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Pencil } from "lucide-react";
import { getCompanyDetails } from "../../services/companyService";

function CompanyDetails() {
  const { id } = useParams();
  const [company, setCompany] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchCompany = async () => {
      try {
        const response = await getCompanyDetails(id);

        if (response.success) {
          setCompany(response.data.company);
        } else {
          setError(response.message || "Company not found.");
        }
      } catch (err) {
        setError(err.response?.data?.message || "Failed to load company.");
      } finally {
        setLoading(false);
      }
    };

    fetchCompany();
  }, [id]);

  if (loading) {
    return <div className="p-6">Loading company...</div>;
  }

  if (error || !company) {
    return <div className="p-6 text-red-600">{error || "Company not found."}</div>;
  }

  const fields = [
    ["Industry", company.industry],
    ["Website", company.website],
    ["Email", company.email],
    ["Phone", company.phone],
    ["Address", company.address],
    ["City", company.city],
    ["Country", company.country],
    ["Description", company.description],
    ["Created At", company.created_at],
  ];

  return (
    <div className="p-6">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            to="/college-admin/companies"
            className="mb-3 flex items-center gap-2 text-sm text-gray-500 hover:text-blue-600"
          >
            <ArrowLeft size={16} /> Back to Companies
          </Link>

          <h1 className="text-2xl font-bold text-gray-800">
            {company.name}
          </h1>
          <p className="mt-1 text-sm text-gray-500">Company details</p>
        </div>

        <Link
          to={`/college-admin/companies/${id}/edit`}
          className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
        >
          <Pencil size={16} /> Edit Company
        </Link>
      </div>

      <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-800">
            Company Information
          </h2>

          <span
            className={`rounded-full px-3 py-1 text-sm font-medium ${
              company.status === "Active"
                ? "bg-green-100 text-green-700"
                : "bg-gray-100 text-gray-600"
            }`}
          >
            {company.status}
          </span>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {fields.map(([label, value]) => (
            <div key={label}>
              <p className="mb-1 text-sm text-gray-500">{label}</p>
              <p className="break-words font-medium text-gray-800">
                {value || "—"}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default CompanyDetails;
