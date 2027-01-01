import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ChevronRight,
  User,
  Laptop,
  IndianRupee,
  Plus,
  Trash2,
  RefreshCcw,
  Loader2,
  AlertCircle,
  Check,
} from "lucide-react";

import {
  getCustomerDropdown,
  getCustomerByMobile,
} from "../../services/JobService";

import {
  getProductPlacementDetail,
  updateProductPlacement,
} from "../../services/ReplacementService";

import { useToast } from "../../context/ToastContext";

const SHOP = {
  name: "Shree Bhanu Technical Solutions",
  address: "Shop No. 6, Red Cross Market, Hisar",
  helpline: "9254840600",
};

const pad = (value) => String(value).padStart(2, "0");

const toInputDate = (value) => {
  if (!value) return "";
  return String(value).split("T")[0];
};

const money = (value) =>
  Number(value || 0).toLocaleString("en-IN");

const newPart = () => ({
  key: `${Date.now()}-${Math.random()}`,
  partName: "",
  partCost: "",
});

const inputCls =
  "w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-violet-400 focus:ring-4 focus:ring-violet-100";

const initial = {
  customerId: "",
  mobile: "",
  name: "",
  whatsappConsent: true,
  device: "",
  notes: "",
  extras: "",
  advance: "",
  repairCost: "",
  date: "",
  sendWhatsapp: true,
  printLabel: true,
};

function Section({ n, title, hint, icon: Icon, children }) {
  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex items-center gap-3 border-b border-slate-100 px-5 py-4">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-100 text-violet-700">
          <Icon size={18} />
        </div>

        <div>
          <div className="text-sm font-bold text-slate-800">
            {n}. {title}
          </div>
          {hint && (
            <p className="mt-0.5 text-xs text-slate-500">{hint}</p>
          )}
        </div>
      </div>

      <div className="p-5">{children}</div>
    </section>
  );
}

function Field({ label, required, children }) {
  return (
    <label className="block min-w-0">
      <span className="mb-1.5 block text-xs font-semibold text-slate-600">
        {label}
        {required && <span className="ml-1 text-red-500">*</span>}
      </span>
      {children}
    </label>
  );
}

