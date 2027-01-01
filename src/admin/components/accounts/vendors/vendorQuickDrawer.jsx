// src/admin/components/accounts/vendors/VendorQuickDrawer.jsx
import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchVendorById } from "../../../store/slices/accounts/vendorsSlice";
import { X, Loader2, Mail, Phone, Smartphone, MapPin } from "lucide-react";

const getCurrencySymbol = (currencyString) => {
  if (!currencyString) return "";
  const c = String(currencyString).toUpperCase();
  if (c.includes("INR")) return "₹";
  if (c.includes("USD")) return "$";
  if (c.includes("EUR")) return "€";
  if (c.includes("GBP")) return "£";
  if (c.includes("AED")) return "AED ";
  if (c.includes("SAR")) return "﷼";
  return c + " ";
};

const getVal = (obj, camel, snake) => {
  if (!obj) return null;
  return obj[camel] !== undefined ? obj[camel] : obj[snake];
};

const normalizeAddress = (raw) => {
  if (!raw) return null;
  const a = raw.delivery_address ?? raw.deliveryAddress ?? raw;
  return {
    attention: a.attention || "",
    country: a.country || "",
    street1: a.street1 || "",
    street2: a.street2 || "",
    city: a.city || "",
    state: a.state || "",
    pinCode: a.pin_code ?? a.pinCode ?? "",
    phone: a.phone || "",
    fax: a.fax || "",
  };
};

const AddressCard = ({ title, addr }) => {
  if (!addr) return null;
  const hasAny = [
    addr.attention,
    addr.street1,
    addr.street2,
    addr.city,
    addr.state,
    addr.country,
    addr.pinCode,
    addr.phone,
    addr.fax,
  ].some(Boolean);
  if (!hasAny) return null;

  return (
    <div className="text-xs">
      <p className="font-semibold text-gray-700 dark:text-gray-300 mb-1 flex items-center gap-1.5">
        <MapPin size={12} className="text-gray-400" /> {title}
      </p>
      <div className="text-gray-600 dark:text-gray-400 leading-relaxed">
        {addr.attention && (
          <p className="font-medium text-gray-800 dark:text-gray-200">
            {addr.attention}
          </p>
        )}
        {addr.street1 && <p>{addr.street1}</p>}
        {addr.street2 && <p>{addr.street2}</p>}
        {(addr.city || addr.state || addr.country) && (
          <p>{[addr.city, addr.state, addr.country].filter(Boolean).join(", ")}</p>
        )}
        {addr.pinCode && <p>{addr.pinCode}</p>}
        {addr.phone && <p>Phone: {addr.phone}</p>}
        {addr.fax && <p>Fax: {addr.fax}</p>}
      </div>
    </div>
  );
};

