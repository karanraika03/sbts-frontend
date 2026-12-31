
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Plus,
  Search,
  Pencil,
  Eye,
  Trash2,
  RefreshCw,
  HardDrive,
  CalendarDays,
  IndianRupee,
  Phone,
  Loader2,
} from "lucide-react";

import PageHeader from "../../components/PageHeader";
import {
  getDataRecoveryList,
  deleteDataRecovery,
} from "../../services/DataRecoveryService";

export default function DataRecoveryList() {
  const navigate = useNavigate();

  const [records, setRecords] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [pageNumber, setPageNumber] = useState(1);
  const [pageSize] = useState(10);
  const [totalRecords, setTotalRecords] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  const loadRecords = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getDataRecoveryList(
        pageSize,
        pageNumber,
        search.trim()
      );

      const data = response?.data || [];

      setRecords(data);
      setTotalRecords(data[0]?.totalRecords ?? 0);
      setTotalPages(data[0]?.totalPages ?? 1);
    } catch (err) {
      console.error("Data Recovery List Error:", err);
      setRecords([]);
      setTotalRecords(0);
      setTotalPages(1);
      setError(
        err?.response?.data?.message ||
        "Data Recovery list load nahi ho saki."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRecords();
  }, [pageNumber, search]);

  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Delete this Data Recovery record?"
    );

    if (!confirmDelete) return;

    try {
      await deleteDataRecovery(id);

      if (records.length === 1 && pageNumber > 1) {
        setPageNumber((prev) => prev - 1);
      } else {
        loadRecords();
      }
    } catch (err) {
      console.error("Delete Error:", err);
      alert(
        err?.response?.data?.message ||
        "Record delete nahi ho saka."
      );
    }
  };

  const handleSearch = (value) => {
    setSearch(value);
    setPageNumber(1);
  };

  return (
    <div className="space-y-5">
      

      {/* Top Section */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <PageHeader
        title="Data Recovery"
        subtitle="Manage all data recovery records"
      />
        </div>

        <button
          type="button"
          onClick={() => navigate("/data-recovery/new")}
          className="inline-flex h-11 items-center gap-2 rounded-full bg-violet-600 px-5 text-xs font-bold text-white shadow-lg shadow-violet-200 transition hover:-translate-y-0.5 hover:bg-violet-700 active:scale-95"
        >
          <Plus size={18} />
          New Data Recovery
        </button>
      </div>


{/* Pagination Info Cards */}
<div className="grid grid-cols-1 gap-3 sm:grid-cols-3">

  <div className="rounded-xl border border-gray-200 bg-white p-4">
    <p className="text-sm font-medium text-gray-500">
      Showing on this page
    </p>
    <h3 className="mt-2 text-2xl font-bold text-gray-800">
      {records.length}
    </h3>
  </div>

  <div className="rounded-xl border border-gray-200 bg-white p-4">
    <p className="text-sm font-medium text-gray-500">
      Current page
    </p>
    <h3 className="mt-2 text-2xl font-bold text-gray-800">
      {pageNumber}
    </h3>
  </div>

  <div className="rounded-xl border border-gray-200 bg-white p-4">
    <p className="text-sm font-medium text-gray-500">
      Pages available
    </p>
    <h3 className="mt-2 text-2xl font-bold text-gray-800">
      {totalPages}
    </h3>
  </div>

</div>


      {/* Search and Refresh */}
      <div className="flex flex-col gap-3 rounded-xl border border-gray-200 bg-white p-4 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
          />

          <input
            type="text"
            value={search}
            onChange={(e) => handleSearch(e.target.value)}
            placeholder="Search mobile, customer, product..."
            className="w-full rounded-lg border border-gray-300 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />
        </div>

        <button
          type="button"
          onClick={loadRecords}
          disabled={loading}
          className="flex items-center justify-center gap-2 rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
        >
          <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
          Refresh
        </button>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
        {loading ? (
          <div className="flex min-h-52 items-center justify-center gap-2 text-sm text-gray-500">
            <Loader2 size={20} className="animate-spin" />
            Loading records...
          </div>
        ) : error ? (
          <div className="p-8 text-center">
            <p className="text-sm text-red-600">{error}</p>
            <button
              type="button"
              onClick={loadRecords}
              className="mt-3 rounded-lg bg-blue-600 px-4 py-2 text-sm text-white hover:bg-blue-700"
            >
              Try Again
            </button>
          </div>
        ) : records.length === 0 ? (
          <div className="flex min-h-52 flex-col items-center justify-center text-gray-500">
            <HardDrive size={35} className="mb-2 text-gray-300" />
            <p className="font-medium">No Data Recovery Records Found</p>
            <p className="mt-1 text-sm">Try another search.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[950px] text-left text-sm">
              <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                <tr>
                  <th className="px-4 py-4">Sr. No.</th>
                  <th className="px-4 py-4">Customer Name</th>
                  <th className="px-4 py-4">Mobile Number</th>
                  <th className="px-4 py-4">Product</th>
                  <th className="px-4 py-4">Estimate Amount</th>
                  <th className="px-4 py-4">Estimate Date</th>
                  <th className="px-4 py-4">Issue</th>
                  <th className="px-4 py-4 text-center">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {records.map((record, index) => (
                  <tr
                    key={record.id}
                    className="hover:bg-gray-50"
                  >
                    <td className="px-4 py-4 font-medium text-gray-700">
                      {(pageNumber - 1) * pageSize + index + 1}
                    </td>

                    <td className="px-4 py-4 font-semibold text-gray-800">
                      {record.customer || "-"}
                    </td>

                    <td className="px-4 py-4 text-gray-600">
                      <span className="flex items-center gap-2">
                        <Phone size={14} className="text-gray-400" />
                        {record.mobileNumber || "-"}
                      </span>
                    </td>

                    <td className="px-4 py-4 text-gray-600">
                      {record.product || "-"}
                    </td>

                    <td className="px-4 py-4 font-medium text-gray-700">
                      <span className="flex items-center gap-1">
                        <IndianRupee size={14} />
                        {record.estimateAmount ?? 0}
                      </span>
                    </td>

                    <td className="px-4 py-4 text-gray-600">
                      <span className="flex items-center gap-2">
                        <CalendarDays size={14} className="text-gray-400" />
                        {record.estimateDate || "-"}
                      </span>
                    </td>

                    <td className="max-w-[200px] truncate px-4 py-4 text-gray-600">
                      {record.issue || "-"}
                    </td>

                    <td className="px-4 py-4">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          type="button"
                          title="View"
                          onClick={() =>
                            navigate(`/data-recovery/view/${record.id}`)
                          }
                          className="rounded-lg border border-blue-200 p-2 text-blue-600 hover:bg-blue-50"
                        >
                          <Eye size={16} />
                        </button>

                        <button
                          type="button"
                          title="Edit"
                          onClick={() =>
                            navigate(`/data-recovery/edit/${record.id}`)
                          }
                          className="rounded-lg border border-amber-200 p-2 text-amber-600 hover:bg-amber-50"
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          type="button"
                          title="Delete"
                          onClick={() => handleDelete(record.id)}
                          className="rounded-lg border border-red-200 p-2 text-red-600 hover:bg-red-50"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Pagination */}
      {!loading && !error && records.length > 0 && (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-gray-500">
            Page {pageNumber} of {totalPages} | Total Records: {totalRecords}
          </p>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={pageNumber <= 1}
              onClick={() => setPageNumber((prev) => prev - 1)}
              className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Previous
            </button>

            <button
              type="button"
              disabled={pageNumber >= totalPages}
              onClick={() => setPageNumber((prev) => prev + 1)}
              className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
