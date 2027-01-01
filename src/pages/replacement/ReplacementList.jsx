import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Plus,
  Search,
  Eye,
  Pencil,
  Trash2,
  X,
  RefreshCw,
  Loader2,
  Laptop,
} from "lucide-react";

import PageHeader from "../../components/PageHeader";
import ConfirmDialog from "../../components/ConfirmDialog";
import { getProductPlacementList,deleteProductPlacement } from "../../services/ReplacementService";

/* ---------- helpers ---------- */

const replacementNo = (item) => {
  const number =
    item?.srNo ??
    item?.SrNo ??
    item?.replacementNo ??
    item?.id ??
    item?.Id ??
    "-";

  return /^\d+$/.test(String(number)) ? `#${number}` : String(number);
};

const formatDate = (value) => {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return String(value);

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

// API response se array nikalna
const getRows = (response) => {
  if (Array.isArray(response)) return response;

  const possibleArrays = [
    response?.data,
    response?.data?.data,
    response?.data?.items,
    response?.data?.records,
    response?.data?.result,
    response?.data?.list,
    response?.items,
    response?.records,
    response?.result,
    response?.list,
    response?.obj,
  ];

  return possibleArrays.find(Array.isArray) || [];
};

// API fields ko existing UI fields mein convert karna

const normalizeReplacement = (item) => ({
  ...item,

  id: item.id ?? item.Id,

  srNo: item.srNo ?? item.SrNo,

  replacementNo: item.srNo ?? item.id,

  customerName:
    item.customer ??
    item.customerName ??
    "—",

  mobile:
    item.mobileNo ??
    item.mobileNumber ??
    item.mobile ??
    "—",

  device:
    item.productDetail ??
    item.productName ??
    item.device ??
    "—",

  issue:
    item.technicalProblem ??
    item.issue ??
    "—",

  date:
    item.deliveryDate ??
    item.dateOfDelivery ??
    item.date ??
    "",

  status:
    item.statusN ??
    item.statusName ??
    item.status ??
    "Pending",
});


/* ---------- page ---------- */

export default function ReplacementList() {
  const navigate = useNavigate();

  const [replacementList, setReplacementList] = useState([]);

  const [search, setSearch] = useState("");
  const [pageSize, setPageSize] = useState(10);
  const [pageNumber, setPageNumber] = useState(1);

  const [statusFilter, setStatusFilter] = useState("");
  const [customerFilter, setCustomerFilter] = useState("");
  const [productFilter, setProductFilter] = useState("");

  const [selected, setSelected] = useState(null);
  const [replacementToDelete, setReplacementToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState("");

  const [refreshKey, setRefreshKey] = useState(0);

  /* ---------- GET API ---------- */

  useEffect(() => {
    let isMounted = true;

    const fetchReplacementList = async () => {
      try {
        setLoading(true);
        setApiError("");

        const response = await getProductPlacementList({
          pageSize: 1000,
          pageNumber: 1,
          searchKey: "",
        });

        console.log("Replacement List API Response:", response);

        const rows = getRows(response);

        if (isMounted) {
          setReplacementList(rows.map(normalizeReplacement));
        }
      } catch (error) {
        console.error("Replacement List API Error:", error);

        if (isMounted) {
          setApiError(
            error?.response?.data?.message ||
            error?.response?.data?.Message ||
            error?.message ||
            "Replacement list load nahi ho saki."
          );

          setReplacementList([]);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
          setRefreshing(false);
        }
      }
    };

    fetchReplacementList();

    return () => {
      isMounted = false;
    };
  }, [refreshKey]);

  /* ---------- filter options ---------- */

  const statusOptions = useMemo(
    () =>
      [...new Set(replacementList.map((item) => item.status).filter(Boolean))],
    [replacementList]
  );

  const customerOptions = useMemo(
    () =>
      [...new Set(replacementList.map((item) => item.customerName).filter(Boolean))],
    [replacementList]
  );

  const productOptions = useMemo(
    () =>
      [...new Set(replacementList.map((item) => item.device).filter(Boolean))],
    [replacementList]
  );

  /* ---------- search and filters ---------- */

  const filteredList = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    return replacementList.filter((item) => {
      const matchesSearch =
        !keyword ||
        String(item.replacementNo || replacementNo(item)).toLowerCase().includes(keyword) ||
        String(item.customerName || "").toLowerCase().includes(keyword) ||
        String(item.mobile || "").includes(keyword) ||
        String(item.device || "").toLowerCase().includes(keyword) ||
        String(item.issue || "").toLowerCase().includes(keyword);

      const matchesStatus =
        !statusFilter || String(item.status) === statusFilter;

      const matchesCustomer =
        !customerFilter || String(item.customerName) === customerFilter;

      const matchesProduct =
        !productFilter || String(item.device) === productFilter;

      return (
        matchesSearch &&
        matchesStatus &&
        matchesCustomer &&
        matchesProduct
      );
    });
  }, [
    replacementList,
    search,
    statusFilter,
    customerFilter,
    productFilter,
  ]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredList.length / pageSize)
  );

  const paginatedList = filteredList.slice(
    (pageNumber - 1) * pageSize,
    pageNumber * pageSize
  );

  /* ---------- actions ---------- */

  const openDetails = (item) => {
    navigate(`/replacement/view/${encodeURIComponent(item.id)}`);
  };

  const editReplacement = (item) => {
    navigate(`/replacement/edit/${encodeURIComponent(item.id)}`);
  };

 
