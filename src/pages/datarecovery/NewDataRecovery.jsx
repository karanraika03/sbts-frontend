import { useState,useEffect,useRef  } from "react";
import { useNavigate } from "react-router-dom";
import Barcode from "react-barcode";
import { getCustomerDropdown, getCustomerByMobile } from "../../services/JobService";
import { createDataRecovery,getDataRecoveryList } from "../../services/DataRecoveryService";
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
  HardDrive,
  MessageCircle,
  Printer,
  ChevronDown,
AlertCircle,
} from "lucide-react";
import PageHeader from "../../components/PageHeader";

const initialForm = {
    customerId: "",
  mobileNo: "",
  customerName: "",
  product: "",
  issue: "",
  estimateAmount: "",
  estimateDate: "",
};

export default function NewDataRecovery() {
  const navigate = useNavigate();
  const [nextWorkingNo, setNextWorkingNo] = useState(1);
const [nextSerialNo] = useState(1);
  const [form, setForm] = useState(initialForm);
  const [customers, setCustomers] = useState([]);
const [customersLoading, setCustomersLoading] = useState(false);
const [customersError, setCustomersError] = useState("");
const [customersRetry, setCustomersRetry] = useState(0);
const [customerDropdownOpen, setCustomerDropdownOpen] = useState(false);
const customerDropdownRef = useRef(null);
const [errors, setErrors] = useState({});
const [saving, setSaving] = useState(false);

  const updateField = (key, value) => {
    setForm((prev) => ({
      ...prev,
      [key]:
        typeof value === "string" &&
        ["customerName", "product", "issue"].includes(key)
          ? value.toUpperCase()
          : value,
    }));

    setErrors((prev) => ({ ...prev, [key]: "" }));
  };

  const validate = () => {
    const newErrors = {};

    if (!form.mobileNo || form.mobileNo.length !== 10) {
      newErrors.mobileNo = "Enter valid 10 digit mobile number";
    }

    if (!form.customerName.trim()) {
      newErrors.customerName = "Customer name is required";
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
      mobileNumber: form.mobileNo,
      customerId: Number(form.customerId),
      product: form.product,
      estimateAmount: Number(form.estimateAmount),
      estimateDate: `${form.estimateDate}T00:00:00`,
      issue: form.issue,
    };

    const response = await createDataRecovery(payload);

    alert(
      response?.msg ||
      response?.message ||
      "Data Recovery saved successfully!"
    );

    navigate("/data-recovery");
  } catch (error) {
    console.error("Data Recovery Save Error:", error);

    alert(
      error?.response?.data?.msg ||
      error?.response?.data?.message ||
      "Data Recovery save nahi hua!"
    );
  } finally {
    setSaving(false);
  }
};

  const handleReset = () => {
    setForm(initialForm);
    setErrors({});
  };

  const formatDate = (date) => {
    if (!date) return "-";

    const [year, month, day] = date.split("-");
    return `${day}/${month}/${year}`;
  };

  const today = new Date().toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

  const amount = Number(form.estimateAmount || 0).toFixed(2);

  const inputClass =
    "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-violet-500 focus:ring-4 focus:ring-violet-50";

  const labelClass =
    "mb-2 block text-sm font-semibold text-slate-700";

  const errorClass = "mt-1.5 text-xs font-medium text-red-500";

  useEffect(() => {
  let active = true;

  const fetchCustomerOptions = async () => {
    setCustomersLoading(true);
    setCustomersError("");

    try {
      const response = await getCustomerDropdown();

      if (!Array.isArray(response)) {
        throw new Error("Customer dropdown response is not an array.");
      }

      const options = response.map(({ id, name }) => ({
        id: String(id),
        name: String(name),
      }));

      if (active) setCustomers(options);
    } catch (error) {
      console.error("Get Customer Dropdown API Error:", error);

      if (active) {
        setCustomers([]);
        setCustomersError(
          error.response?.data?.message ||
          error.response?.data?.title ||
          error.message ||
          "Unable to load customers."
        );
      }
    } finally {
      if (active) setCustomersLoading(false);
    }
  };

  fetchCustomerOptions();

  return () => {
    active = false;
  };
}, [customersRetry]);


useEffect(() => {
  if (form.mobileNo.length !== 10) {
    updateField("customerId", "");
    updateField("customerName", "");
    return;
  }

  let active = true;

  const timer = setTimeout(async () => {
    try {
      const response = await getCustomerByMobile(form.mobileNo);

      if (!active) return;

      if (Array.isArray(response) && response.length > 0) {
        const customer = response[0];

        updateField("customerId", String(customer.id));
        updateField("customerName", customer.name);

        setCustomerDropdownOpen(false);
      } else {
        updateField("customerId", "");
        updateField("customerName", "");
      }
    } catch (error) {
      console.error("Customer By Mobile API Error:", error);

      if (active) {
        updateField("customerId", "");
        updateField("customerName", "");
      }
    }
  }, 400);

  return () => {
    active = false;
    clearTimeout(timer);
  };
}, [form.mobileNo]);