export default function UpdateReplacement() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();

  const [f, setF] = useState(initial);
  const [parts, setParts] = useState([newPart()]);
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [customerLoading, setCustomerLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [existingReplacement, setExistingReplacement] = useState(null);

  const set = (name, value) => {
    setF((prev) => ({
      ...prev,
      [name]: typeof value === "string" ? value.toUpperCase() : value,
    }));

    setErrors((prev) => ({
      ...prev,
      [name]: "",
    }));
  };

  useEffect(() => {
    let active = true;

    const loadData = async () => {
      try {
        setLoading(true);

        const [detailResponse, customerResponse] = await Promise.all([
          getProductPlacementDetail(id),
          getCustomerDropdown(),
        ]);

        if (!active) return;

        const data = detailResponse?.data || detailResponse;

        if (detailResponse?.success === false || !data) {
          throw new Error(
            detailResponse?.message || "Replacement details not found"
          );
        }

        const customerData =
          customerResponse?.data ||
          customerResponse?.result ||
          customerResponse ||
          [];

        setCustomers(
          Array.isArray(customerData)
            ? customerData
            : customerData?.data || []
        );

        setExistingReplacement(data);

        setF({
          ...initial,
          customerId: String(data.customerId ?? ""),
          mobile: String(data.mobileNo ?? ""),
          name: String(data.customer ?? ""),
          device: String(data.productDetail ?? ""),
          notes: String(data.technicalProblem ?? ""),
          extras: String(data.extraItem ?? ""),
          advance: String(data.advance ?? ""),
          repairCost: String(data.repairCost ?? ""),
          date: toInputDate(data.dateOfDelivery),
        });

        const savedParts = Array.isArray(data.getJobItems)
          ? data.getJobItems.map((part) => ({
              key: `${part.id || Date.now()}-${Math.random()}`,
              id: part.id,
              partName: String(part.partName ?? ""),
              partCost: String(part.partCost ?? ""),
            }))
          : [];

        setParts(savedParts.length ? savedParts : [newPart()]);
      } catch (error) {
        console.error("Replacement detail error:", error);
        toast?.error?.(
          error?.message || "Replacement details load nahi hui"
        );
      } finally {
        if (active) setLoading(false);
      }
    };

    if (id) loadData();

    return () => {
      active = false;
    };
  }, [id]);

  const partsTotal = useMemo(
    () =>
      parts.reduce(
        (total, part) => total + Number(part.partCost || 0),
        0
      ),
    [parts]
  );

  const estimate = Number(f.repairCost || 0) + partsTotal;

  const balance = Math.max(
    estimate - Number(f.advance || 0),
    0
  );

  const updatePart = (key, field, value) => {
    setParts((prev) =>
      prev.map((part) =>
        part.key === key
          ? {
              ...part,
              [field]:
                typeof value === "string"
                  ? value.toUpperCase()
                  : value,
            }
          : part
      )
    );
  };

  const addPart = () => {
    setParts((prev) => [...prev, newPart()]);
  };

  const removePart = (key) => {
    setParts((prev) => {
      const updated = prev.filter((part) => part.key !== key);
      return updated.length ? updated : [newPart()];
    });
  };

  const handleMobileLookup = async () => {
    const mobile = f.mobile.trim();

    if (!/^[0-9]{10}$/.test(mobile)) return;

    try {
      setCustomerLoading(true);

      const response = await getCustomerByMobile(mobile);
      const customer = response?.data || response;

      if (customer?.id) {
        setF((prev) => ({
          ...prev,
          customerId: String(customer.id),
          name: String(customer.name || "").toUpperCase(),
        }));
      }
    } catch (error) {
      console.error("Customer lookup error:", error);
    } finally {
      setCustomerLoading(false);
    }
  };

  const validate = () => {
    const next = {};

    if (!/^[0-9]{10}$/.test(f.mobile.trim())) {
      next.mobile = "Enter valid 10 digit mobile number";
    }

    if (!f.customerId) {
      next.customerId = "Select customer";
    }

    if (!f.name.trim()) {
      next.name = "Customer name required";
    }

    if (!f.device.trim()) {
      next.device = "Device name required";
    }

    if (!f.notes.trim()) {
      next.notes = "Issue details required";
    }

    if (!f.date) {
      next.date = "Select delivery date";
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSave = async () => {
    if (!validate()) {
      toast?.error?.("Please fill all required fields");
      return;
    }

    const payload = {
      id: Number(id),
      srNo: Number(existingReplacement?.srNo || 0),
      customerId: Number(f.customerId),

      product: f.device.trim(),
      productDetail: f.device.trim(),
      modelConfi: "",
      issue: f.notes.trim(),
      modelDetail: "",
      modelCondition: "",
      modalCompany: "",
      extraItem: f.extras || "",
      remark: "",

      totalEstimatedCost: Number(estimate || 0),
      technicalProblem: f.notes.trim(),
      repairCost: Number(f.repairCost || 0),
      advance: Number(f.advance || 0),
      balance: Number(balance || 0),

      status: Number(existingReplacement?.status ?? 0),
      isActive: Number(existingReplacement?.isActive ?? 1),

      dateOfDelivery: new Date(
        `${f.date}T00:00:00`
      ).toISOString(),

      getJobItems: parts
        .filter(
          (part) =>
            part.partName.trim() || Number(part.partCost || 0) > 0
        )
        .map((part, index) => ({
          ...(part.id ? { id: part.id } : {}),
          srNo: index + 1,
          technicalProblem: f.notes.trim(),
          customerView: f.notes.trim(),
          partName: part.partName.trim(),
          partNumber: "",
          qrCodePath: "",
          qrPath: null,
          partRepairCost: 0,
          partCost: Number(part.partCost || 0),
        })),
    };

    try {
      setSaving(true);

      const response = await updateProductPlacement(payload);

      if (response?.success === false) {
        throw new Error(
          response?.message || "Replacement update failed"
        );
      }

      toast?.success?.(
        response?.message || "Replacement updated successfully"
      );

      navigate("/replacement");
    } catch (error) {
      console.error("Update replacement error:", error);

      toast?.error?.(
        error?.response?.data?.message ||
          error?.message ||
          "Replacement update failed"
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="animate-spin text-violet-600" size={32} />
        <span className="ml-3 text-sm font-medium text-slate-500">
          Loading replacement details...
        </span>
      </div>
    );
  }



  const SHOP = {
  name: "Shree Bhanu Technical Solutions",
  address: "Shop No. 6, Red Cross Market, Hisar",
  helpline: "9254840600",
  phones: ["89010 34555", "99925 34555"],
};



const MONTHS = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

const fmtDate = (date) =>
  `${String(date.getDate()).padStart(2, "0")}/${MONTHS[date.getMonth()]}/${date.getFullYear()}`;

function Barcode({ seed }) {
  const bars = useMemo(() => {
    let s = Number(seed || 1) * 9301 + 49297;
    const out = [];
    let x = 0;

    while (x < 330) {
      s = (s * 9301 + 49297) % 233280;
      const w = 1 + Math.floor((s / 233280) * 3);

      s = (s * 9301 + 49297) % 233280;
      const gap = 1 + Math.floor((s / 233280) * 2);

      out.push({ x, w });
      x += w + gap;
    }

    return out;
  }, [seed]);

  return (
    <svg viewBox="0 0 330 42" preserveAspectRatio="none" className="h-8 w-full">
      {bars.map((bar, index) => (
        <rect
          key={index}
          x={bar.x}
          y={0}
          width={bar.w}
          height={42}
          fill="#111"
        />
      ))}
    </svg>
  );
} 




const now = new Date();

const deliveryDate = f.date
  ? new Date(`${f.date}T00:00:00`)
  : null;

const deliveryText = deliveryDate ? fmtDate(deliveryDate) : "-";

const replacementNo = existingReplacement?.srNo ?? "--";

const receiptLines = [
  `📄 *Replacement - ${SHOP.name}*`,
  `🔢 Replacement No: *${replacementNo}*`,
  `👤 Customer: ${(f.name || "CUSTOMER NAME").toUpperCase()}`,
  `📦 Product: ${f.device || "-"}`,
  `💬 Issue: ${f.notes || "-"}`,
  `💳 Advance: ₹${money(f.advance)}`,
  `💰 Total cost: ₹${money(estimate)}`,
  `📅 Estimated delivery: ${deliveryText}`,
  `📍 ${SHOP.address}`,
  `☎️ Office helpline: ${SHOP.helpline}`,
];




  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-6">
      <div className="mx-auto max-w-7xl">
        <div className="mb-6">
          <div className="mb-2 flex items-center gap-2 text-xs text-slate-500">
            <span>Replacement</span>
            <ChevronRight size={14} />
            <span className="font-semibold text-violet-700">
              Update Replacement
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="text-2xl font-bold text-slate-900">
                Update Replacement
              </h1>
              <p className="mt-1 text-sm text-slate-500">
                Update existing replacement details and parts.
              </p>
            </div>

            <button
              type="button"
              onClick={() => navigate("/replacement")}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-100"
            >
              Back to List
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 xl:grid-cols-[1.5fr_1fr]">
          <div className="space-y-5">
            <Section
              n={1}
              title="Customer Details"
              hint="Customer mobile number and information"
              icon={User}
            >
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Field label="Mobile Number" required>
                  <div className="flex gap-2">
                    <input
                      className={inputCls}
                      value={f.mobile}
                      maxLength={10}
                      inputMode="numeric"
                      onChange={(e) =>
                        set(
                          "mobile",
                          e.target.value.replace(/\D/g, "")
                        )
                      }
                      onBlur={handleMobileLookup}
                      placeholder="Enter mobile number"
                    />

                    <button
                      type="button"
                      onClick={handleMobileLookup}
                      disabled={customerLoading}
                      className="rounded-xl bg-violet-100 px-3 text-violet-700"
                    >
                      {customerLoading ? (
                        <Loader2 size={18} className="animate-spin" />
                      ) : (
                        <RefreshCcw size={18} />
                      )}
                    </button>
                  </div>
                  {errors.mobile && (
                    <p className="mt-1 text-xs text-red-500">
                      {errors.mobile}
                    </p>
                  )}
                </Field>

                <Field label="Customer" required>
                  <select
                    className={inputCls}
                    value={f.customerId}
                    onChange={(e) => {
                      const selected = customers.find(
                        (customer) =>
                          String(customer.id ?? customer.customerId) ===
                          e.target.value
                      );

                      setF((prev) => ({
                        ...prev,
                        customerId: e.target.value,
                        name: String(
                          selected?.name ||
                            selected?.customer ||
                            prev.name
                        ).toUpperCase(),
                      }));
                    }}
                  >
                    <option value="">Select Customer</option>
                    {customers.map((customer) => (
                      <option
                        key={customer.id ?? customer.customerId}
                        value={customer.id ?? customer.customerId}
                      >
                        {customer.name ?? customer.customer}
                      </option>
                    ))}
                  </select>
                  {errors.customerId && (
                    <p className="mt-1 text-xs text-red-500">
                      {errors.customerId}
                    </p>
                  )}
                </Field>

                <Field label="Customer Name" required>
                  <input
                    className={inputCls}
                    value={f.name}
                    onChange={(e) => set("name", e.target.value)}
                    placeholder="Customer name"
                  />
                  {errors.name && (
                    <p className="mt-1 text-xs text-red-500">
                      {errors.name}
                    </p>
                  )}
                </Field>
              </div>
            </Section>

            <Section
              n={2}
              title="Device Details"
              hint="Replacement device information"
              icon={Laptop}
            >
              <Field label="Device / Product" required>
                <input
                  className={inputCls}
                  value={f.device}
                  onChange={(e) => set("device", e.target.value)}
                  placeholder="Enter device or product name"
                />
                {errors.device && (
                  <p className="mt-1 text-xs text-red-500">
                    {errors.device}
                  </p>
                )}
              </Field>
            </Section>

            <Section
              n={3}
              title="Issue Details"
              hint="Describe the replacement issue"
              icon={AlertCircle}
            >
              <Field label="Technical Problem / Issue" required>
                <textarea
                  className={inputCls}
                  rows={4}
                  value={f.notes}
                  onChange={(e) => set("notes", e.target.value)}
                  placeholder="Enter issue details..."
                />
                {errors.notes && (
                  <p className="mt-1 text-xs text-red-500">
                    {errors.notes}
                  </p>
                )}
              </Field>
            </Section>

            <Section
              n={4}
              title="Replacement Parts"
              hint="Add replacement parts and their cost"
              icon={Laptop}
            >
              <div className="space-y-3">
                {parts.map((part, index) => (
                  <div
                    key={part.key}
                    className="grid grid-cols-1 items-end gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3 sm:grid-cols-[1fr_160px_42px]"
                  >
                    <Field label={`Part ${index + 1} Name`}>
                      <input
                        className={inputCls}
                        value={part.partName}
                        onChange={(e) =>
                          updatePart(
                            part.key,
                            "partName",
                            e.target.value
                          )
                        }
                        placeholder="Enter part name"
                      />
                    </Field>

                    <Field label="Part Cost (₹)">
                      <input
                        className={inputCls}
                        type="number"
                        min="0"
                        value={part.partCost}
                        onChange={(e) =>
                          updatePart(
                            part.key,
                            "partCost",
                            e.target.value
                          )
                        }
                        placeholder="0"
                      />
                    </Field>

                    <button
                      type="button"
                      onClick={() => removePart(part.key)}
                      className="flex h-10 items-center justify-center rounded-xl bg-red-50 text-red-600 hover:bg-red-100"
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>
                ))}

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={addPart}
                    className="flex items-center gap-2 rounded-xl bg-violet-50 px-4 py-2.5 text-sm font-semibold text-violet-700 hover:bg-violet-100"
                  >
                    <Plus size={16} />
                    Add Part
                  </button>

                  <div className="text-sm font-bold text-slate-700">
                    Total Part Cost: ₹{money(partsTotal)}
                  </div>
                </div>
              </div>
            </Section>

            <Section
              n={5}
              title="Money and Delivery"
              hint="Estimate, advance and delivery date"
              icon={IndianRupee}
            >
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Field label="Replacement / Repair Cost (₹)">
                  <input
                    className={inputCls}
                    type="number"
                    min="0"
                    value={f.repairCost}
                    onChange={(e) =>
                      set("repairCost", e.target.value)
                    }
                    placeholder="0"
                  />
                </Field>

                <Field label="Advance (₹)">
                  <input
                    className={inputCls}
                    type="number"
                    min="0"
                    value={f.advance}
                    onChange={(e) =>
                      set("advance", e.target.value)
                    }
                    placeholder="0"
                  />
                </Field>

                <Field label="Total Estimate (₹)">
                  <input
                    className={`${inputCls} bg-slate-100 font-bold`}
                    value={money(estimate)}
                    readOnly
                  />
                </Field>

                <Field label="Balance (₹)">
                  <input
                    className={`${inputCls} bg-slate-100 font-bold`}
                    value={money(balance)}
                    readOnly
                  />
                </Field>

                <Field label="Delivery Date" required>
                  <input
                    className={inputCls}
                    type="date"
                    value={f.date}
                    onChange={(e) => set("date", e.target.value)}
                  />
                  {errors.date && (
                    <p className="mt-1 text-xs text-red-500">
                      {errors.date}
                    </p>
                  )}
                </Field>
              </div>
            </Section>

            <div className="flex flex-wrap justify-end gap-3 rounded-2xl border border-slate-200 bg-white p-4">
              <button
                type="button"
                onClick={() => navigate("/replacement")}
                className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleSave}
                disabled={saving}
                className="flex items-center gap-2 rounded-xl bg-violet-600 px-6 py-2.5 text-sm font-bold text-white shadow-lg shadow-violet-200 hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {saving ? (
                  <Loader2 size={17} className="animate-spin" />
                ) : (
                  <Check size={17} />
                )}
                {saving ? "Updating..." : "Update Replacement"}
              </button>
            </div>
          </div>

            {/* ---------- LIVE PREVIEW ---------- */}

       
<aside
  style={{ animationDelay: "250ms" }}
  className="space-y-4 xl:sticky xl:top-6 xl:self-start"
>
  {/* Serial Number */}
  <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-3 py-2 shadow-sm">
    <div className="flex items-center gap-2 px-1">
      <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500" />
      <p className="text-[10px] font-bold tracking-wider text-slate-500">
        LIVE PREVIEW
      </p>
    </div>

    <div>
      <span className="mr-2 text-[11px] font-semibold text-slate-500">
        Replacement No.
      </span>
      <span className="text-xs font-black text-violet-700">
        #{replacementNo}
      </span>
    </div>
  </div>

  {/* Printed Label */}
  <section className="rounded-2xl border border-violet-100/80 bg-white p-4 shadow-sm transition duration-300 hover:shadow-md">
    <h3 className="text-sm font-bold text-slate-900">
      Printed label
    </h3>

    <div
      id="replacement-label"
      className="mt-3 rounded-xl border-2 border-slate-900 bg-white p-3 text-slate-900"
    >
      <div className="flex items-center gap-2.5">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-slate-900 text-xs font-bold text-white">
          SB
        </div>

        <p className="text-[12px] font-bold uppercase leading-tight">
          {SHOP.name}
        </p>
      </div>

      <div className="mt-2.5 bg-slate-900 py-1 text-center text-[9px] font-bold uppercase tracking-wide text-white">
        Replacement
      </div>

      <dl className="mt-2.5 space-y-0.5 text-[11px]">
        {[
          ["Replacement no.", replacementNo, true],
          ["Date", fmtDate(now)],
          ["Customer", f.name || "-"],
          ["Contact", f.mobile || "-"],
          ["Device", f.device || "-"],
          ["Issue", f.notes || "-"],
          ["Amount", money(estimate), true],
        ].map(([key, value, bold]) => (
          <div key={key} className="flex gap-2">
            <dt className="w-[90px] shrink-0 font-bold">
              {key}
            </dt>
            <dd className={bold ? "font-bold" : ""}>
              {value}
            </dd>
          </div>
        ))}
      </dl>

      <div className="mt-2.5 border-t border-slate-700 pt-2">
        <div className="flex items-center gap-2.5">
          <div className="flex-1">
            <Barcode seed={Number(replacementNo) || 1} />
          </div>

          <div className="text-right text-[10px] font-semibold leading-tight">
            {SHOP.phones.map((phone) => (
              <p key={phone}>{phone}</p>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-2 rounded-full bg-slate-900 py-1 text-center text-[9px] font-bold text-white">
        {SHOP.address}
      </div>
    </div>
  </section>

  {/* WhatsApp Preview */}
  <section className="overflow-hidden rounded-2xl shadow-sm transition duration-300 hover:shadow-md">
    <div className="flex items-center gap-2.5 bg-[#1f6f5a] px-4 py-3 text-white">
      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-[10px] font-bold text-[#1f6f5a]">
        SB
      </div>

      <div>
        <p className="text-xs font-bold leading-tight">
          {SHOP.name}
        </p>
        <p className="text-[10px] text-emerald-100">
          Business account
        </p>
      </div>
    </div>

    <div className="bg-[#ece8e1] p-3.5">
      <div className="max-w-[94%] origin-top-left rounded-xl rounded-tl-sm bg-[#d9fdd3] px-3 py-2 text-[11.5px] leading-[1.15rem] text-slate-900 shadow-sm">
        {receiptLines.map((line, index) => (
          <p key={index}>{line.replace(/\*/g, "")}</p>
        ))}

        <p className="mt-0.5 text-right text-[10px] text-slate-500">
          {now.toLocaleTimeString("en-IN", {
            hour: "numeric",
            minute: "2-digit",
          })}
        </p>
      </div>
    </div>
  </section>

  <p className="text-[11px] text-slate-400">
    Preview updates as the replacement details change.
  </p>
</aside>



        </div>
      </div>
    </div>
  );
}
