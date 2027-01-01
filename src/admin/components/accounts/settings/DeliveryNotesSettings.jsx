import { useState } from "react";
import toast from "react-hot-toast";
import { Input, PrimaryButton } from "./FormPrimitives";

const DeliveryNotesSettings = ({
  title = "Delivery Notes",
  defaultDocumentTitle = "DELIVERY NOTE",
  defaultShowOptional = true,
}) => {
  const [form, setForm] = useState({
    documentTitle: defaultDocumentTitle,
    transactionNumber: "#",
    dateField: "Date",
    item: "Item",
    description: "Description",
    quantity: "Qty",
    showReference: defaultShowOptional,
    referenceLabel: "Reference#",
    showBillTo: defaultShowOptional,
    billToLabel: "Bill To",
    showSignature: defaultShowOptional,
    signatureLabel: "Authorized Signature",
    showDeliveryTo: defaultShowOptional,
    deliveryToLabel: "Delivery To",
    showBalanceDue: defaultShowOptional,
    balanceDueLabel: "Balance Due",
    showCustomerNotes: true,
  });

  const updateField = (key, value) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  const handleSave = (e) => {
    e.preventDefault();
    toast.success(`${title} preferences saved.`);
  };

  return (
    <div className="rounded-2xl border border-gray-200 bg-white shadow-sm overflow-hidden">
      {/* Header */}
      <div className="border-b border-gray-100 px-6 py-4">
        <h1 className="text-base font-semibold text-gray-900">{title}</h1>
      </div>

      <form onSubmit={handleSave} className="p-6 max-w-4xl space-y-6">
        {/* Top 2-column label fields */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-4">
          {[
            { key: "documentTitle", label: "Document Title" },
            { key: "transactionNumber", label: "Transaction Number" },
            { key: "dateField", label: "Date Field" },
            { key: "item", label: "Item" },
            { key: "description", label: "Description" },
            { key: "quantity", label: "Quantity" },
          ].map((field) => (
            <div
              key={field.key}
              className="grid grid-cols-[140px_1fr] items-center gap-3"
            >
              <label className="text-xs font-medium text-gray-700">
                {field.label}
              </label>
              <Input
                type="text"
                value={form[field.key]}
                onChange={(e) => updateField(field.key, e.target.value)}
                className="!py-1.5 !text-xs"
              />
            </div>
          ))}
        </div>

        <hr className="border-gray-100" />

        {/* Bottom 2-column checkbox + label fields */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-4">
          {/* Reference Field */}
          <div className="grid grid-cols-[140px_1fr] items-center gap-3">
            <span className="text-xs font-medium text-gray-700">
              Reference Field
            </span>
            <div className="flex items-center gap-3">
              <input
                type="checkbox"
                checked={form.showReference}
                onChange={(e) => updateField("showReference", e.target.checked)}
                className="h-4 w-4 rounded border-gray-300 text-green-600 focus:ring-green-500 shrink-0"
              />
              <Input
                type="text"
                value={form.referenceLabel}
                disabled={!form.showReference}
                onChange={(e) => updateField("referenceLabel", e.target.value)}
                className="!py-1.5 !text-xs disabled:bg-gray-100 disabled:text-gray-400"
              />
            </div>
          </div>

          <div className="hidden md:block" />

          {/* Bill To */}
          <div className="grid grid-cols-[140px_1fr] items-center gap-3">
            <span className="text-xs font-medium text-gray-700">Bill To</span>
            <div className="flex items-center gap-3">
              <input
                type="checkbox"
                checked={form.showBillTo}
                onChange={(e) => updateField("showBillTo", e.target.checked)}
                className="h-4 w-4 rounded border-gray-300 text-green-600 focus:ring-green-500 shrink-0"
              />
              <Input
                type="text"
                value={form.billToLabel}
                disabled={!form.showBillTo}
                onChange={(e) => updateField("billToLabel", e.target.value)}
                className="!py-1.5 !text-xs disabled:bg-gray-100 disabled:text-gray-400"
              />
            </div>
          </div>

          {/* Signature */}
          <div className="grid grid-cols-[140px_1fr] items-center gap-3">
            <span className="text-xs font-medium text-gray-700">Signature</span>
            <div className="flex items-center gap-3">
              <input
                type="checkbox"
                checked={form.showSignature}
                onChange={(e) => updateField("showSignature", e.target.checked)}
                className="h-4 w-4 rounded border-gray-300 text-green-600 focus:ring-green-500 shrink-0"
              />
              <Input
                type="text"
                value={form.signatureLabel}
                disabled={!form.showSignature}
                onChange={(e) => updateField("signatureLabel", e.target.value)}
                className="!py-1.5 !text-xs disabled:bg-gray-100 disabled:text-gray-400"
              />
            </div>
          </div>

          {/* Delivery To */}
          <div className="grid grid-cols-[140px_1fr] items-center gap-3">
            <span className="text-xs font-medium text-gray-700">
              Delivery To
            </span>
            <div className="flex items-center gap-3">
              <input
                type="checkbox"
                checked={form.showDeliveryTo}
                onChange={(e) =>
                  updateField("showDeliveryTo", e.target.checked)
                }
                className="h-4 w-4 rounded border-gray-300 text-green-600 focus:ring-green-500 shrink-0"
              />
              <Input
                type="text"
                value={form.deliveryToLabel}
                disabled={!form.showDeliveryTo}
                onChange={(e) => updateField("deliveryToLabel", e.target.value)}
                className="!py-1.5 !text-xs disabled:bg-gray-100 disabled:text-gray-400"
              />
            </div>
          </div>

          {/* Balance Due */}
          <div className="grid grid-cols-[140px_1fr] items-center gap-3">
            <span className="text-xs font-medium text-gray-700">
              Balance Due
            </span>
            <div className="flex items-center gap-3">
              <input
                type="checkbox"
                checked={form.showBalanceDue}
                onChange={(e) =>
                  updateField("showBalanceDue", e.target.checked)
                }
                className="h-4 w-4 rounded border-gray-300 text-green-600 focus:ring-green-500 shrink-0"
              />
              <Input
                type="text"
                value={form.balanceDueLabel}
                disabled={!form.showBalanceDue}
                onChange={(e) => updateField("balanceDueLabel", e.target.value)}
                className="!py-1.5 !text-xs disabled:bg-gray-100 disabled:text-gray-400"
              />
            </div>
          </div>

          {/* Customer Notes */}
          <div className="grid grid-cols-[140px_1fr] items-center gap-3">
            <span className="text-xs font-medium text-gray-700">
              Customer Notes
            </span>
            <label className="flex items-center gap-3 text-xs text-gray-700 cursor-pointer">
              <input
                type="checkbox"
                checked={form.showCustomerNotes}
                onChange={(e) =>
                  updateField("showCustomerNotes", e.target.checked)
                }
                className="h-4 w-4 rounded border-gray-300 text-green-600 focus:ring-green-500 shrink-0"
              />
              Show Customer Notes
            </label>
          </div>
        </div>

        <div className="border-t border-gray-100 pt-4">
          <PrimaryButton type="submit">Save</PrimaryButton>
        </div>
      </form>
    </div>
  );
};

export default DeliveryNotesSettings;
