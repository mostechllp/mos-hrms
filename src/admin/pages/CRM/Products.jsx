// src/admin/pages/crm/Products.jsx
import { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useLocation, useNavigate } from "react-router-dom";
import {
  Plus,
  Search,
  Filter,
  Download,
  Upload,
  Pencil,
  Trash2,
  Copy,
  Package,
  Wrench,
  CheckCircle2,
  XCircle,
  Power,
  PowerOff,
  Layers,
  Eye,
} from "lucide-react";
import { showToast } from "../../../components/common/Toast";
import Pagination from "../../components/common/Paginations";
import ConfirmModal from "../../components/common/ConfirmModal";
import ExportModal from "../../../components/common/ExportModal";
import ProductModal from "../../components/crm/ProductModal";
import {
  fetchProducts,
  fetchProductFormOptions,
  createProduct,
  updateProduct,
  deleteProductApi,
  updateProductStatusApi,
  exportProducts,
  fromProductApi,
  setCurrentPage,
  setFilters,
  resetFilters,
  fetchProductById,
} from "../../store/slices/productSlice";
import CategoryModal from "../../components/crm/CategoryModal";
import ViewProductModal from "../../components/crm/ViewProductModal";

// ---------- primitives (mirror Leads / Opportunities / Quotations) ----------
const Card = ({ children, className = "" }) => (
  <div
    className={`bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-soft ${className}`}
  >
    {children}
  </div>
);

const IconAction = ({ icon: Icon, label, onClick, tone = "default", disabled }) => {
  const tones = {
    default:
      "text-gray-400 hover:text-gray-900 hover:bg-gray-100 dark:hover:text-gray-100 dark:hover:bg-gray-700",
    danger:
      "text-red-500 hover:text-red-700 hover:bg-red-50 dark:text-red-400 dark:hover:text-red-300 dark:hover:bg-red-900/30",
    primary:
      "text-blue-500 hover:text-blue-700 hover:bg-blue-50 dark:text-blue-400 dark:hover:text-blue-300 dark:hover:bg-blue-900/30",
    warning:
      "text-orange-500 hover:text-orange-700 hover:bg-orange-50 dark:text-orange-400 dark:hover:text-orange-300 dark:hover:bg-orange-900/30",
    success:
      "text-green-500 hover:text-green-700 hover:bg-green-50 dark:text-green-400 dark:hover:text-green-300 dark:hover:bg-green-900/30",
  };
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      title={label}
      aria-label={label}
      className={`p-2 rounded-full transition-all duration-200 ${tones[tone]} disabled:opacity-30 disabled:cursor-not-allowed`}
    >
      <Icon size={15} />
    </button>
  );
};

