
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
  Printer,
  MessageCircle,
} from "lucide-react";
import Barcode from "react-barcode";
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

function PreviewRow({ label, value }) {
  return (
    <div className="flex items-start gap-2">
      <span className="w-[92px] shrink-0 font-bold">{label}</span>
      <span className="font-medium">:</span>
      <span className="min-w-0 break-words">{value || "-"}</span>
    </div>
  );
}

export default function UpdateDataRecovery() {
  const navigate = useNavigate();
  const { id } = useParams();

  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState({});
  const [workingNo, setWorkingNo] = useState("");

  const today = new Date().toLocaleDateString("en-GB");

  const formatDateForInput = (date) => {
    if (!date) return "";

    if (typeof date === "string" && date.includes("/")) {
      const [day, month, year] = date.split("/");
      return `${year}-${month}-${day}`;
    }

    return String(date).split("T")[0];
  };

  const formatDate = (date) => {
    if (!date) return "-";

    const parts = date.split("-");
    if (parts.length === 3) {
      return `${parts[2]}/${parts[1]}/${parts[0]}`;
    }

    return date;
  };

  useEffect(() => {
    const loadRecord = async () => {
      try {
        setLoading(true);

        const response = await getDataRecoveryById(id);

        if (response?.success && response.data) {
          const record = response.data;

          setForm({
            customerId: record.customerId || 0,
            customerName: record.customer || record.customerName || "",
            mobileNo: record.mobileNumber || "",
            product: record.product || "",
            issue: record.issue || "",
            estimateAmount: record.estimateAmount ?? "",
            estimateDate: formatDateForInput(record.estimateDate),
          });

          // Existing Data Recovery serial number
          setWorkingNo(record.srNo ?? "");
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

    const updatedValue =
      ["customerName", "product", "issue"].includes(name)
        ? value.toUpperCase()
        : value;

    setForm((prev) => ({
      ...prev,
      [name]: updatedValue,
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
  console.log("API Status:", error?.response?.status);
  console.log("API Response:", error?.response?.data);
  console.log("Request Payload:", payload);

  alert(
    error?.response?.data?.message ||
    error?.response?.data?.title ||
    error?.message ||
    "Update failed"
  );
}finally {
      setSaving(false);
    }
  };

  const amount = Number(form.estimateAmount || 0).toLocaleString("en-IN");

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

      <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">

        {/* LEFT SIDE FORM */}
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
        >
          <div className="mb-5 flex items-center justify-between gap-3">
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

        {/* RIGHT SIDE LIVE PREVIEW */}
        <div className="space-y-2 xl:sticky xl:top-3">

        <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-3 py-2 shadow-sm">
          <div className="flex items-center gap-2 px-1">
            <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500" />
            <p className="text-[10px] font-bold tracking-wider text-slate-500">
              LIVE PREVIEW
            </p>
          </div>

          <div>
            <span className="text-[11px] font-semibold text-slate-500">
              Data Recovery Working No.
            </span>
            <span className="text-xs font-black text-violet-700">
              {workingNo ? `#${workingNo}` : "Not available"}
            </span>
          </div>

          </div>

          

          {/* PRINTED LABEL */}
          <div className="rounded-xl border border-slate-200 bg-white p-3 shadow-sm">
            <div className="mb-2 flex items-center gap-2">
              <Printer size={15} className="text-violet-600" />
              <h3 className="text-xs font-bold text-slate-800">
                Printed Label
              </h3>
            </div>

            <div className="rounded-lg border-2 border-slate-800 p-2 text-[9px] leading-tight text-slate-800">
              <div className="mb-2 flex items-center gap-2">
                <div className="flex h-7 w-7 items-center justify-center rounded-md bg-slate-900 text-[10px] font-bold text-white">
                  SB
                </div>
                <div className="font-extrabold">
                  SHREE BHANU TECHNICAL SOLUTIONS
                </div>
              </div>

              <div className="mb-2 bg-slate-900 py-1 text-center text-[8px] font-bold text-white">
                EXPERTS IN REPAIR AND SERVICE
              </div>

              <div className="space-y-1">
                <PreviewRow label="Working Type" value="DATA RECOVERY" />
                <PreviewRow label="Working No." value={workingNo || "-"} />
                <PreviewRow label="Date" value={today} />
                <PreviewRow label="Customer" value={form.customerName} />
                <PreviewRow label="Contact" value={form.mobileNo} />
                <PreviewRow label="Product" value={form.product} />
                <PreviewRow label="Issue" value={form.issue} />
                <PreviewRow label="Estimate" value={`₹ ${amount}`} />
                <PreviewRow
                  label="Estimate Date"
                  value={formatDate(form.estimateDate)}
                />
              </div>

              <div className="my-2 border-t border-slate-400" />

              <div className="flex items-center justify-center overflow-hidden">
                <Barcode
                  value={`DR${String(workingNo || "PENDING").padStart(8, "0")}`}
                  format="CODE128"
                  width={0.9}
                  height={20}
                  displayValue={true}
                  fontSize={8}
                  margin={0}
                  background="#ffffff"
                  lineColor="#111827"
                />
              </div>

              <div className="mt-2 rounded-full bg-slate-900 py-1 text-center text-[8px] font-bold text-white">
                Shop No. 6, Red Cross Market, Hisar
              </div>
            </div>
          </div>

          {/* WHATSAPP PREVIEW */}
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="flex items-center gap-2 bg-[#176c58] px-3 py-2 text-white">
              <div className="flex h-7 w-7 items-center justify-center rounded-full bg-white text-[10px] font-bold text-[#176c58]">
                SB
              </div>

              <div>
                <p className="text-[11px] font-bold">
                  Shree Bhanu Technical Solutions
                </p>
                <p className="text-[9px] text-emerald-100">
                  Business account
                </p>
              </div>

              <MessageCircle size={16} className="ml-auto" />
            </div>

            <div className="bg-[#e9e5dc] p-2">
              <div className="rounded-lg bg-[#d9fdd3] p-2.5 text-[9px] leading-4 text-slate-700 shadow-sm">
                <p className="mb-1 font-bold">
                  📋 Data Recovery Receipt - Shree Bhanu Technical Solutions
                </p>

                <p>🔢 Working Type: DATA RECOVERY</p>
                <p>🔢 Working No: {workingNo || "-"}</p>
                <p>👤 Customer: {form.customerName || "CUSTOMER NAME"}</p>
                <p>📱 Mobile: {form.mobileNo || "MOBILE NUMBER"}</p>
                <p>📦 Product: {form.product || "PRODUCT"}</p>
                <p className="break-words">
                  🔧 Issue: {form.issue || "ISSUE DETAILS"}
                </p>
                <p>💰 Estimate Amount: ₹{amount}</p>
                <p>📅 Estimate Date: {formatDate(form.estimateDate)}</p>

                <p className="mt-2 border-t border-green-200 pt-1.5 font-medium">
                  Thank you for choosing Shree Bhanu Technical Solutions.
                </p>

                <div className="mt-1 text-right text-[8px] text-slate-500">
                  {today}
                </div>
              </div>
            </div>
          </div>

          <p className="px-1 text-[9px] leading-3 text-slate-400">
            Preview updates automatically as you change form details.
          </p>
        </div>
      </div>
    </div>
  );
}
