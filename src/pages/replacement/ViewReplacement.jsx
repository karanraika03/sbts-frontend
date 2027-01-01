
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import {
  Laptop,
  X,
  Loader2,
  RefreshCw,
  Calendar,
  Clock,
  Hash,
  User,
  Phone,
  MessageCircle,
  IndianRupee,
  Wallet,
  ShieldCheck,
  ClipboardList,
  MessageSquare,
  Layers,
  Pencil,
  Receipt,
} from "lucide-react";

import { getProductPlacementDetail } from "../../services/ReplacementService";

/* ---------- helpers ---------- */

const replacementNo = (n) =>
  /^\d+$/.test(String(n)) ? `#${n}` : String(n ?? "—");

const money = (n) =>
  `₹${Number(n || 0).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

const dash = (v) =>
  v === null || v === undefined || String(v).trim() === ""
    ? "—"
    : String(v);

const fmtDate = (value, withTime = false) => {
  if (!value) return "—";

  const datePart = String(value).split("T")[0];
  const [year, month, day] = datePart.split("-");

  if (!year || !month || !day) return String(value);

  const d = new Date(
    Number(year),
    Number(month) - 1,
    Number(day)
  );

  return d.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    ...(withTime && {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    }),
  });
};

const dly = (ms) => ({
  animationDelay: `${ms}ms`,
});

/* ---------- small pieces ---------- */

function Section({
  icon: Icon,
  title,
  children,
  className = "",
  delay = 0,
}) {
  return (
    <section
      style={dly(delay)}
      className={`rv-up overflow-hidden rounded-2xl border border-violet-100 bg-white shadow-sm transition duration-300 hover:-translate-y-0.5 hover:shadow-md ${className}`}
    >
      <div className="flex items-center gap-2.5 bg-violet-50 px-3 py-2">
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-violet-600 text-white">
          <Icon size={16} />
        </span>

        <h3 className="text-[15px] font-bold text-violet-900">
          {title}
        </h3>
      </div>

      <div className="p-4">{children}</div>
    </section>
  );
}

function Row({ icon: Icon, label, value, valueClass = "" }) {
  return (
    <div className="flex items-center gap-3 border-b border-slate-100 py-2.5 transition-colors last:border-0 hover:bg-violet-50/40">
      {Icon && (
        <Icon size={16} className="shrink-0 text-violet-500" />
      )}

      <span className="w-40 shrink-0 text-[13px] font-semibold text-slate-800">
        {label}
      </span>

      <span
        className={`min-w-0 break-words text-[13px] text-slate-700 ${valueClass}`}
      >
        {value}
      </span>
    </div>
  );
}

function CostRow({
  icon: Icon,
  label,
  value,
  tone = "",
  delay = 0,
}) {
  return (
    <div
      style={dly(delay)}
      className={`rv-left flex items-center justify-between rounded-lg px-2.5 py-2 text-[13px] transition-colors hover:bg-violet-50 ${tone}`}
    >
      <span className="flex items-center gap-2 font-semibold text-slate-800">
        <Icon size={15} className="text-violet-600" />
        {label}
      </span>

      <span className="font-bold text-slate-800">{value}</span>
    </div>
  );
}

/* ---------- page ---------- */

export default function ViewReplacement() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [replacement, setReplacement] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    let active = true;

    const load = async () => {
      setLoading(true);
      setError("");

      try {
        const response = await getProductPlacementDetail(id);

        if (!active) return;

        if (response?.success !== true || !response.data) {
          throw new Error(
            response?.message ||
              "Unable to load replacement details."
          );
        }

        setReplacement(response.data);
      } catch (err) {
        console.error(
          "Get Replacement Detail API Error:",
          err.response?.data || err
        );

        if (active) {
          setError(
            err.response?.data?.message ||
              err.response?.data?.title ||
              err.message ||
              "Unable to load replacement details. Please try again."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    if (id) load();

    return () => {
      active = false;
    };
  }, [id, retry]);

  const close = () => navigate("/replacement");

  /* ---------- motion styles ---------- */

  const motionStyles = (
    <style>{`
      @keyframes rvPop {
        from { opacity: 0; transform: translateY(18px) scale(.985); }
        to { opacity: 1; transform: translateY(0) scale(1); }
      }

      @keyframes rvUp {
        from { opacity: 0; transform: translateY(14px); }
        to { opacity: 1; transform: translateY(0); }
      }

      @keyframes rvLeft {
        from { opacity: 0; transform: translateX(-12px); }
        to { opacity: 1; transform: translateX(0); }
      }

      @keyframes rvZoom {
        from { opacity: 0; transform: scale(.5); }
        to { opacity: 1; transform: scale(1); }
      }

      @keyframes rvFade {
        from { opacity: 0; }
        to { opacity: 1; }
      }

      @keyframes rvPulse {
        0%, 100% { transform: scale(1); opacity: 1; }
        50% { transform: scale(1.7); opacity: .45; }
      }

      .rv-pop { animation: rvPop .45s cubic-bezier(.2,.8,.2,1) both; }
      .rv-up { opacity: 0; animation: rvUp .5s cubic-bezier(.2,.8,.2,1) forwards; }
      .rv-left { opacity: 0; animation: rvLeft .45s ease-out forwards; }
      .rv-zoom { opacity: 0; animation: rvZoom .5s cubic-bezier(.34,1.56,.64,1) forwards; }
      .rv-fade { animation: rvFade .3s ease-out; }
      .rv-pulse { animation: rvPulse 1.6s ease-in-out infinite; }

      @media (prefers-reduced-motion: reduce) {
        .rv-pop, .rv-up, .rv-left, .rv-zoom, .rv-fade {
          animation: none;
          opacity: 1;
        }
        .rv-pulse { animation: none; }
      }
    `}</style>
  );

  /* ---------- loading ---------- */

  if (loading) {
    return (
      <div
        role="status"
        className="rv-fade flex items-center justify-center gap-2 rounded-2xl border border-violet-100 bg-white p-12 text-sm font-medium text-violet-600"
      >
        {motionStyles}

        <Loader2 size={18} className="animate-spin" />
        Loading replacement details...
      </div>
    );
  }

  /* ---------- error ---------- */

  if (error || !replacement) {
    return (
      <div
        role="alert"
        className="rv-pop flex flex-col items-center justify-center gap-3 rounded-2xl border border-red-100 bg-red-50 p-12 text-center"
      >
        {motionStyles}

        <p className="text-sm text-red-700">
          {error || "Replacement not found."}
        </p>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setRetry((n) => n + 1)}
            className="inline-flex items-center gap-2 rounded-full bg-violet-600 px-4 py-2 text-xs font-bold text-white transition hover:bg-violet-700"
          >
            <RefreshCw size={14} />
            Retry
          </button>

          <button
            type="button"
            onClick={close}
            className="rounded-full border border-violet-100 bg-white px-4 py-2 text-xs font-bold text-violet-600"
          >
            Back to list
          </button>
        </div>
      </div>
    );
  }

  /* ---------- data mapping ---------- */

  const statusLabel = String(replacement.statusN ?? "—");

  const isPending = /pend/i.test(statusLabel);
  const isDelivered = /deliver/i.test(statusLabel);

  const orderDate = replacement.orderDate;
  const deliveryDate = replacement.dateOfDelivery;

  const parts = Array.isArray(replacement.getJobItems)
    ? replacement.getJobItems
    : [];

  const customerName = replacement.customer ?? "—";

  const mobile = replacement.mobileNo;

  const partCost =
    replacement.partCost ??
    parts.reduce(
      (total, part) => total + Number(part.partCost || 0),
      0
    );

  const repairCost = replacement.repairCost ?? 0;

  return (
    <div className="mx-auto w-full max-w-[1400px]">
      {motionStyles}

      <div className="rv-pop overflow-hidden rounded-3xl border border-violet-100 bg-[#f8f7fd] shadow-xl">

        {/* Header */}

        <div
          style={dly(60)}
          className="rv-up flex items-center justify-between gap-3 bg-white/70 px-5 py-4"
        >
          <div className="flex items-center gap-4">
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-600 to-violet-800 text-white shadow-lg shadow-violet-200">
              <Laptop size={26} />
            </span>

            <div>
              <h1 className="text-2xl font-extrabold text-slate-900">
                Product Replacement Details
              </h1>

              <p className="text-sm text-slate-500">
                Replacement information and complete details
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={close}
            aria-label="Close"
            className="rounded-full p-2 text-slate-500 transition duration-200 hover:rotate-90 hover:bg-violet-50 hover:text-violet-600"
          >
            <X size={22} />
          </button>
        </div>

        <div className="space-y-4 px-5 pb-5">

          {/* Summary Strip */}

          <div
            style={dly(120)}
            className="rv-up grid grid-cols-1 gap-4 rounded-2xl border border-violet-100 bg-white p-4 shadow-sm sm:grid-cols-2 lg:grid-cols-4 lg:divide-x lg:divide-slate-100"
          >
            <div
              style={dly(180)}
              className="rv-up flex items-center gap-3 lg:pr-4"
            >
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-violet-50 text-violet-600">
                <Hash size={20} />
              </span>

              <div>
                <p className="text-xs font-semibold text-slate-600">
                  Replacement No.
                </p>

                <p className="mt-0.5 rounded-md bg-violet-100 px-2 py-0.5 text-2xl font-extrabold text-violet-700">
                  {replacementNo(replacement.srNo ?? replacement.id)}
                </p>
              </div>
            </div>

            <div
              style={dly(240)}
              className="rv-up flex items-center gap-3 lg:px-4"
            >
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-violet-50 text-violet-600">
                <Calendar size={20} />
              </span>

              <div>
                <p className="text-xs font-semibold text-slate-600">
                  Order Date
                </p>

                <p className="mt-0.5 text-[15px] font-extrabold text-slate-900">
                  {fmtDate(orderDate, true)}
                </p>
              </div>
            </div>

            <div
              style={dly(300)}
              className="rv-up flex items-center gap-3 lg:px-4"
            >
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-violet-50 text-violet-600">
                <Calendar size={20} />
              </span>

              <div>
                <p className="text-xs font-semibold text-slate-600">
                  Delivery Date
                </p>

                <p className="mt-0.5 text-[15px] font-extrabold text-slate-900">
                  {fmtDate(deliveryDate)}
                </p>
              </div>
            </div>

            <div
              style={dly(360)}
              className="rv-up flex items-center gap-3 lg:pl-4"
            >
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                <Clock size={20} />
              </span>

              <div>
                <p className="text-xs font-semibold text-slate-600">
                  Status
                </p>

                <span
                  className={`mt-1 inline-flex items-center gap-2 rounded-lg px-3 py-1 text-sm font-bold ${
                    isPending
                      ? "bg-amber-100 text-amber-800"
                      : isDelivered
                        ? "bg-emerald-100 text-emerald-700"
                        : "bg-violet-100 text-violet-700"
                  }`}
                >
                  <span
                    className={`h-2 w-2 rounded-full ${
                      isPending
                        ? "rv-pulse bg-orange-500"
                        : isDelivered
                          ? "bg-emerald-500"
                          : "bg-violet-500"
                    }`}
                  />

                  {statusLabel}
                </span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-[360px_1fr]">
          
            {/* Left Column */}

            <div className="space-y-4">

              {/* Customer */}

              <Section
                icon={User}
                title="Customer Information"
                delay={420}
              >
                <div className="mb-3 flex items-center gap-4">
                  <span
                    style={dly(560)}
                    className="rv-zoom flex h-16 w-16 items-center justify-center rounded-full bg-violet-100 text-3xl font-bold text-violet-600"
                  >
                    {String(customerName).charAt(0).toUpperCase()}
                  </span>

                  <div>
                    <p className="text-xl font-extrabold text-slate-900">
                      {customerName}
                    </p>

                    <p className="text-sm text-slate-500">
                      ID: {dash(replacement.customerId)}
                    </p>
                  </div>
                </div>

                <Row
                  icon={Phone}
                  label="Mobile No."
                  value={dash(mobile)}
                />

                <Row
                  icon={MessageCircle}
                  label="WhatsApp No."
                  value={dash(replacement.whatsAppNo)}
                />

                <Row
                  label="Email"
                  value={dash(replacement.email)}
                />
              </Section>

              {/* Cost Summary */}

              <Section
                icon={IndianRupee}
                title="Replacement Cost Summary"
                delay={520}
              >
                <div className="space-y-1">
                  <CostRow
                    icon={Receipt}
                    label="Part Cost"
                    value={money(partCost)}
                    delay={660}
                  />

                  <CostRow
                    icon={Receipt}
                    label="Repair Cost"
                    value={money(repairCost)}
                    delay={720}
                  />

                  <CostRow
                    icon={Receipt}
                    label="Total Estimated Cost"
                    value={money(replacement.totalEstimatedCost)}
                    delay={780}
                  />

                  <CostRow
                    icon={Wallet}
                    label="Advance"
                    value={money(replacement.advance)}
                    tone="bg-emerald-50"
                    delay={840}
                  />

                  <CostRow
                    icon={ShieldCheck}
                    label="Balance"
                    value={money(replacement.balance)}
                    tone="bg-emerald-50"
                    delay={900}
                  />
                </div>
              </Section>
            </div>

            {/* Right Column */}

          <div className="flex h-full flex-col gap-4">
          
            {/* Issue Details */}
          
            <Section
              icon={ClipboardList}
              title="Replacement Issue Details"
              delay={550}
              className="flex-1 min-h-[155px]"
            >
              <div className="flex h-full items-start rounded-xl border border-violet-100 bg-violet-50/50 p-4">
                <div className="w-full">
                  <div className="mb-2 flex items-center gap-2">
                    <MessageSquare size={16} className="text-violet-600" />
          
                    <span className="text-xs font-bold uppercase tracking-wide text-violet-700">
                      Issue Description
                    </span>
                  </div>
          
                  <p className="whitespace-pre-wrap break-words text-sm leading-6 text-slate-700">
                    {dash(replacement.technicalProblem)}
                  </p>
                </div>
              </div>
            </Section>
          
            {/* Parts */}
          
            <Section
              icon={Layers}
              title="Replacement Parts"
              delay={650}
              className="flex-1 min-h-[260px]"
            >
              <div className="overflow-hidden rounded-xl border border-violet-100">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[500px] text-left text-[13px]">
          
                    <thead className="bg-violet-50 text-[12px] font-bold uppercase tracking-wide text-violet-800">
                      <tr>
                        <th className="px-4 py-3">#</th>
          
                        <th className="px-4 py-3">
                          Part Name
                        </th>
          
                        <th className="px-4 py-3 text-right">
                          Part Cost
                        </th>
                      </tr>
                    </thead>
          
                    <tbody className="text-slate-700">
                      {parts.length === 0 ? (
                        <tr>
                          <td
                            colSpan={3}
                            className="px-4 py-10 text-center text-slate-400"
                          >
                            No parts added.
                          </td>
                        </tr>
                      ) : (
                        parts.map((p, i) => (
                          <tr
                            key={p.id ?? i}
                            style={dly(780 + Math.min(i, 10) * 60)}
                            className="rv-left border-t border-slate-100 transition-colors hover:bg-violet-50/60"
                          >
                            <td className="px-4 py-3 font-semibold text-slate-500">
                              {i + 1}
                            </td>
          
                            <td className="px-4 py-3 font-semibold text-slate-800">
                              {dash(p.partName)}
                            </td>
          
                            <td className="px-4 py-3 text-right font-bold text-violet-700">
                              {money(p.partCost)}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
          
                  </table>
                </div>
              </div>
            </Section>
          
          </div>
          
          </div>

          {/* Footer Actions */}

          <div
            style={dly(950)}
            className="rv-up flex flex-col gap-3 border-t border-slate-200 pt-4 sm:flex-row sm:items-center sm:justify-between"
          >
            <button
              type="button"
              onClick={() => setRetry((n) => n + 1)}
              className="inline-flex h-11 items-center gap-2 rounded-xl border border-violet-200 bg-white px-5 text-sm font-bold text-violet-700 transition duration-200 hover:-translate-y-0.5 hover:bg-violet-50 hover:shadow-md"
            >
              <RefreshCw size={17} />
              Refresh Details
            </button>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={close}
                className="inline-flex h-11 items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 text-sm font-bold text-slate-700 transition hover:bg-slate-50"
              >
                <X size={17} />
                Close
              </button>

              <button
                type="button"
                onClick={() =>
                  navigate(
                    `/replacement/edit/${encodeURIComponent(replacement.id)}`
                  )
                }
                className="inline-flex h-11 items-center gap-2 rounded-xl bg-violet-600 px-5 text-sm font-bold text-white shadow-lg shadow-violet-200 transition duration-200 hover:-translate-y-0.5 hover:bg-violet-700 hover:shadow-xl"
              >
                <Pencil size={17} />
                Edit Replacement
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