// ------------------------------------------------------------
// Helpers
// ------------------------------------------------------------
const formatCurrency = (n, currency = "INR") => {
  const symbol =
    currency === "INR" ? "₹" :
    currency === "USD" ? "$" :
    currency === "AED" ? "AED " :
    currency === "GBP" ? "£" : "";
  return `${symbol}${Number(n || 0).toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
};

const statusBadge = (status) => {
  const map = {
    Active: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
    Inactive: "bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-400",
  };
  return map[status] || map.Active;
};

const typeBadge = (type) => {
  const map = {
    Product: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
    Service: "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400",
  };
  return map[type] || map.Product;
};

// ------------------------------------------------------------
// Component
// ------------------------------------------------------------
const Products = () => {
  const dispatch = useDispatch();

  const {
    products = [],
    loading,
    totalCount,
    currentPage,
    perPage,
    filters,
    options,
    optionsLoading,
    optionsLoaded,
    submitting,
  } = useSelector((s) => s.products);
  const location = useLocation();
  const navigate = useNavigate();

  const [searchInput, setSearchInput] = useState(filters.search || "");
  const [filtersOpen, setFiltersOpen] = useState(false);

  const [viewModalOpen, setViewModalOpen] = useState(false);
  const [viewingProductId, setViewingProductId] = useState(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [pendingDelete, setPendingDelete] = useState(null);

  const [categoryModalOpen, setCategoryModalOpen] = useState(false);

  const [exportOpen, setExportOpen] = useState(false);

  useEffect(() => {
    dispatch(fetchProductFormOptions());
  }, [dispatch]);

  useEffect(() => {
    dispatch(
      fetchProducts({
        page: currentPage,
        perPage,
        search: filters.search,
        type: filters.type,
        category: filters.category,
        status: filters.status,
        currency: filters.currency,
        min_price: filters.min_price,
        max_price: filters.max_price,
        date_from: filters.date_from,
        date_to: filters.date_to,
        sort_by: filters.sort_by,
        sort_order: filters.sort_order,
      }),
    );
  }, [dispatch, currentPage, perPage, filters]);

  useEffect(() => {
    const t = setTimeout(() => {
      if (searchInput !== filters.search) {
        dispatch(setFilters({ search: searchInput }));
      }
    }, 400);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchInput]);

  useEffect(() => {
    if (location.state?.returnTo === "quotation") {
      openCreate();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (location.state?.openCreate) {
      openCreate();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const refetchList = () =>
    dispatch(
      fetchProducts({
        page: currentPage,
        perPage,
        search: filters.search,
        type: filters.type,
        category: filters.category,
        status: filters.status,
        currency: filters.currency,
        min_price: filters.min_price,
        max_price: filters.max_price,
        date_from: filters.date_from,
        date_to: filters.date_to,
        sort_by: filters.sort_by,
        sort_order: filters.sort_order,
      }),
    );

  const openView = (product) => {
    setViewingProductId(product.id);
    setViewModalOpen(true);
  };

  const normalized = useMemo(
    () => (products || []).map((p) => fromProductApi(p)),
    [products],
  );

  const totalPages = Math.max(1, Math.ceil(totalCount / perPage));
  const activeFilterCount = useMemo(
    () =>
      ["type", "category", "status", "currency"].filter((k) => filters[k]).length,
    [filters],
  );

  const summary = useMemo(() => {
    const active = normalized.filter((p) => p.status === "Active").length;
    const inactive = normalized.filter((p) => p.status === "Inactive").length;
    const productCount = normalized.filter((p) => p.type === "Product").length;
    const serviceCount = normalized.filter((p) => p.type === "Service").length;
    return {
      total: totalCount || normalized.length,
      active,
      inactive,
      productCount,
      serviceCount,
    };
  }, [normalized, totalCount]);

  // ------------------------------------------------------------
  // Handlers
  // ------------------------------------------------------------
  const openCreate = async () => {
    setEditingProduct(null);
    if (!optionsLoaded) {
      try {
        await dispatch(fetchProductFormOptions()).unwrap();
      } catch {
        /* non-fatal */
      }
    }
    setModalOpen(true);
  };

  const openEdit = async (product) => {
    try {
      const full = await dispatch(fetchProductById(product.id)).unwrap();
      setEditingProduct(fromProductApi(full));
    } catch {
      setEditingProduct(product);
    }
    if (!optionsLoaded) {
      try {
        await dispatch(fetchProductFormOptions()).unwrap();
      } catch {
        /* non-fatal */
      }
    }
    setModalOpen(true);
  };

  const handleModalSubmit = async (data, isEdit) => {
    try {
      if (isEdit && editingProduct?.id) {
        await dispatch(updateProduct({ id: editingProduct.id, data })).unwrap();
        showToast("Product updated successfully", "success");
      } else {
        const created = await dispatch(createProduct(data)).unwrap();
        showToast("Product created successfully", "success");

        if (location.state?.returnTo === "quotation") {
          const full =
            created?.default_price != null
              ? created
              : await dispatch(fetchProductById(created.id)).unwrap();

          setModalOpen(false);
          setEditingProduct(null);
          navigate(-1, {
            state: {
              newProduct: full,
              itemId: location.state.itemId,
            },
          });
          return;
        }
      }
      setModalOpen(false);
      setEditingProduct(null);
      await refetchList();
    } catch (err) {
      showToast(err || "Failed to save product", "error");
    }
  };

  const handleDeleteClick = (product) => {
    setPendingDelete(product);
    setConfirmOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!pendingDelete) return;
    try {
      await dispatch(deleteProductApi(pendingDelete.id)).unwrap();
      showToast(`"${pendingDelete.name}" deleted`, "success");
      setConfirmOpen(false);
      setPendingDelete(null);
      await refetchList();
    } catch (err) {
      showToast(err || "Failed to delete product", "error");
    }
  };

  const toggleStatus = async (product) => {
    const nextStatus = product.status === "Active" ? "Inactive" : "Active";
    try {
      await dispatch(
        updateProductStatusApi({ id: product.id, status: nextStatus }),
      ).unwrap();
      showToast(`"${product.name}" is now ${nextStatus}`, "success");
    } catch (err) {
      showToast(err || "Failed to update status", "error");
    }
  };

  const clearFilters = () => {
    setSearchInput("");
    dispatch(resetFilters());
  };

  const updateFilter = (key, value) => dispatch(setFilters({ [key]: value }));

  const handleCategoriesChanged = async () => {
    try {
      await dispatch(fetchProductFormOptions()).unwrap();
    } catch {
      /* non-fatal */
    }
  };

  const handleExport = async (format) => {
    try {
      await dispatch(
        exportProducts({
          format,
          filters: {
            search: filters.search,
            type: filters.type,
            category: filters.category,
            status: filters.status,
            currency: filters.currency,
          },
        }),
      ).unwrap();
      showToast("Export downloaded successfully", "success");
    } catch (err) {
      showToast(err || "Failed to export products", "error");
    }
  };

  const handleEditFromView = (product) => {
    setViewModalOpen(false);
    setViewingProductId(null);
    openEdit(product);
  };

  const handleDeleteFromView = (product) => {
    setViewModalOpen(false);
    setViewingProductId(null);
    handleDeleteClick(product);
  };

  const typeOptions = (options.types || ["Product", "Service"])
    .map((t) => (typeof t === "string" ? t : t?.name || t?.value || t?.label || ""))
    .filter(Boolean);

  const categoryList = options.categories || [];
  const categoryOptions = categoryList
    .map((c) => (typeof c === "string" ? c : c?.name || c?.category_name || c?.label || ""))
    .filter(Boolean);

  const statusOptions = (options.statuses || ["Active", "Inactive"])
    .map((s) => (typeof s === "string" ? s : s?.name || s?.value || s?.label || ""))
    .filter(Boolean);

  const currencyOptions = (
    options.currency_codes ||
    options.currencies ||
    ["INR", "USD", "AED", "GBP"]
  )
    .map((c) => (typeof c === "string" ? c : c?.code || c?.name || c?.value || ""))
    .filter(Boolean);

  return (
    <div className="w-full overflow-x-hidden px-2 md:px-4">
      {/* ---- Stats ---- */}
      <div className="stats-grid grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3 md:gap-4 mb-6">
        <MiniStat label="Total Items" value={summary.total} icon={Layers} color="blue" />
        <MiniStat label="Active" value={summary.active} icon={CheckCircle2} color="green" />
        <MiniStat label="Inactive" value={summary.inactive} icon={XCircle} color="gray" />
        <MiniStat label="Products" value={summary.productCount} icon={Package} color="indigo" />
        <MiniStat label="Services" value={summary.serviceCount} icon={Wrench} color="purple" />
      </div>

      {/* ---- Header ---- */}
      <div className="flex flex-wrap justify-between items-center mb-4 md:mb-6 gap-3">
        <div>
          <h2 className="text-lg md:text-2xl font-bold gradient-heading bg-clip-text text-transparent">
            Products & Services
          </h2>
          <p className="text-xs md:text-[13px] text-gray-500 mt-0.5">
            {totalCount === 0
              ? "No products or services yet"
              : `${totalCount} ${totalCount === 1 ? "item" : "items"} in your catalog`}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setExportOpen(true)}
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 text-xs md:text-sm font-medium text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-full hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
          >
            <Download size={14} /> Export
          </button>
          <button
            onClick={() => setCategoryModalOpen(true)}
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 text-xs md:text-sm font-medium text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-full hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
          >
            <Layers size={14} /> Manage Categories
          </button>
          <button
            onClick={openCreate}
            className="inline-flex items-center gap-1.5 px-4 py-1.5 text-xs md:text-sm font-semibold text-white bg-green-500 hover:bg-green-600 rounded-full shadow-md hover:shadow-lg transition-all"
          >
            <Plus size={14} /> Add Product / Service
          </button>
        </div>
      </div>

      {/* ---- Table card ---- */}
      <Card className="overflow-hidden">
        {/* Toolbar */}
        <div className="flex flex-wrap items-center gap-3 px-4 sm:px-5 py-3 border-b border-gray-200 dark:border-gray-700">
          <div className="relative flex-1 min-w-[200px]">
            <Search
              size={14}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search by name, code, ID, or category…"
              className="w-full pl-9 pr-3 py-1.5 text-xs md:text-sm bg-gray-50 dark:bg-gray-700/50 border border-gray-200 dark:border-gray-700 rounded-full text-gray-700 dark:text-gray-200 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-green-500/30 focus:border-green-400 transition"
            />
          </div>

          <div className="h-5 w-px bg-gray-200 dark:bg-gray-700 hidden sm:block" />

          <button
            onClick={() => setFiltersOpen((v) => !v)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs md:text-sm font-medium rounded-full transition-colors ${
              activeFilterCount > 0
                ? "bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-400"
                : "text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700/50"
            }`}
          >
            <Filter size={14} />
            Filters
            {activeFilterCount > 0 && (
              <span className="inline-flex items-center justify-center w-4 h-4 rounded-full bg-blue-600 text-white text-[10px] font-bold">
                {activeFilterCount}
              </span>
            )}
          </button>

          {activeFilterCount > 0 && (
            <button
              onClick={clearFilters}
              className="text-xs text-red-500 hover:text-red-600 hover:underline font-medium ml-auto"
            >
              Clear Filters
            </button>
          )}
        </div>

        {/* Filters panel */}
        {filtersOpen && (
          <div className="px-4 sm:px-5 py-4 border-b border-gray-200 dark:border-gray-700 bg-gray-50/60 dark:bg-gray-700/20">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <FilterSelect label="Type" value={filters.type} onChange={(v) => updateFilter("type", v)} options={typeOptions} />
              <FilterSelect label="Category" value={filters.category} onChange={(v) => updateFilter("category", v)} options={categoryOptions} />
              <FilterSelect label="Status" value={filters.status} onChange={(v) => updateFilter("status", v)} options={statusOptions} />
              <FilterSelect label="Currency" value={filters.currency} onChange={(v) => updateFilter("currency", v)} options={currencyOptions} />
            </div>
          </div>
        )}

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1100px] border-collapse">
            <thead>
              <tr className="bg-gray-50 dark:bg-gray-700/50 border-b border-gray-200 dark:border-gray-700">
                {[
                  { label: "ID", cls: "w-[90px]" },
                  { label: "Name", cls: "w-[18%]" },
                  { label: "Code / SKU", cls: "w-[110px]" },
                  { label: "Type", cls: "w-[90px]" },
                  { label: "Category", cls: "w-[11%]" },
                  { label: "Description", cls: "w-[16%]" },
                  { label: "Unit", cls: "w-[70px]" },
                  { label: "Default Price", cls: "w-[120px]" },
                  { label: "Tax", cls: "w-[60px]" },
                  { label: "Status", cls: "w-[90px]" },
                ].map((h) => (
                  <th
                    key={h.label}
                    className={`${h.cls} px-3 md:px-4 py-2 md:py-3 text-left text-[10px] md:text-xs font-semibold text-gray-500 dark:text-gray-400 whitespace-nowrap`}
                  >
                    {h.label}
                  </th>
                ))}
                <th className="px-3 md:px-4 py-2 md:py-3 text-right text-[10px] md:text-xs font-semibold text-gray-500 dark:text-gray-400">
                  Action
                </th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={11} className="px-4 py-8 text-center text-gray-500 dark:text-gray-400">
                    Loading products…
                  </td>
                </tr>
              ) : normalized.length > 0 ? (
                normalized.map((p) => (
                  <tr
                    key={p.id}
                    className="border-b border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors group"
                  >
                    <td className="px-3 md:px-4 py-2 md:py-3 text-[11px] font-mono text-gray-500 dark:text-gray-400 truncate">
                      {p.productId}
                    </td>
                    <td className="px-3 md:px-4 py-2 md:py-3 text-xs md:text-sm font-semibold text-gray-800 dark:text-gray-200 truncate">
                      <button
                        type="button"
                        onClick={() => openView(p)}
                        className="text-left hover:text-green-600 dark:hover:text-green-400 hover:underline transition-colors"
                      >
                        {p.name}
                      </button>
                    </td>
                    <td className="px-3 md:px-4 py-2 md:py-3 text-[11px] font-mono text-gray-600 dark:text-gray-400 truncate">
                      {p.code}
                    </td>
                    <td className="px-3 md:px-4 py-2 md:py-3">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold whitespace-nowrap ${typeBadge(
                          p.type,
                        )}`}
                      >
                        {p.type}
                      </span>
                    </td>
                    <td className="px-3 md:px-4 py-2 md:py-3 text-xs md:text-sm text-gray-600 dark:text-gray-400 truncate">
                      {p.category || "—"}
                    </td>
                    <td className="px-3 md:px-4 py-2 md:py-3 text-xs md:text-sm text-gray-600 dark:text-gray-400 max-w-[240px] truncate">
                      {p.description || "—"}
                    </td>
                    <td className="px-3 md:px-4 py-2 md:py-3 text-xs md:text-sm text-gray-600 dark:text-gray-400 whitespace-nowrap">
                      {p.unit || "—"}
                    </td>
                    <td className="px-3 md:px-4 py-2 md:py-3 text-xs md:text-sm font-semibold text-gray-800 dark:text-gray-200 whitespace-nowrap tabular-nums">
                      {formatCurrency(p.defaultPrice, p.currency)}
                    </td>
                    <td className="px-3 md:px-4 py-2 md:py-3 text-xs md:text-sm text-gray-600 dark:text-gray-400 whitespace-nowrap tabular-nums">
                      {p.taxRate}%
                    </td>
                    <td className="px-3 md:px-4 py-2 md:py-3">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold whitespace-nowrap ${statusBadge(
                          p.status,
                        )}`}
                      >
                        {p.status}
                      </span>
                    </td>
                    <td
                      className="px-3 md:px-4 py-2 md:py-3 text-right whitespace-nowrap"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="flex items-center justify-end gap-1">
                        <IconAction icon={Eye} label="View" tone="primary" onClick={() => openView(p)} />
                        <IconAction icon={Pencil} label="Edit" tone="warning" onClick={() => openEdit(p)} />
                        <IconAction
                          icon={p.status === "Active" ? PowerOff : Power}
                          label={p.status === "Active" ? "Deactivate" : "Activate"}
                          tone={p.status === "Active" ? "default" : "success"}
                          onClick={() => toggleStatus(p)}
                        />
                        <IconAction icon={Trash2} label="Delete" tone="danger" onClick={() => handleDeleteClick(p)} />
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={11} className="px-4 py-8 text-center text-gray-500 dark:text-gray-400">
                    No products or services found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Pagination */}
      {totalCount > 0 && (
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={(p) => dispatch(setCurrentPage(p))}
          totalItems={totalCount}
          itemsPerPage={perPage}
        />
      )}

      {/* Add / Edit modal */}
      <ProductModal
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditingProduct(null);
        }}
        product={editingProduct}
        categories={categoryList}
        categoriesLoading={optionsLoading}
        types={typeOptions}
        units={options.units}
        currencies={options.currency_codes || options.currencies?.map(c => c.code)}
        statuses={statusOptions}
        onSubmit={handleModalSubmit}
        submitting={submitting}
        onManageCategories={() => setCategoryModalOpen(true)}
        onCategoryCreated={handleCategoriesChanged}
      />

      {/* Delete confirm */}
      <ConfirmModal
        isOpen={confirmOpen}
        onClose={() => {
          setConfirmOpen(false);
          setPendingDelete(null);
        }}
        onConfirm={handleConfirmDelete}
        title="Delete Product / Service"
        message={`Are you sure you want to delete "${pendingDelete?.name}"? This action cannot be undone.`}
        confirmText="Delete"
        variant="danger"
        loading={submitting}
      />

      {/* Export modal */}
      <ExportModal
        isOpen={exportOpen}
        onClose={() => setExportOpen(false)}
        onExport={handleExport}
        title="Export Products"
        subtitle="Download the current filtered list"
        totalRecords={totalCount}
        formats={["csv", "xlsx", "pdf"]}
        defaultFormat="xlsx"
      />
      <CategoryModal
        isOpen={categoryModalOpen}
        onClose={() => setCategoryModalOpen(false)}
        onChanged={handleCategoriesChanged}
      />
      <ViewProductModal
        isOpen={viewModalOpen}
        onClose={() => {
          setViewModalOpen(false);
          setViewingProductId(null);
        }}
        productId={viewingProductId}
        onEdit={handleEditFromView}
        onDelete={handleDeleteFromView}
      />
    </div>
  );
};

