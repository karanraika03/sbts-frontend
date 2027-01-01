
import { useState, useEffect, useCallback } from "react";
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

import {
  getCustomerDropdown,
  getProductTypes,
  getAllJobStatus,
} from "../../services/JobService";

import {
  getProductPlacementList,
  deleteProductPlacement,
} from "../../services/ReplacementService";

import PageHeader from "../../components/PageHeader";
import ConfirmDialog from "../../components/ConfirmDialog";

/* ---------- helpers ---------- */

const replacementNo = (item) => {
  const number = item?.srNo ?? item?.id ?? "-";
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

  const [statusOptions, setStatusOptions] = useState([]);
  const [customerOptions, setCustomerOptions] = useState([]);
  const [productOptions, setProductOptions] = useState([]);

  const [replacementToDelete, setReplacementToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState("");

  const [totalRecords, setTotalRecords] = useState(0);

  /* ---------- dropdown APIs ---------- */

  useEffect(() => {
    const loadDropdowns = async () => {
      try {
        const [statusRes, customerRes, productRes] =
          await Promise.all([
            getAllJobStatus(),
            getCustomerDropdown(),
            getProductTypes(),
          ]);

        setStatusOptions(
          Array.isArray(statusRes?.data) ? statusRes.data : []
        );

        setCustomerOptions(
          Array.isArray(customerRes) ? customerRes : []
        );

        setProductOptions(
          Array.isArray(productRes) ? productRes : []
        );
      } catch (error) {
        console.error("Replacement Dropdown Error:", error);
      }
    };

    loadDropdowns();
  }, []);

  /* ---------- replacement list API ---------- */

  const loadReplacementList = useCallback(async () => {
    try {
      setLoading(true);
      setApiError("");

      const response = await getProductPlacementList({
        pageSize,
        pageNumber,
        searchKey: search.trim(),
        status: statusFilter,
        customerId: customerFilter,
        productId: productFilter,
      });

      console.log("REPLACEMENT LIST RESPONSE:", response);

      // API response se list nikaalna
      const records = Array.isArray(response)
        ? response
        : Array.isArray(response?.data)
        ? response.data
        : Array.isArray(response?.data?.data)
        ? response.data.data
        : Array.isArray(response?.items)
        ? response.items
        : Array.isArray(response?.data?.items)
        ? response.data.items
        : Array.isArray(response?.records)
        ? response.records
        : [];

      // Dropdown IDs se names match karna
      const formattedRecords = records.map((item) => {
        const statusId =
          item.statusId ??
          item.status ??
          item.statusID;

        const customerId =
          item.customerId ??
          item.customerID;

        const productId =
          item.productId ??
          item.productTypeId ??
          item.productID;

        const statusName =
          item.statusName ||
          item.statusDetail ||
          statusOptions.find(
            (option) => String(option.id) === String(statusId)
          )?.name ||
          (typeof item.status === "string" ? item.status : "Pending");

        const customerName =
          item.customerName ||
          item.customer ||
          item.customerDetail ||
          customerOptions.find(
            (option) => String(option.id) === String(customerId)
          )?.name ||
          "—";

        const device =
          item.device ||
          item.productDetail ||
          item.productName ||
          item.product ||
          productOptions.find(
            (option) => String(option.id) === String(productId)
          )?.name ||
          "—";

        return {
          ...item,
          customerName,
          mobile:
            item.mobile ||
            item.mobileNumber ||
            item.mobileNo ||
            "—",
          device,
          issue:
            item.issue ||
            item.technicalProblem ||
            item.problem ||
            "—",
          
          date: item.deliveryDate || item.date || "—",
          status: statusName,
        };
      });

      setReplacementList(formattedRecords);

      const count =
        response?.totalRecords ??
        response?.totalCount ??
        response?.total ??
        response?.data?.totalRecords ??
        response?.data?.totalCount ??
        response?.data?.total ??
        response?.data?.pagination?.totalRecords ??
        formattedRecords.length;

      setTotalRecords(Number(count) || 0);
    } catch (error) {
      console.error("Replacement List API Error:", error);

      setApiError(
        error?.response?.data?.message ||
        error?.response?.data?.Message ||
        error?.message ||
        "Replacement list load nahi ho saki."
      );

      setReplacementList([]);
      setTotalRecords(0);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [
    pageSize,
    pageNumber,
    search,
    statusFilter,
    customerFilter,
    productFilter,
    statusOptions,
    customerOptions,
    productOptions,
  ]);

  useEffect(() => {
    loadReplacementList();
  }, [loadReplacementList]);

  /* ---------- pagination ---------- */

  const totalPages = Math.max(
    1,
    Math.ceil(totalRecords / pageSize)
  );

  const paginatedList = replacementList;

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

      console.log("DELETE REPLACEMENT RESPONSE:", response);

      if (response?.success === false) {
        throw new Error(
          response?.message || "Replacement delete nahi hua."
        );
      }

      setReplacementToDelete(null);

      await loadReplacementList();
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
    loadReplacementList();
  };

  /* ---------- UI ---------- */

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
                  <option key={option.id} value={option.id}>
                    {option.name}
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
              className="flex h-9 w-9 items-center justify-center rounded-full border border-violet-100 bg-white text-violet-600 shadow-sm transition hover:bg-violet-50"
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
        <p className="mb-3 rounded-xl bg-rose-50 p-3 text-sm text-rose-600">
          {apiError}
        </p>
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
                  <td
                    colSpan={7}
                    className="py-12 text-center text-sm text-slate-500"
                  >
                    <Loader2
                      className="mr-2 inline animate-spin"
                      size={18}
                    />
                    Loading replacements...
                  </td>
                </tr>
              ) : paginatedList.length === 0 ? (
                <tr>
                  <td colSpan={7}>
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
                  </td>
                </tr>
              ) : (
                paginatedList.map((item, index) => (
                  <tr
                    key={item.id}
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
              disabled={pageNumber <= 1 || loading}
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
              disabled={pageNumber >= totalPages || loading}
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