const confirmDelete = async () => {
  if (!replacementToDelete || deleting) return;

  try {
    setDeleting(true);
    setApiError("");

    const response = await deleteProductPlacement(
      replacementToDelete.id
    );

    console.log("Delete Replacement Response:", response);

    if (response?.success === false) {
      throw new Error(
        response?.message || "Replacement delete nahi hua."
      );
    }

    // API se delete hone ke baad list update
    setReplacementList((current) =>
      current.filter(
        (item) =>
          String(item.id) !== String(replacementToDelete.id)
      )
    );

    setReplacementToDelete(null);
  } catch (error) {
    console.error("Delete Replacement Error:", error);

    setApiError(
      error?.response?.data?.message ||
      error?.response?.data?.Message ||
      error?.message ||
      "Replacement delete nahi ho saka."
    );
  } finally {
    setDeleting(false);
  }
};


  const clearFilters = () => {
    setSearch("");
    setStatusFilter("");
    setCustomerFilter("");
    setProductFilter("");
    setPageNumber(1);
  };

  const refreshList = () => {
    setRefreshing(true);
    setRefreshKey((previous) => previous + 1);
  };

  return (
    <div>
      <style>{`
        @keyframes rowIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }

        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }

        .row-in {
          animation: rowIn .4s ease-out forwards;
        }

        .fade-in {
          animation: fadeIn .2s ease-out;
        }

        @media (prefers-reduced-motion: reduce) {
          .row-in, .fade-in {
            animation: none;
          }
        }
      `}</style>

      <PageHeader
        title="Replacement"
        description="Manage all replacement records."
        action={
          <button
            type="button"
            onClick={() => navigate("/replacement/new")}
            className="inline-flex h-11 items-center gap-2 rounded-full bg-violet-600 px-5 text-xs font-bold text-white shadow-lg shadow-violet-200 transition hover:-translate-y-0.5 hover:bg-violet-700 active:scale-95"
          >
            <Plus size={17} />
            New Replacement
          </button>
        }
      />

      {/* FILTERS */}

      <div className="mb-4 space-y-2.5">
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">

          {[
            {
              label: "Status",
              value: statusFilter,
              setValue: setStatusFilter,
              options: statusOptions,
            },
            {
              label: "Customer",
              value: customerFilter,
              setValue: setCustomerFilter,
              options: customerOptions,
            },
            {
              label: "Product",
              value: productFilter,
              setValue: setProductFilter,
              options: productOptions,
            },
          ].map(({ label, value, setValue, options }) => (
            <label key={label} className="block min-w-0">
              <span className="mb-1 block pl-1 text-[10px] font-bold uppercase tracking-wide text-slate-400">
                {label}
              </span>

              <select
                value={value}
                onChange={(event) => {
                  setValue(event.target.value);
                  setPageNumber(1);
                }}
                className="h-[46px] w-full rounded-2xl border border-violet-100 bg-white px-3.5 text-[13px] text-slate-600 shadow-sm outline-none transition focus:border-violet-400 focus:ring-4 focus:ring-violet-100"
              >
                <option value="">All</option>

                {options.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </label>
          ))}
        </div>

        {/* SEARCH */}

        <div className="flex flex-col gap-2 xl:flex-row xl:items-center">
          <div className="flex min-h-[46px] min-w-0 flex-1 items-center gap-2.5 rounded-full border border-violet-100 bg-white px-4 shadow-sm transition focus-within:border-violet-400 focus-within:ring-4 focus-within:ring-violet-100">
            <Search size={16} className="shrink-0 text-slate-400" />

            <input
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setPageNumber(1);
              }}
              placeholder="Search replacement, customer, mobile or device"
              className="w-full bg-transparent text-[13px] text-slate-700 outline-none placeholder:text-slate-400"
            />

            {search && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => {
                  setSearch("");
                  setPageNumber(1);
                }}
                className="shrink-0 text-slate-400 hover:text-violet-600"
              >
                <X size={15} />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 sm:justify-end">
            <label className="flex items-center gap-2 text-[11px] font-medium text-slate-500">
              Rows per page

              <select
                value={pageSize}
                onChange={(event) => {
                  setPageSize(Number(event.target.value));
                  setPageNumber(1);
                }}
                className="h-9 rounded-xl border border-violet-100 bg-white px-2.5 text-[13px] text-slate-700 outline-none focus:border-violet-400"
              >
                {[10, 20, 50, 100].map((size) => (
                  <option key={size} value={size}>
                    {size}
                  </option>
                ))}
              </select>
            </label>

            <button
              type="button"
              onClick={clearFilters}
              className="h-9 rounded-full border border-violet-100 bg-white px-4 text-[13px] font-medium text-slate-600 shadow-sm transition hover:border-violet-200 hover:text-violet-700"
            >
              Clear filters
            </button>

            <button
              type="button"
              title="Refresh replacements"
              aria-label="Refresh replacements"
              onClick={refreshList}
              disabled={refreshing}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-violet-100 bg-white text-violet-600 shadow-sm transition hover:bg-violet-50 disabled:opacity-60"
            >
              <RefreshCw
                size={15}
                className={refreshing ? "animate-spin" : ""}
              />
            </button>
          </div>
        </div>
      </div>

      {/* API ERROR */}

      {apiError && (
        <div className="mb-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-600">
          {apiError}
        </div>
      )}

      {/* TABLE */}

      <section className="overflow-hidden rounded-[22px] border border-violet-100 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1050px] table-fixed text-left">
            <colgroup>
              <col className="w-[10%]" />
              <col className="w-[20%]" />
              <col className="w-[17%]" />
              <col className="w-[20%]" />
              <col className="w-[12%]" />
              <col className="w-[10%]" />
              <col className="w-[11%]" />
            </colgroup>

            <thead className="bg-[#faf9fd] text-[10px] font-bold uppercase tracking-wider text-slate-400">
              <tr>
                {[
                  "Replacement",
                  "Customer",
                  "Device",
                  "Issue",
                  "Date",
                  "Status",
                  "Actions",
                ].map((heading, index) => (
                  <th
                    key={heading}
                    className={`px-3 py-3.5 ${
                      index === 6 ? "text-right" : ""
                    }`}
                  >
                    {heading}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center">
                    <div className="flex items-center justify-center gap-2 text-sm text-violet-600">
                      <Loader2 size={18} className="animate-spin" />
                      Loading replacements...
                    </div>
                  </td>
                </tr>
              ) : (
                paginatedList.map((item, index) => (
                  <tr
                    key={item.id ?? index}
                    onClick={() => openDetails(item)}
                    style={{
                      animationDelay: `${Math.min(index, 12) * 45}ms`,
                    }}
                    className="row-in group cursor-pointer transition duration-200 hover:bg-violet-50/60"
                  >
                    <td className="px-3 py-3.5 text-[13px] font-bold text-slate-800 transition group-hover:text-violet-600">
                      {replacementNo(item)}
                    </td>

                    <td className="px-3 py-3.5">
                      <p className="truncate text-[13px] font-bold text-slate-800">
                        {item.customerName || "—"}
                      </p>
                      <p className="mt-0.5 text-[11px] text-slate-400">
                        {item.mobile || "—"}
                      </p>
                    </td>

                    <td className="px-3 py-3.5">
                      <p className="text-[13px] font-semibold text-slate-700">
                        {item.device || "—"}
                      </p>
                    </td>

                    <td className="px-3 py-3.5">
                      <p className="line-clamp-2 text-[12px] text-slate-500">
                        {item.issue || "—"}
                      </p>
                    </td>

                    <td className="px-3 py-3.5 text-[12px] font-semibold text-slate-600">
                      {formatDate(item.date)}
                    </td>

                    <td className="px-3 py-3.5">
                      <span className="inline-flex rounded-full bg-amber-50 px-2.5 py-1 text-[10px] font-bold text-amber-700">
                        {item.status || "Pending"}
                      </span>
                    </td>

                    <td
                      className="px-3 py-3.5"
                      onClick={(event) => event.stopPropagation()}
                    >
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          title="View replacement"
                          onClick={() => openDetails(item)}
                          className="flex h-8 w-8 items-center justify-center rounded-full border border-violet-100 bg-white text-violet-600 shadow-sm transition hover:-translate-y-0.5 hover:bg-violet-600 hover:text-white"
                        >
                          <Eye size={15} />
                        </button>

                        <button
                          type="button"
                          title="Edit replacement"
                          onClick={() => editReplacement(item)}
                          className="flex h-8 w-8 items-center justify-center rounded-full border border-violet-100 bg-white text-violet-600 shadow-sm transition hover:-translate-y-0.5 hover:bg-violet-600 hover:text-white"
                        >
                          <Pencil size={15} />
                        </button>

                        <button
                          type="button"
                          title="Delete replacement"
                          onClick={() => setReplacementToDelete(item)}
                          className="flex h-8 w-8 items-center justify-center rounded-full border border-rose-100 bg-white text-rose-600 shadow-sm transition hover:-translate-y-0.5 hover:bg-rose-500 hover:text-white"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>

          {!loading && paginatedList.length === 0 && (
            <div className="fade-in flex flex-col items-center justify-center p-12 text-center">
              <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-50 text-violet-500">
                <Laptop size={27} />
              </div>

              <p className="text-sm font-semibold text-slate-600">
                No replacement records found.
              </p>

              <p className="mt-1 text-xs text-slate-400">
                Replacement records will appear here after API integration.
              </p>
            </div>
          )}
        </div>

        {/* PAGINATION */}

        <div className="flex flex-col gap-3 border-t border-slate-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3 text-xs text-slate-500">
            <span>
              Showing {paginatedList.length} replacements · Page{" "}
              <strong>{pageNumber}</strong> of{" "}
              <strong>{totalPages}</strong>
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={pageNumber <= 1}
              onClick={() =>
                setPageNumber((page) => Math.max(1, page - 1))
              }
              className="rounded-lg border border-violet-100 px-4 py-2 text-xs font-bold text-violet-600 hover:bg-violet-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Previous
            </button>

            <span className="min-w-8 text-center text-xs font-bold text-slate-700">
              {pageNumber}
            </span>

            <button
              type="button"
              disabled={pageNumber >= totalPages}
              onClick={() =>
                setPageNumber((page) =>
                  Math.min(totalPages, page + 1)
                )
              }
              className="rounded-lg border border-violet-100 px-4 py-2 text-xs font-bold text-violet-600 hover:bg-violet-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      </section>

      {/* DELETE CONFIRMATION */}

      <ConfirmDialog
        open={Boolean(replacementToDelete)}
        title="Delete replacement?"
        description="Are you sure you want to delete"
        itemName={
          replacementToDelete
            ? `Replacement ${replacementNo(replacementToDelete)}`
            : ""
        }
        itemMeta={`Customer: ${replacementToDelete?.customerName ?? ""}`}
        warning="This will permanently remove the replacement from your records."
        confirmText="Delete Replacement"
        loading={deleting}
        error=""
        onCancel={() => setReplacementToDelete(null)}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
