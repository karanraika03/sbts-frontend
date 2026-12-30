
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  UserRound,
  Phone,
  Package,
  IndianRupee,
  CalendarDays,
  FileText,
  HardDrive,
  Loader2,
  Pencil,
} from "lucide-react";
import PageHeader from "../../components/PageHeader";
import { getDataRecoveryById } from "../../services/DataRecoveryService";

export default function ViewDataRecovery() {
  const navigate = useNavigate();
  const { id } = useParams();

  const [record, setRecord] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadDetails = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await getDataRecoveryById(id);

        if (response?.success && response.data) {
          setRecord(response.data);
        } else {
          setError(response?.message || "Data Recovery details nahi mile.");
        }
      } catch (error) {
        console.error("Data Recovery Details Error:", error);
        setError(
          error?.response?.data?.message ||
          "Details load nahi ho paayi."
        );
      } finally {
        setLoading(false);
      }
    };

    loadDetails();
  }, [id]);

  const DetailItem = ({ icon: Icon, label, value }) => (
    <div className="rounded-xl border border-slate-100 bg-slate-50 p-4">
      <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase text-slate-500">
        <Icon size={15} />
        {label}
      </div>
      <p className="break-words text-sm font-semibold text-slate-800">
        {value ?? "-"}
      </p>
    </div>
  );

  const handleEdit = () => {
    if (!record?.id) {
      alert("Record ID nahi mila.");
      return;
    }

    navigate(`/data-recovery/edit/${record.id}`);
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Data Recovery Details"
        subtitle="View data recovery record information"
      />

      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <button
          type="button"
          onClick={() => navigate("/data-recovery")}
          className="mb-5 flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-violet-600"
        >
          <ArrowLeft size={17} />
          Back to List
        </button>

        {loading ? (
          <div className="py-14 text-center">
            <Loader2
              size={30}
              className="mx-auto animate-spin text-violet-600"
            />
            <p className="mt-2 text-sm text-slate-500">
              Loading details...
            </p>
          </div>
        ) : error ? (
          <div className="py-12 text-center">
            <p className="font-semibold text-red-600">{error}</p>
            <button
              type="button"
              onClick={() => navigate("/data-recovery")}
              className="mt-4 rounded-lg bg-violet-600 px-4 py-2 text-sm text-white"
            >
              Back to List
            </button>
          </div>
        ) : record ? (
          <>
            <div className="mb-5 flex items-center gap-3">
              <div className="rounded-xl bg-violet-100 p-3 text-violet-600">
                <HardDrive size={24} />
              </div>

              <div>
                <h2 className="font-bold text-slate-800">
                  Data Recovery #{record.srNo}
                </h2>
                <p className="text-sm text-slate-500">
                  Record ID: {record.id}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <DetailItem
                icon={UserRound}
                label="Customer Name"
                value={record.customer}
              />

              <DetailItem
                icon={Phone}
                label="Mobile Number"
                value={record.mobileNumber}
              />

              <DetailItem
                icon={Package}
                label="Product"
                value={record.product}
              />

              <DetailItem
                icon={IndianRupee}
                label="Estimate Amount"
                value={`₹ ${record.estimateAmount ?? 0}`}
              />

              <DetailItem
                icon={CalendarDays}
                label="Estimate Date"
                value={record.estimateDate}
              />

              <DetailItem
                icon={FileText}
                label="Issue"
                value={record.issue}
              />
            </div>

            <div className="mt-6 flex justify-end">
              <button
                type="button"
                onClick={handleEdit}
                className="flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-violet-700"
              >
                <Pencil size={16} />
                Edit Record
              </button>
            </div>
          </>
        ) : null}
      </div>
    </div>
  );
}