// ---- building blocks (mirror Leads / Opportunities / Quotations) ----
const MiniStat = ({ label, value, icon: Icon, color }) => {
  const bg =
    {
      green: "bg-green-100 dark:bg-green-900/30",
      blue: "bg-blue-100 dark:bg-blue-900/30",
      amber: "bg-amber-100 dark:bg-amber-900/30",
      red: "bg-red-100 dark:bg-red-900/30",
      violet: "bg-violet-100 dark:bg-violet-900/30",
      indigo: "bg-indigo-100 dark:bg-indigo-900/30",
      purple: "bg-purple-100 dark:bg-purple-900/30",
      gray: "bg-gray-100 dark:bg-gray-700",
    }[color] || "bg-gray-100 dark:bg-gray-700";

  const fg =
    {
      green: "text-green-600 dark:text-green-400",
      blue: "text-blue-600 dark:text-blue-400",
      amber: "text-amber-600 dark:text-amber-400",
      red: "text-red-600 dark:text-red-400",
      violet: "text-violet-600 dark:text-violet-400",
      indigo: "text-indigo-600 dark:text-indigo-400",
      purple: "text-purple-600 dark:text-purple-400",
      gray: "text-gray-600 dark:text-gray-400",
    }[color] || "text-gray-600 dark:text-gray-400";

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl p-3 md:p-4 border border-gray-200 dark:border-gray-700 transition-all hover:-translate-y-0.5 hover:shadow-soft">
      <div className="flex justify-between items-start mb-1 md:mb-2">
        <div
          className={`w-8 h-8 md:w-10 md:h-10 ${bg} rounded-xl flex items-center justify-center`}
        >
          <Icon className={`w-4 h-4 md:w-5 md:h-5 ${fg}`} />
        </div>
      </div>
      <div className={`text-xl md:text-2xl font-bold ${fg} tabular-nums`}>
        {value ?? 0}
      </div>
      <div className="text-[10px] md:text-xs text-gray-500 dark:text-gray-400 font-medium">
        {label}
      </div>
    </div>
  );
};

const FilterSelect = ({ label, value, onChange, options = [] }) => (
  <div>
    <label className="block text-[10px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-1">
      {label}
    </label>
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="w-full px-3 py-1.5 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-full text-xs text-gray-700 dark:text-gray-200 focus:outline-none focus:ring-2 focus:ring-green-500/30 focus:border-green-400 cursor-pointer"
    >
      <option value="">All</option>
      {(options || []).map((o, idx) => {
        if (typeof o === "string" || typeof o === "number") {
          return (
            <option key={`${o}-${idx}`} value={o}>
              {o}
            </option>
          );
        }
        const val = o?.value ?? o?.code ?? o?.id ?? o?.name ?? "";
        const lbl = o?.label ?? o?.name ?? o?.code ?? String(val);
        return (
          <option key={`${val}-${idx}`} value={val}>
            {lbl}
          </option>
        );
      })}
    </select>
  </div>
);

export default Products;