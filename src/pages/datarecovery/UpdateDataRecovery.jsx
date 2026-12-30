import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Save,
  RotateCcw,
  UserRound,
  Phone,
  Package,
  IndianRupee,
  CalendarDays,
  FileText,
  Loader2,
} from "lucide-react";
import PageHeader from "../../components/PageHeader";
import {
  getDataRecoveryById,
  updateDataRecovery,
} from "../../services/DataRecoveryService";

const initialForm = {
  customerId: 0,
  customerName: "",
  mobileNo: "",
  product: "",
  issue: "",
  estimateAmount: "",
  estimateDate: "",
};

export default function UpdateDataRecovery() {
  const navigate = useNavigate();
  const { id } = useParams();

  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState({});

  // API date ko input date format mein convert karna
  const formatDateForInput = (date) => {
    if (!date) return "";

    // API response: 31/12/2026
    if (date.includes("/")) {
      const [day, month, year] = date.split("/");
      return `${year}-${month}-${day}`;
    }

    return date.split("T")[0];
  };

  // Get Data Recovery Details
  useEffect(() => {
    const loadRecord = async () => {
      try {
        setLoading(true);

        const response = await getDataRecoveryById(id);

        if (response?.success && response.data) {
          const record = response.data;

          setForm({
            customerId: record.customerId || 0,
            customerName: record.customer || "",
            mobileNo: record.mobileNumber || "",
            product: record.product || "",
            issue: record.issue || "",
            estimateAmount: record.estimateAmount ?? "",
            estimateDate: formatDateForInput(record.estimateDate),
          });
        } else {
          alert(response?.message || "Data Recovery record not found.");
          navigate("/data-recovery");
        }
      } catch (error) {
        console.error("Data Recovery Details Error:", error);

        alert(
          error?.response?.data?.message ||
          "Unable to load Data Recovery record."
        );

        navigate("/data-recovery");
      } finally {
        setLoading(false);
      }
    };

    loadRecord();
  }, [id, navigate]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));

    setErrors((prev) => ({
      ...prev,
      [name]: "",
    }));
  };

  const validate = () => {
    const newErrors = {};

    if (!form.customerName.trim()) {
      newErrors.customerName = "Customer name is required";
    }

    if (!/^[0-9]{10}$/.test(form.mobileNo)) {
      newErrors.mobileNo = "Enter valid 10 digit mobile number";
    }

    if (!form.product.trim()) {
      newErrors.product = "Product is required";
    }

    if (!form.issue.trim()) {
      newErrors.issue = "Issue is required";
    }

    if (
      form.estimateAmount === "" ||
      Number(form.estimateAmount) < 0
    ) {
      newErrors.estimateAmount = "Enter valid estimate amount";
    }

    if (!form.estimateDate) {
      newErrors.estimateDate = "Estimate date is required";
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  // Update Data Recovery API
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validate()) return;

    try {
      setSaving(true);

      const payload = {
        customerId: Number(form.customerId),
        mobileNumber: form.mobileNo,
        product: form.product,
        estimateAmount: Number(form.estimateAmount),
        estimateDate: `${form.estimateDate}T00:00:00`,
        issue: form.issue,
      };

      const response = await updateDataRecovery(id, payload);

      if (response?.success === false) {
        alert(response?.message || "Data Recovery update nahi hua.");
        return;
      }

      alert(response?.message || "Data Recovery updated successfully.");

      navigate("/data-recovery");
    } catch (error) {
      console.error("Data Recovery Update Error:", error);

      alert(
        error?.response?.data?.message ||
        "Unable to update Data Recovery record."
      );
    } finally {
      setSaving(false);
    }
  };

  const inputClass =
    "w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-100";

  if (loading) {
    return (
      <div className="flex items-center justify-center gap-2 p-10 text-sm text-slate-500">
        <Loader2 size={20} className="animate-spin" />
        Loading Data Recovery...
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <PageHeader
        title="Update Data Recovery"
        subtitle="Update customer and recovery details"
      />

      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
      >
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-800">
            Data Recovery Details
          </h2>

          <button
            type="button"
            onClick={() => navigate("/data-recovery")}
            className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-600 hover:bg-slate-50"
          >
            <ArrowLeft size={16} />
            Back to List
          </button>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-sm font-semibold text-slate-700">
              <UserRound size={15} className="mr-1 inline" />
              Customer Name *
            </label>

            <input
              name="customerName"
              value={form.customerName}
              onChange={handleChange}
              className={inputClass}
              placeholder="Enter customer name"
            />

            {errors.customerName && (
              <p className="mt-1 text-xs text-red-500">
                {errors.customerName}
              </p>
            )}
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-semibold text-slate-700">
              <Phone size={15} className="mr-1 inline" />
              Mobile Number *
            </label>

            <input
              name="mobileNo"
              value={form.mobileNo}
              onChange={(e) =>
                handleChange({
                  target: {
                    name: "mobileNo",
                    value: e.target.value.replace(/\D/g, "").slice(0, 10),
                  },
                })
              }
              maxLength={10}
              className={inputClass}
              placeholder="Enter mobile number"
            />

            {errors.mobileNo && (
              <p className="mt-1 text-xs text-red-500">
                {errors.mobileNo}
              </p>
            )}
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-semibold text-slate-700">
              <Package size={15} className="mr-1 inline" />
              Product *
            </label>

            <input
              name="product"
              value={form.product}
              onChange={handleChange}
              className={inputClass}
              placeholder="Enter product"
            />

            {errors.product && (
              <p className="mt-1 text-xs text-red-500">
                {errors.product}
              </p>
            )}
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-semibold text-slate-700">
              <IndianRupee size={15} className="mr-1 inline" />
              Estimate Amount *
            </label>

            <input
              type="number"
              min="0"
              name="estimateAmount"
              value={form.estimateAmount}
              onChange={handleChange}
              className={inputClass}
              placeholder="Enter estimate amount"
            />

            {errors.estimateAmount && (
              <p className="mt-1 text-xs text-red-500">
                {errors.estimateAmount}
              </p>
            )}
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-semibold text-slate-700">
              <CalendarDays size={15} className="mr-1 inline" />
              Estimate Date *
            </label>

            <input
              type="date"
              name="estimateDate"
              value={form.estimateDate}
              onChange={handleChange}
              className={inputClass}
            />

            {errors.estimateDate && (
              <p className="mt-1 text-xs text-red-500">
                {errors.estimateDate}
              </p>
            )}
          </div>

          <div className="md:col-span-2">
            <label className="mb-1.5 block text-sm font-semibold text-slate-700">
              <FileText size={15} className="mr-1 inline" />
              Issue *
            </label>

            <textarea
              name="issue"
              value={form.issue}
              onChange={handleChange}
              rows={3}
              className={inputClass}
              placeholder="Enter issue details"
            />

            {errors.issue && (
              <p className="mt-1 text-xs text-red-500">
                {errors.issue}
              </p>
            )}
          </div>
        </div>

        <div className="mt-6 flex flex-wrap justify-end gap-3 border-t border-slate-100 pt-5">
          <button
            type="button"
            onClick={() => navigate("/data-recovery")}
            disabled={saving}
            className="flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
          >
            <RotateCcw size={16} />
            Cancel
          </button>

          <button
            type="submit"
            disabled={saving}
            className="flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {saving ? (
              <Loader2 size={16} className="animate-spin" />
            ) : (
              <Save size={16} />
            )}
            {saving ? "Updating..." : "Update Data Recovery"}
          </button>
        </div>
      </form>
    </div>
  );
}