useEffect(() => {
  const fetchNextWorkingNo = async () => {
    try {
      const response = await getDataRecoveryList(10000, 1, "");

      const records = response?.data || [];

      const maxSrNo = records.reduce(
        (max, item) => Math.max(max, Number(item.srNo) || 0),
        0
      );

      setNextWorkingNo(maxSrNo + 1);
    } catch (error) {
      console.error("Working Number Error:", error);
    }
  };

  fetchNextWorkingNo();
}, []);


  return (
    <div className="space-y-6">
      <PageHeader
        title="New Data Recovery"
        subtitle="Create and manage data recovery working"
      />

      <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[minmax(0,1.5fr)_minmax(390px,1fr)]">

        {/* LEFT SIDE FORM */}
        
<form onSubmit={handleSubmit}>
  <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

    <div className="flex items-center gap-4 border-b border-slate-100 bg-gradient-to-r from-violet-600 to-indigo-600 px-6 py-5 text-white">
      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/15">
        <HardDrive size={25} />
      </div>
      <div>
        <h2 className="text-lg font-bold">Data Recovery Details</h2>
        <p className="mt-1 text-xs text-violet-100">
          Enter customer, product and estimate information
        </p>
      </div>
    </div>

    <div className="grid grid-cols-1 gap-5 p-6 md:grid-cols-2">

      {/* Mobile Number */}
      <div>
        <label className={labelClass}>
          Mobile Number <span className="text-red-500">*</span>
        </label>
        <div className="relative">
          <Phone size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="tel"
            value={form.mobileNo}
            maxLength={10}
            placeholder="Enter 10 digit mobile number"
            onChange={(e) =>
              updateField("mobileNo", e.target.value.replace(/\D/g, "").slice(0, 10))
            }
            className={`${inputClass} pl-10`}
          />
        </div>
        {errors.mobileNo && <p className={errorClass}>{errors.mobileNo}</p>}
      </div>

      {/* Customer Name */}
      <div>
  <label className={labelClass}>
    Customer Name <span className="text-red-500">*</span>
  </label>

  <div ref={customerDropdownRef} className="relative">
    <button
      type="button"
      aria-haspopup="listbox"
      aria-expanded={customerDropdownOpen}
      disabled={customersLoading || Boolean(customersError)}
      onClick={() => setCustomerDropdownOpen((prev) => !prev)}
      className={`${inputClass} flex items-center justify-between gap-2 text-left disabled:opacity-60`}
    >
      <span className={form.customerName ? "text-slate-800" : "text-slate-400"}>
        {customersLoading
          ? "Loading customers..."
          : form.customerName || "Select customer"}
      </span>

      <ChevronDown
        size={16}
        className={`shrink-0 transition-transform ${
          customerDropdownOpen ? "rotate-180" : ""
        }`}
      />
    </button>

    {customerDropdownOpen && (
      <div
        role="listbox"
        className="absolute left-0 right-0 top-full z-30 mt-1 max-h-60 overflow-y-auto rounded-xl border border-slate-200 bg-white p-1 shadow-xl"
      >
        <button
          type="button"
          onClick={() => {
            updateField("customerId", "");
            updateField("customerName", "");
            setCustomerDropdownOpen(false);
          }}
          className="block w-full rounded-lg px-3 py-2 text-left text-sm text-slate-500 hover:bg-violet-50"
        >
          Select customer
        </button>

        {customers.map((customer) => (
          <button
            key={customer.id}
            type="button"
            role="option"
            aria-selected={String(form.customerId) === customer.id}
            onClick={() => {
              updateField("customerId", customer.id);
              updateField("customerName", customer.name);
              setCustomerDropdownOpen(false);
            }}
            className={`block w-full rounded-lg px-3 py-2 text-left text-sm hover:bg-violet-50 ${
              String(form.customerId) === customer.id
                ? "bg-violet-50 font-semibold text-violet-700"
                : "text-slate-700"
            }`}
          >
            {customer.name}
          </button>
        ))}
      </div>
    )}
  </div>

  {customersError && (
    <div className="mt-2 flex items-center justify-between text-xs text-red-500">
      <span>{customersError}</span>
      <button
        type="button"
        onClick={() => setCustomersRetry((prev) => prev + 1)}
        className="font-bold text-violet-600"
      >
        Retry
      </button>
    </div>
  )}

  {errors.customerName && (
    <p className={errorClass}>{errors.customerName}</p>
  )}
</div>
      {/* <div>
        <label className={labelClass}>
          Customer Name <span className="text-red-500">*</span>
        </label>
        <div className="relative">
          <UserRound size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={form.customerName}
            placeholder="Enter customer name"
            onChange={(e) => updateField("customerName", e.target.value)}
            className={`${inputClass} pl-10`}
          />
        </div>
        {errors.customerName && <p className={errorClass}>{errors.customerName}</p>}
      </div> */}

      {/* Product */}
      <div>
        <label className={labelClass}>
          Product <span className="text-red-500">*</span>
        </label>
        <div className="relative">
          <Package size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={form.product}
            placeholder="Enter product name"
            onChange={(e) => updateField("product", e.target.value)}
            className={`${inputClass} pl-10`}
          />
        </div>
        {errors.product && <p className={errorClass}>{errors.product}</p>}
      </div>

      {/* Estimate Amount */}
      <div>
        <label className={labelClass}>
          Estimate Amount (₹) <span className="text-red-500">*</span>
        </label>
        <div className="relative">
          <IndianRupee size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="number"
            min="0"
            step="0.01"
            value={form.estimateAmount}
            placeholder="Enter estimate amount"
            onChange={(e) => updateField("estimateAmount", e.target.value)}
            className={`${inputClass} pl-10`}
          />
        </div>
        {errors.estimateAmount && <p className={errorClass}>{errors.estimateAmount}</p>}
      </div>

      {/* Estimate Date */}
      <div>
        <label className={labelClass}>
          Estimate Date <span className="text-red-500">*</span>
        </label>
        <div className="relative">
          <CalendarDays size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="date"
            value={form.estimateDate}
            onChange={(e) => updateField("estimateDate", e.target.value)}
            className={`${inputClass} pl-10`}
          />
        </div>
        {errors.estimateDate && <p className={errorClass}>{errors.estimateDate}</p>}
      </div>

      {/* Issue */}
      <div className="md:col-span-2">
        <label className={labelClass}>
          Issue <span className="text-red-500">*</span>
        </label>
        <div className="relative">
          <FileText size={17} className="absolute left-3.5 top-4 text-slate-400" />
          <textarea
            rows={5}
            value={form.issue}
            placeholder="Describe the data recovery issue..."
            onChange={(e) => updateField("issue", e.target.value)}
            className={`${inputClass} resize-none pl-10`}
          />
        </div>
        {errors.issue && <p className={errorClass}>{errors.issue}</p>}
      </div>
    </div>

    {/* Buttons */}
    <div className="flex flex-wrap justify-end gap-3 border-t border-slate-100 bg-slate-50/70 px-6 py-5">
      <button
        type="button"
        onClick={handleReset}
        className="flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
      >
        <RotateCcw size={17} />
        Reset
      </button>

      <button
        type="button"
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
      >
        <ArrowLeft size={17} />
        Back
      </button>

      <button
        type="submit"
        className="flex items-center gap-2 rounded-xl bg-violet-600 px-7 py-3 text-sm font-bold text-white shadow-lg shadow-violet-200 hover:bg-violet-700"
      >
        <Save size={17} />
        Save Data Recovery
      </button>
    </div>
  </div>
</form>


 
{/* RIGHT SIDE LIVE PREVIEW */}
<div className="space-y-2 xl:sticky xl:top-3">

  {/* Serial Number */}
  <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-3 py-2 shadow-sm">
    
    {/* Heading */}
  <div className="flex items-center gap-2 px-1">
    <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500" />
    <p className="text-[10px] font-bold tracking-wider text-slate-500">
      LIVE PREVIEW
    </p>
  </div>
  
    <div>
    <span className="text-[11px] font-semibold text-slate-500">
      Next Data Recovery
    </span>
    <span className="text-xs font-black text-violet-700">
      #{nextWorkingNo}
    </span>
    </div>

  </div>

  

  {/* Printed Label */}
  <div className="rounded-xl border border-slate-200 bg-white p-3 shadow-sm">

    <div className="mb-2 flex items-center gap-2">
      <Printer size={15} className="text-violet-600" />
      <h3 className="text-xs font-bold text-slate-800">
        Printed Label
      </h3>
    </div>

    <div className="rounded-lg border-2 border-slate-800 p-2 text-[9px] leading-tight text-slate-800">

      {/* Company */}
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

      {/* Details */}
      <div className="space-y-1">
        <PreviewRow label="Working Type" value="DATA RECOVERY" />
        <PreviewRow label="Working No." value={nextSerialNo} />
        <PreviewRow label="Date" value={today} />
        <PreviewRow label="Customer" value={form.customerName || "-"} />
        <PreviewRow label="Contact" value={form.mobileNo || "-"} />
        <PreviewRow label="Product" value={form.product || "-"} />
        <PreviewRow label="Issue" value={form.issue || "-"} />
        <PreviewRow label="Estimate" value={`₹ ${amount}`} />
        <PreviewRow label="Estimate Date" value={formatDate(form.estimateDate)} />
      </div>

      <div className="my-2 border-t border-slate-400" />

      {/* Barcode */}
      <div className="flex items-center justify-center overflow-hidden">
        <Barcode
          value={`DR${String(nextSerialNo).padStart(8, "0")}`}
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

  {/* WhatsApp Preview */}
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
        <p>🔢 Working No: {nextSerialNo}</p>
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
    Preview updates automatically as you enter or change form details.
  </p>

</div>


      </div>
    </div>
  );
}

function PreviewRow({ label, value }) {
  return (
    <div className="flex items-start gap-2">
      <span className="w-[92px] shrink-0 font-bold">{label}</span>
      <span className="font-medium">:</span>
      <span className="min-w-0 break-words">{value}</span>
    </div>
  );
}