export default function VendorQuickDrawer({ isOpen, onClose, vendorId }) {
  const dispatch = useDispatch();
  const { selectedVendor, loading, vendors = [] } =
    useSelector((s) => s.vendors || {});

  const [shouldRender, setShouldRender] = useState(isOpen);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setShouldRender(true);
      const id = requestAnimationFrame(() => setVisible(true));
      return () => cancelAnimationFrame(id);
    } else {
      setVisible(false);
      const t = setTimeout(() => setShouldRender(false), 300);
      return () => clearTimeout(t);
    }
  }, [isOpen]);

  const fallbackVendor = vendors.find(
    (v) => String(v.id) === String(vendorId),
  );

  const vendor =
    selectedVendor && String(selectedVendor.id) === String(vendorId)
      ? selectedVendor
      : fallbackVendor;

  useEffect(() => {
    if (!isOpen || !vendorId) return;
    dispatch(fetchVendorById(vendorId));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, vendorId, dispatch]);

  if (!shouldRender) return null;

  const currency = getVal(vendor, "currency", "currency") || "INR";
  const symbol = getCurrencySymbol(currency);
  const openingBalance = Number(
    getVal(vendor, "openingBalance", "opening_balance") || 0,
  ).toFixed(2);
  const displayName =
    getVal(vendor, "displayName", "display_name") ||
    getVal(vendor, "companyName", "company_name") ||
    getVal(vendor, "name", "name") ||
    "Vendor";

  const vendorType = getVal(vendor, "vendorType", "vendor_type") || "—";
  const paymentTerms =
    getVal(vendor, "paymentTerms", "payment_terms") || "—";
  const status = (vendor?.status || "active").toLowerCase();
  const workPhone = getVal(vendor, "workPhone", "work_phone") || vendor?.phone;
  const gstinPan = getVal(vendor, "gstinPan", "gstin_pan");
  const language = getVal(vendor, "language", "vendor_language") || "—";
  const remarks = vendor?.remarks || "";
  const country = vendor?.country || "";

  const fullName = [vendor?.salutation, vendor?.firstName ?? vendor?.first_name,
    vendor?.lastName ?? vendor?.last_name].filter(Boolean).join(" ");
  const companyName = getVal(vendor, "companyName", "company_name");

  const headOffice = normalizeAddress(
    vendor?.head_office_address ?? vendor?.headOfficeAddress,
  );
  const delivery = normalizeAddress(
    vendor?.delivery_address ?? vendor?.deliveryAddress,
  );

  return (
    <>
      {/* Backdrop */}
      <div
        className={`fixed inset-0 bg-gray-900/30 backdrop-blur-[1px] z-40 transition-opacity duration-300 ${
          visible ? "opacity-100" : "opacity-0 pointer-events-none"
        }`}
        onClick={onClose}
      />

      {/* Drawer */}
      <aside
        className={`fixed top-0 right-0 h-full w-full sm:w-[400px] md:w-[430px] bg-white dark:bg-gray-900 shadow-2xl z-50 flex flex-col border-l border-gray-200 dark:border-gray-700 transform transition-transform duration-300 ease-out will-change-transform ${
          visible ? "translate-x-0" : "translate-x-full"
        }`}
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-full bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 flex items-center justify-center font-semibold text-sm shrink-0">
              {displayName.charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="text-[11px] text-gray-400 leading-tight">Vendor</p>
              <h2 className="text-sm font-semibold text-gray-800 dark:text-gray-100 truncate">
                {displayName}
              </h2>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
            aria-label="Close"
          >
            <X size={16} />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto bg-gray-50 dark:bg-gray-900 p-4 space-y-4">
          {loading && !vendor ? (
            <div className="flex flex-col items-center justify-center py-16 text-gray-500 gap-2">
              <Loader2 size={22} className="animate-spin text-green-500" />
              <span className="text-xs">Loading vendor…</span>
            </div>
          ) : (
            <>
              {/* Payables Summary Card */}
              <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl overflow-hidden">
                <div className="p-4 text-center">
                  <div className="text-amber-500 text-xs font-medium mb-1">
                    ⚠ Opening Balance / Payable
                  </div>
                  <div className="text-base font-bold text-gray-800 dark:text-gray-100 tabular-nums">
                    {symbol}
                    {openingBalance}
                  </div>
                </div>
              </div>

              {/* Contact Details */}
              <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl p-4">
                <h3 className="text-xs font-semibold text-gray-700 dark:text-gray-200 mb-3">
                  Contact Details
                </h3>
                <div className="grid grid-cols-2 gap-y-2.5 text-xs">
                  <span className="text-gray-500">Vendor Type</span>
                  <span className="text-gray-800 dark:text-gray-200 font-medium">
                    {vendorType}
                  </span>
                  <span className="text-gray-500">Currency</span>
                  <span className="text-gray-800 dark:text-gray-200 font-medium">
                    {currency}
                  </span>
                  <span className="text-gray-500">Payment Terms</span>
                  <span className="text-gray-800 dark:text-gray-200 font-medium">
                    {paymentTerms}
                  </span>
                  <span className="text-gray-500">Status</span>
                  <span
                    className={`font-medium capitalize ${
                      status === "active"
                        ? "text-green-600"
                        : "text-red-500"
                    }`}
                  >
                    {status}
                  </span>
                  <span className="text-gray-500">Language</span>
                  <span className="text-gray-800 dark:text-gray-200 font-medium">
                    {language}
                  </span>
                  {gstinPan && (
                    <>
                      <span className="text-gray-500">GSTIN / PAN</span>
                      <span className="text-gray-800 dark:text-gray-200 font-medium break-all">
                        {gstinPan}
                      </span>
                    </>
                  )}
                  {country && (
                    <>
                      <span className="text-gray-500">Country</span>
                      <span className="text-gray-800 dark:text-gray-200 font-medium">
                        {country}
                      </span>
                    </>
                  )}
                </div>

                {(vendor?.email || workPhone || vendor?.mobile || fullName || companyName) && (
                  <div className="mt-3 pt-3 border-t border-gray-100 dark:border-gray-700 space-y-1.5 text-xs">
                    {fullName && (
                      <p className="text-gray-700 dark:text-gray-200 font-medium">
                        {fullName}
                      </p>
                    )}
                    {companyName && fullName && (
                      <p className="text-gray-500">{companyName}</p>
                    )}
                    {vendor?.email && (
                      <div className="flex items-center gap-2 text-gray-600 dark:text-gray-300">
                        <Mail size={12} className="text-gray-400 shrink-0" />
                        <span className="truncate">{vendor.email}</span>
                      </div>
                    )}
                    {workPhone && (
                      <div className="flex items-center gap-2 text-gray-600 dark:text-gray-300">
                        <Phone size={12} className="text-gray-400 shrink-0" />
                        <span>{workPhone}</span>
                      </div>
                    )}
                    {vendor?.mobile && (
                      <div className="flex items-center gap-2 text-gray-600 dark:text-gray-300">
                        <Smartphone size={12} className="text-gray-400 shrink-0" />
                        <span>{vendor.mobile}</span>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Addresses */}
              {(headOffice || delivery) && (
                <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl p-4 space-y-4">
                  <h3 className="text-xs font-semibold text-gray-700 dark:text-gray-200">
                    Addresses
                  </h3>
                  <AddressCard title="Head office address" addr={headOffice} />
                  <AddressCard title="Delivery location" addr={delivery} />
                </div>
              )}

              {/* Remarks */}
              {remarks && (
                <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl p-4">
                  <h3 className="text-xs font-semibold text-gray-700 dark:text-gray-200 mb-2">
                    Remarks
                  </h3>
                  <p className="text-xs text-gray-600 dark:text-gray-400 whitespace-pre-wrap leading-relaxed">
                    {remarks}
                  </p>
                </div>
              )}
            </>
          )}
        </div>
      </aside>
    </>
  );
}