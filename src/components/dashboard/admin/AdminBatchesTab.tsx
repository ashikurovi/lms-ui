"use client";

import React, { useState, useEffect } from "react";
import { Layers, Plus, BookOpen, Search, Edit, Eye, Trash2, Users, X, RotateCcw, ArrowUpDown } from "lucide-react";
import AdminAddBatchView from "./AdminAddBatchView";
import AdminBatchDetails from "./AdminBatchDetails";
import AdminEditBatchModal from "./AdminEditBatchModal";
import AdminDeleteConfirmModal from "./AdminDeleteConfirmModal";
import AdminAlertModal, { AlertModalType } from "./AdminAlertModal";
import { batchesApi, BatchItem, CreateBatchPayload } from "@/services/api/batchesApi";

export default function AdminBatchesTab() {
  const [batches, setBatches] = useState<BatchItem[]>([]);
  const [selectedBatchId, setSelectedBatchId] = useState<string | null>(null);
  const [isAddingBatch, setIsAddingBatch] = useState(false);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [orderFilter, setOrderFilter] = useState("");
  const [sortOrder, setSortOrder] = useState<"ASC" | "DESC">("ASC");
  const [statusFilter, setStatusFilter] = useState("all");
  const [editingBatch, setEditingBatch] = useState<BatchItem | null>(null);
  const [deletingBatch, setDeletingBatch] = useState<BatchItem | null>(null);

  const [alertModal, setAlertModal] = useState<{
    isOpen: boolean;
    type: AlertModalType;
    title: string;
    message: string;
    statusCode?: number | string;
    confirmText?: string;
    onConfirm?: () => void;
  }>({
    isOpen: false,
    type: "info",
    title: "",
    message: "",
  });

  const fetchBatches = async () => {
    setLoading(true);
    try {
      const res = await batchesApi.getAllBatches({
        limit: 100,
        search: search.trim() || undefined,
        status: statusFilter !== "all" ? statusFilter : undefined,
        order: orderFilter.trim() !== "" ? orderFilter.trim() : undefined,
        sort_order: sortOrder,
      });
      if (res.statusCode === 200 && res.data?.items) {
        setBatches(res.data.items);
      } else {
        setBatches([]);
      }
    } catch (e) {
      console.error(e);
      setBatches([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBatches();
  }, [search, orderFilter, sortOrder, statusFilter]);

  const handleResetFilters = () => {
    setSearch("");
    setOrderFilter("");
    setStatusFilter("all");
    setSortOrder("ASC");
  };

  const isFiltered = search !== "" || orderFilter !== "" || statusFilter !== "all" || sortOrder !== "ASC";

  const handleCreateBatch = (newBatch: CreateBatchPayload) => {
    fetchBatches();
    setIsAddingBatch(false);
  };

  const handleUpdateBatch = async (id: string, payload: Partial<CreateBatchPayload>) => {
    try {
      const res = await batchesApi.updateBatch(id, payload);
      if (res.statusCode >= 400) {
        throw new Error(res.message || res.error || "Failed to update batch");
      }
      fetchBatches();
      setAlertModal({
        isOpen: true,
        type: "success",
        statusCode: res.statusCode || 200,
        title: "Batch Updated Successfully",
        message: `Batch details have been saved. Code: ${res.data?.code || payload.code || "Updated"}`,
        confirmText: "OK",
        onConfirm: () => setAlertModal((p) => ({ ...p, isOpen: false })),
      });
    } catch (err: any) {
      setAlertModal({
        isOpen: true,
        type: "error",
        statusCode: 400,
        title: "Update Failed",
        message: err?.message || "Could not update batch.",
        confirmText: "Dismiss",
        onConfirm: () => setAlertModal((p) => ({ ...p, isOpen: false })),
      });
      throw err;
    }
  };

  const handleDeleteBatchConfirm = async () => {
    if (!deletingBatch) return;
    try {
      const res = await batchesApi.deleteBatch(deletingBatch.id);
      fetchBatches();
      if (selectedBatchId === deletingBatch.id) {
        setSelectedBatchId(null);
      }
      const deletedName = deletingBatch.name;
      const deletedCode = deletingBatch.code;
      setDeletingBatch(null);
      setAlertModal({
        isOpen: true,
        type: "success",
        statusCode: res.statusCode || 200,
        title: "Batch Deleted Successfully",
        message: `Batch "${deletedName}" (${deletedCode}) has been removed.`,
        confirmText: "OK",
        onConfirm: () => setAlertModal((p) => ({ ...p, isOpen: false })),
      });
    } catch (err: any) {
      setAlertModal({
        isOpen: true,
        type: "error",
        statusCode: 500,
        title: "Delete Failed",
        message: err?.message || "An error occurred while deleting the batch.",
        confirmText: "Dismiss",
        onConfirm: () => setAlertModal((p) => ({ ...p, isOpen: false })),
      });
    }
  };

  if (selectedBatchId) {
    return (
      <>
        <AdminBatchDetails 
          batchId={selectedBatchId} 
          onBack={() => setSelectedBatchId(null)} 
          onEdit={(b) => setEditingBatch(b)}
          onDelete={(b) => setDeletingBatch(b)}
        />
        <AdminEditBatchModal
          isOpen={!!editingBatch}
          batch={editingBatch}
          onClose={() => setEditingBatch(null)}
          onUpdate={handleUpdateBatch}
        />
        <AdminDeleteConfirmModal
          isOpen={!!deletingBatch}
          title="Delete Batch"
          itemName={deletingBatch ? `${deletingBatch.name} (${deletingBatch.code})` : undefined}
          message="Are you sure you want to delete this batch? All enrollments and class records will be affected."
          onClose={() => setDeletingBatch(null)}
          onConfirm={handleDeleteBatchConfirm}
        />
        <AdminAlertModal
          isOpen={alertModal.isOpen}
          type={alertModal.type}
          title={alertModal.title}
          message={alertModal.message}
          statusCode={alertModal.statusCode}
          confirmText={alertModal.confirmText}
          onClose={() => setAlertModal((p) => ({ ...p, isOpen: false }))}
          onConfirm={alertModal.onConfirm}
        />
      </>
    );
  }

  if (isAddingBatch) {
    return <AdminAddBatchView onBack={() => setIsAddingBatch(false)} onAdd={handleCreateBatch} />;
  }

  return (
    <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-7 font-sans">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-5">
        <div>
          <h3 className="text-xl sm:text-2xl font-black text-slate-900 flex items-center gap-2.5">
            <Layers className="w-6 h-6 text-[#0077b6]" />
            <span>Course Batch & Intake Manager</span>
          </h3>
          <p className="text-sm text-slate-500 mt-1">Manage all intakes, active students, and schedules.</p>
        </div>
        <button onClick={() => setIsAddingBatch(true)} className="px-6 py-3 rounded-xl bg-gradient-to-r from-[#002b5b] to-[#0077b6] hover:from-[#001830] hover:to-[#005a8c] text-white font-extrabold text-xs sm:text-sm flex items-center gap-2 shadow-md transition-all cursor-pointer hover:scale-102 shrink-0">
          <Plus className="w-4 h-4 text-sky-300" />
          <span>Launch New Batch</span>
        </button>
      </div>

      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 bg-slate-50/80 p-3.5 sm:p-4 rounded-2xl border border-slate-200">
        <div className="flex flex-col sm:flex-row flex-wrap sm:items-center gap-3 flex-1">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search batches by name or code..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-8 py-2 rounded-xl border border-slate-200 focus:border-[#0077b6] focus:outline-none font-medium bg-white text-xs sm:text-sm transition-colors"
            />
            {search && (
              <button
                onClick={() => setSearch("")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5 cursor-pointer"
                title="Clear search"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="relative min-w-[155px]">
            <input
              type="number"
              min="0"
              placeholder="Filter by Order #"
              value={orderFilter}
              onChange={(e) => setOrderFilter(e.target.value)}
              className="w-full px-3.5 py-2 pr-8 rounded-xl bg-white border border-slate-200 text-xs sm:text-sm focus:border-[#0077b6] focus:outline-none font-semibold text-slate-700"
            />
            {orderFilter && (
              <button
                onClick={() => setOrderFilter("")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5 cursor-pointer"
                title="Clear order filter"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="relative min-w-[155px]">
            <ArrowUpDown className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <select
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value as "ASC" | "DESC")}
              className="w-full pl-8 pr-3 py-2 rounded-xl bg-white border border-slate-200 text-xs sm:text-sm focus:border-[#0077b6] focus:outline-none font-semibold text-slate-700 cursor-pointer"
            >
              <option value="ASC">Order: Low → High</option>
              <option value="DESC">Order: High → Low</option>
            </select>
          </div>

          <div className="relative min-w-[130px]">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs sm:text-sm focus:border-[#0077b6] focus:outline-none font-semibold text-slate-700 cursor-pointer"
            >
              <option value="all">All Status</option>
              <option value="upcoming">Upcoming</option>
              <option value="ongoing">Ongoing</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>

          {isFiltered && (
            <button
              onClick={handleResetFilters}
              className="px-3.5 py-2 rounded-xl bg-rose-50 text-rose-600 hover:bg-rose-100 font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer shrink-0"
              title="Reset all filters"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          )}
        </div>

        <span className="px-3.5 py-1.5 rounded-full bg-sky-50 text-[#0077b6] text-xs font-extrabold border border-sky-200 shrink-0 self-start lg:self-center">
          {batches.length} Batches Found
        </span>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-slate-200">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200">
              <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Order</th>
              <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Batch Info</th>
              <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Course</th>
              <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Stats</th>
              <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Status</th>
              <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading ? (
              <tr>
                <td colSpan={6} className="p-8 text-center text-slate-500 font-semibold">Loading batches...</td>
              </tr>
            ) : batches.length === 0 ? (
              <tr>
                <td colSpan={6} className="p-8 text-center text-slate-500 font-semibold">
                  {isFiltered ? "No batches match the selected order/filter." : "No batches found. Create one to get started!"}
                </td>
              </tr>
            ) : (
              batches.map((batch) => (
                <tr key={batch.id} className="hover:bg-slate-50/50 transition-colors">
                  <td className="p-4">
                    <span className="inline-flex items-center justify-center px-2.5 py-1 rounded-lg bg-sky-50 text-[#0077b6] border border-sky-200 font-black text-xs">
                      #{batch.order ?? "-"}
                    </span>
                  </td>
                  <td className="p-4">
                    <div className="font-bold text-slate-900 text-sm sm:text-base">{batch.name}</div>
                    <div className="text-xs text-slate-500 font-semibold mt-0.5">{batch.code} • {batch.mode} • {batch.class_type}</div>
                  </td>
                  <td className="p-4">
                    <div className="text-sm font-semibold text-slate-700 flex items-center gap-1.5">
                      <BookOpen className="w-4 h-4 text-sky-500" />
                      {batch.course?.title || "Unknown Course"}
                    </div>
                  </td>
                  <td className="p-4">
                    <div className="flex items-center gap-2">
                      <Users className="w-4 h-4 text-slate-400" />
                      <span className="text-sm font-bold text-slate-700">{batch.enrolled_count || 0} / {batch.capacity || 0}</span>
                    </div>
                  </td>
                  <td className="p-4">
                    <span className={`px-2.5 py-1 rounded-lg text-xs font-bold uppercase ${
                      batch.status === 'upcoming' ? 'bg-sky-100 text-sky-700' :
                      batch.status === 'ongoing' ? 'bg-emerald-100 text-emerald-700' :
                      batch.status === 'completed' ? 'bg-purple-100 text-purple-700' :
                      'bg-slate-100 text-slate-700'
                    }`}>
                      {batch.status}
                    </span>
                  </td>
                  <td className="p-4">
                    <div className="flex justify-end gap-2">
                      <button onClick={() => setSelectedBatchId(batch.id)} className="p-2 text-slate-400 hover:text-[#0077b6] hover:bg-sky-50 rounded-lg transition-colors cursor-pointer" title="View Details">
                        <Eye className="w-4 h-4" />
                      </button>
                      <button onClick={() => setEditingBatch(batch)} className="p-2 text-slate-400 hover:text-amber-500 hover:bg-amber-50 rounded-lg transition-colors cursor-pointer" title="Edit Batch">
                        <Edit className="w-4 h-4" />
                      </button>
                      <button onClick={() => setDeletingBatch(batch)} className="p-2 text-slate-400 hover:text-rose-500 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer" title="Delete Batch">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <AdminEditBatchModal
        isOpen={!!editingBatch}
        batch={editingBatch}
        onClose={() => setEditingBatch(null)}
        onUpdate={handleUpdateBatch}
      />

      <AdminDeleteConfirmModal
        isOpen={!!deletingBatch}
        title="Delete Batch"
        itemName={deletingBatch ? `${deletingBatch.name} (${deletingBatch.code})` : undefined}
        message="Are you sure you want to delete this batch? All enrollments and class records will be affected."
        onClose={() => setDeletingBatch(null)}
        onConfirm={handleDeleteBatchConfirm}
      />

      <AdminAlertModal
        isOpen={alertModal.isOpen}
        type={alertModal.type}
        title={alertModal.title}
        message={alertModal.message}
        statusCode={alertModal.statusCode}
        confirmText={alertModal.confirmText}
        onClose={() => setAlertModal((p) => ({ ...p, isOpen: false }))}
        onConfirm={alertModal.onConfirm}
      />
    </div>
  );
}
