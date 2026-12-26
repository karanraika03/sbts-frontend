
import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  ArrowLeft,
  RefreshCcw,
  Save,
  Package,
  UserRound,
  CalendarDays,
  FileText,
  CheckCircle2,
  Loader2,
  ArrowRight,
  Wrench,
} from "lucide-react";

import {
  getJobForReplacement,
  getProductTypes,
  replaceJobProduct,
} from "../../services/JobService";

export default function ProductReplacement() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const jobId = searchParams.get("jobId");

  const [job, setJob] = useState(null);
  const [products, setProducts] = useState([]);
  const [replacementProductId, setReplacementProductId] = useState("");
  const [replacementDate, setReplacementDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [reason, setReason] = useState("");
  const [remarks, setRemarks] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadData = async () => {
      try {
        if (!jobId) throw new Error("Job ID not found.");

        setLoading(true);
        setError("");

        const [jobResponse, productResponse] = await Promise.all([
          getJobForReplacement(jobId),
          getProductTypes(),
        ]);

        const jobData = jobResponse?.data ?? jobResponse;
        if (jobData?.success === false) {
          throw new Error(jobData.message || "Job not found.");
        }

        setJob(jobData?.data ?? jobData);

        const productData = productResponse?.data ?? productResponse;
        const productList = Array.isArray(productData)
          ? productData
          : productData?.data ?? productData?.result ?? [];

        setProducts(Array.isArray(productList) ? productList : []);
      } catch (err) {
        setError(
          err.response?.data?.message ||
          err.message ||
          "Unable to load details."
        );
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [jobId]);

  const handleSave = async (e) => {
    e.preventDefault();

    if (!replacementProductId) {
      setError("Please select a replacement product.");
      return;
    }

    if (Number(replacementProductId) === Number(job?.productId ?? job?.ProductId)) {
      setError("Please select a different product.");
      return;
    }

    try {
      setSaving(true);
      setError("");

      const response = await replaceJobProduct(jobId, replacementProductId);

      if (response?.success === false) {
        throw new Error(response.message || "Replacement failed.");
      }

      alert(response?.message || "Product replaced successfully!");
      navigate("/jobs");
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.message ||
        "Product replacement failed."
      );
    } finally {
      setSaving(false);
    }
  };

  const fieldClass =
    "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-violet-500 focus:ring-4 focus:ring-violet-100";

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center gap-3 text-violet-600">
        <Loader2 size={28} className="animate-spin" />
        <span className="font-medium">Loading replacement details...</span>
      </div>
    );
  }

  if (!job) {
    return (
      <div className="mx-auto mt-10 max-w-xl rounded-2xl border border-red-100 bg-white p-8 text-center shadow-sm">
        <Package size={42} className="mx-auto mb-3 text-red-400" />
        <h2 className="text-lg font-semibold text-slate-800">
          Unable to load job
        </h2>
        <p className="mt-2 text-sm text-red-500">{error}</p>
        <button
          onClick={() => navigate("/jobs")}
          className="mt-5 rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white"
        >
          Back to Jobs
        </button>
      </div>
    );
  }

  const oldProductId = job.productId ?? job.ProductId;
  const oldProductName = job.productName ?? job.ProductName ?? "Current Product";

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-7">
      <div className="mx-auto max-w-5xl">

        {/* Header */}
        <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-100 text-violet-700">
              <RefreshCcw size={27} />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-slate-800">
                Product Replacement
              </h1>
              <p className="mt-1 text-sm text-slate-500">
                Replace the existing product linked with this job.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => navigate("/jobs")}
            className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 shadow-sm transition hover:bg-slate-100"
          >
            <ArrowLeft size={17} />
            Back to Jobs
          </button>
        </div>

        {/* Job information */}
        <div className="mb-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center gap-2 border-b border-slate-100 px-5 py-4">
            <FileText size={19} className="text-violet-600" />
            <h2 className="font-bold text-slate-800">Job Information</h2>
          </div>

          <div className="grid grid-cols-1 gap-5 p-5 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-slate-400">
                Job ID
              </p>
              <p className="font-semibold text-slate-800">
                #{job.id ?? job.Id ?? jobId}
              </p>
            </div>

            <div>
              <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-slate-400">
                Job Number
              </p>
              <p className="font-semibold text-slate-800">
                {job.srNo ?? job.SrNo ?? "-"}
              </p>
            </div>

            <div>
              <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-slate-400">
                Customer
              </p>
              <p className="flex items-center gap-2 font-semibold text-slate-800">
                <UserRound size={16} className="text-violet-500" />
                {job.customer ?? job.Customer ?? "-"}
              </p>
            </div>
          </div>
        </div>

        <form onSubmit={handleSave}>
          {/* Product comparison */}
          <div className="mb-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-6">
            <div className="mb-6">
              <h2 className="font-bold text-slate-800">Product Details</h2>
              <p className="mt-1 text-sm text-slate-500">
                Select the new product to replace the current product.
              </p>
            </div>

            <div className="grid grid-cols-1 items-center gap-5 md:grid-cols-[1fr_auto_1fr]">
              {/* Old Product */}
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
                <div className="mb-4 flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Current Product
                  </span>
                  <span className="rounded-full bg-slate-200 px-3 py-1 text-xs font-semibold text-slate-600">
                    Old
                  </span>
                </div>

                <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-white text-slate-500 shadow-sm">
                  <Package size={25} />
                </div>

                <h3 className="text-lg font-bold text-slate-800">
                  {oldProductName}
                </h3>
                <p className="mt-1 text-xs text-slate-500">
                  Product ID: {oldProductId ?? "-"}
                </p>
              </div>

              <div className="flex justify-center text-violet-500">
                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-violet-100">
                  <ArrowRight size={23} />
                </div>
              </div>

              {/* New Product */}
              <div className="rounded-2xl border-2 border-dashed border-violet-200 bg-violet-50/50 p-5">
                <div className="mb-4 flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-violet-700">
                    Replacement Product
                  </span>
                  <span className="rounded-full bg-violet-100 px-3 py-1 text-xs font-semibold text-violet-700">
                    New
                  </span>
                </div>

                <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-white text-violet-600 shadow-sm">
                  <Package size={25} />
                </div>

                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Select New Product *
                </label>

                <select
                  value={replacementProductId}
                  onChange={(e) => setReplacementProductId(e.target.value)}
                  required
                  className={fieldClass}
                >
                  <option value="">Choose Product</option>
                  {products.map((product) => {
                    const id = product.id ?? product.Id;
                    const name = product.name ?? product.Name;

                    return (
                      <option key={id} value={id}>
                        {name}
                      </option>
                    );
                  })}
                </select>
              </div>
            </div>
          </div>

          {/* Replacement information */}
          <div className="mb-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-6">
            <div className="mb-5 flex items-center gap-2">
              <Wrench size={19} className="text-violet-600" />
              <h2 className="font-bold text-slate-800">
                Replacement Information
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              <div>
                <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700">
                  <CalendarDays size={16} className="text-violet-500" />
                  Replacement Date
                </label>
                <input
                  type="date"
                  value={replacementDate}
                  onChange={(e) => setReplacementDate(e.target.value)}
                  className={fieldClass}
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Replacement Reason
                </label>
                <input
                  type="text"
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Enter replacement reason"
                  className={fieldClass}
                />
              </div>

              <div className="md:col-span-2">
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Remarks
                </label>
                <textarea
                  rows={3}
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                  placeholder="Enter additional remarks..."
                  className={fieldClass}
                />
              </div>
            </div>
          </div>

          {/* Error */}
          {error && (
            <div className="mb-5 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-700">
              {error}
            </div>
          )}

          {/* Footer actions */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-xs text-slate-500">
              Please verify the new product before saving.
            </p>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => navigate("/jobs")}
                className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-100"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={saving || !replacementProductId}
                className="flex items-center gap-2 rounded-xl bg-violet-600 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-violet-200 transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {saving ? (
                  <Loader2 size={18} className="animate-spin" />
                ) : (
                  <CheckCircle2 size={18} />
                )}
                {saving ? "Saving..." : "Save Replacement"}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
