// src/admin/components/accounts/common/LineItemsTable.jsx
import React from "react";
import { Plus, Trash2 } from "lucide-react";
import SearchableSelect from "../../../../components/common/SearchableSelect";

const numberInputCls =
  "w-full px-2 py-1.5 !text-[12px] !text-right bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-md text-gray-800 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-green-500/30 focus:border-green-400 transition tabular-nums " +
  "[appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none";

const compactSelectCls =
  "w-full px-1.5 py-1.5 text-[11px] bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-md text-gray-800 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-green-500/30 focus:border-green-400 transition cursor-pointer";

const DEFAULT_TAX_TYPES = [
  { value: "Exempt", label: "Exempt" },
  { value: "Out of Scope", label: "Out of Scope" },
  { value: "Output Tax", label: "Output Tax" },
  { value: "Input Tax", label: "Input Tax" },
  { value: "Zero Rated Tax", label: "Zero Rated Tax" },
];

/* Default line math (qty * rate, minus discount, then tax on taxable) */
const defaultLineSubtotal = (i) => (Number(i.qty) || 0) * (Number(i.rate) || 0);
const defaultLineDiscount = (i) => {
  const sub = defaultLineSubtotal(i);
  return i.discountType === "amount"
    ? Number(i.discount) || 0
    : sub * ((Number(i.discount) || 0) / 100);
};
const defaultLineTaxable = (i) =>
  Math.max(defaultLineSubtotal(i) - defaultLineDiscount(i), 0);
const defaultLineAmount = (i) =>
  defaultLineTaxable(i) + defaultLineTaxable(i) * ((Number(i.tax) || 0) / 100);

export default function LineItemsTable({
  items = [],
  onChange,
  itemOptions = [],
  currencies = [],
  taxTypes = DEFAULT_TAX_TYPES,
  allowedTaxTypes, // NEW: array of strings, e.g. ["Exempt", "Input Tax"] — filters taxTypes
  accountOptions = [],
  onAddNewItem,
  defaultCurrency = "",
  emptyItem,
  lockAccount = false,
  liveErrors = {},
  taxLabel = "Taxes",
  showDiscount = true,
  showCurrency = true,
  showTaxType = true,
  showAccount = false,
  taxPrefill = { "Output Tax": 5, "Input Tax": 5 },
  addButtonLabel = "Add row",
  lineAmountFn,
  lineAmountsOnly = false,
  disabled = false,
  qtyKey = "qty",
  discountTypes = [
    { value: "percentage", label: "%" },
    { value: "amount", label: "Amt" },
  ],
  extraColumn,
}) {
  /* Filter the tax type options by `allowedTaxTypes` if provided. */
  const effectiveTaxTypes = React.useMemo(() => {
    if (!Array.isArray(allowedTaxTypes) || allowedTaxTypes.length === 0) {
      return taxTypes;
    }
    const allowed = new Set(allowedTaxTypes);
    return taxTypes.filter((t) => allowed.has(t.value));
  }, [taxTypes, allowedTaxTypes]);

  const calcAmount = (item) => {
    if (lineAmountFn) return lineAmountFn(item);
    if (lineAmountsOnly) {
      return (Number(item.qty) || 0) * (Number(item.rate) || 0);
    }
    return defaultLineAmount(item);
  };

  const update = (index, patch) => {
    const next = items.map((it, i) => (i === index ? { ...it, ...patch } : it));
    onChange(next);
  };

  const handleItemSelect = (index, val) => {
    const match = itemOptions.find((it) => String(it.value) === String(val));
    if (!match) {
      update(index, { itemId: null, name: "" });
      return;
    }
    update(index, {
      itemId: match.value,
      name: match.label,
      rate: Number(match.rate) || 0,
      description: match.description || items[index]?.description || "",
      currency: match.currency || items[index]?.currency || defaultCurrency,
      tax: Number(match.tax) || 0,
      account: match.account || items[index]?.account || "",
      taxType: match.taxType || (Number(match.tax) > 0 ? "Output Tax" : "Exempt"),
    });
  };

  const handleTaxTypeChange = (index, taxTypeValue) => {
    const prefilled = taxPrefill?.[taxTypeValue];
    update(index, {
      taxType: taxTypeValue,
      tax: prefilled !== undefined ? Number(prefilled) : 0,
    });
  };

  const addRow = () => onChange([...items, emptyItem(defaultCurrency)]);

  const removeRow = (index) => {
    if (items.length <= 1) return;
    onChange(items.filter((_, i) => i !== index));
  };

  return (
    <>
      <div className="overflow-x-auto -mx-5 sm:-mx-6 px-5 sm:px-6">
        <table className="w-full border-collapse text-xs md:text-[12px]">
          <thead>
            <tr className="bg-gray-50 dark:bg-gray-700/50 border-y border-gray-200 dark:border-gray-700">
              <th className="text-center text-[10px] md:text-[11px] font-semibold text-gray-500 dark:text-gray-400 py-2.5 w-8">
                #
              </th>
              <th className="text-left text-[10px] md:text-[11px] font-semibold text-gray-500 dark:text-gray-400 py-2.5 px-2 min-w-[180px]">
                Item
              </th>
              {showAccount && (
                <th className="text-left text-[10px] md:text-[11px] font-semibold text-gray-500 dark:text-gray-400 py-2.5 px-2 w-36">
                  Account
                </th>
              )}
              <th className="text-right text-[10px] md:text-[11px] font-semibold text-gray-500 dark:text-gray-400 py-2.5 px-2 w-16">
                Qty
              </th>
              <th className="text-right text-[10px] md:text-[11px] font-semibold text-gray-500 dark:text-gray-400 py-2.5 px-2 w-24">
                Rate
              </th>
              {showCurrency && (
                <th className="text-left text-[10px] md:text-[11px] font-semibold text-gray-500 dark:text-gray-400 py-2.5 px-2 w-24">
                  Currency
                </th>
              )}
              {showDiscount && (
                <th className="text-left text-[10px] md:text-[11px] font-semibold text-gray-500 dark:text-gray-400 py-2.5 px-2 w-32">
                  Discount
                </th>
              )}
              {showTaxType && (
                <th className="text-left text-[10px] md:text-[11px] font-semibold text-gray-500 dark:text-gray-400 py-2.5 px-2 w-44">
                  {taxLabel}
                </th>
              )}
              {extraColumn && (
                <th
                  className="text-left text-[10px] md:text-[11px] font-semibold text-gray-500 dark:text-gray-400 py-2.5 px-2"
                  style={{ width: extraColumn.width || "w-36" }}
                >
                  {extraColumn.header}
                </th>
              )}
              <th className="text-right text-[10px] md:text-[11px] font-semibold text-gray-500 dark:text-gray-400 py-2.5 px-2 w-24">
                Amount
              </th>
              <th className="w-8 py-2.5" />
            </tr>
          </thead>
          <tbody>
            {items.map((item, index) => {
              const currentTaxType =
                effectiveTaxTypes.find(
                  (t) => t.value === item.taxType,
                )?.value || effectiveTaxTypes[0]?.value || "Exempt";

              return (
                <tr
                  key={item.id ?? index}
                  className="align-top group border-b border-gray-200 dark:border-gray-700"
                >
                  <td className="text-center py-2.5 text-gray-400 tabular-nums">
                    {index + 1}
                  </td>
                  <td className="py-2.5 px-2 min-w-0">
                    <SearchableSelect
                      value={item.itemId ?? ""}
                      onChange={(val) => handleItemSelect(index, val)}
                      options={itemOptions}
                      placeholder="Select item…"
                      onAddNew={onAddNewItem ? () => onAddNewItem(index) : undefined}
                      addNewLabel={onAddNewItem ? "Add new item" : undefined}
                    />
                    {liveErrors[`items.${index}.itemId`] && (
                      <p className="text-[10.5px] text-red-600 dark:text-red-400 mt-1">
                        {liveErrors[`items.${index}.itemId`]}
                      </p>
                    )}
                    <input
                      type="text"
                      placeholder="Description (optional)"
                      className="w-full mt-1 px-1.5 py-1 text-[11px] bg-transparent border border-transparent hover:border-gray-200 dark:hover:border-gray-600 focus:border-green-400 focus:bg-white dark:focus:bg-gray-900 rounded-md text-gray-600 dark:text-gray-300 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-green-500/20 transition"
                      value={item.description || ""}
                      onChange={(e) => update(index, { description: e.target.value })}
                    />
                  </td>

                  {showAccount && (
                    <td className="py-2.5 px-2">
                      <SearchableSelect
                        value={item.account ?? ""}
                        onChange={(val) => update(index, { account: val })}
                        options={accountOptions}
                        placeholder="Account"
                        clearable={false}
                        disabled={lockAccount}
                      />
                    </td>
                  )}

                  <td className="py-2.5 px-2">
                    <input
                      type="number"
                      min="0"
                      className={numberInputCls}
                      value={item[qtyKey] ?? 0}
                      onChange={(e) =>
                        update(index, { [qtyKey]: Number(e.target.value) })
                      }
                    />
                  </td>

                  <td className="py-2.5 px-2">
                    <input
                      type="number"
                      min="0"
                      className={numberInputCls}
                      value={item.rate}
                      onChange={(e) => update(index, { rate: Number(e.target.value) })}
                    />
                  </td>

                  {showCurrency && (
                    <td className="py-2.5 px-2">
                      <SearchableSelect
                        value={item.currency ?? defaultCurrency}
                        onChange={(val) => update(index, { currency: val })}
                        options={currencies}
                        clearable={false}
                      />
                    </td>
                  )}

                  {showDiscount && (
                    <td className="py-2.5 px-2">
                      <div className="flex items-center gap-1">
                        <input
                          type="number"
                          min="0"
                          className="w-16 px-1.5 py-1.5 text-[11px] text-right bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-md text-gray-800 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-green-500/30 focus:border-green-400 tabular-nums [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                          placeholder="0"
                          value={item.discount || ""}
                          onChange={(e) =>
                            update(index, { discount: Number(e.target.value) || 0 })
                          }
                        />
                        {discountTypes.length > 1 && (
                          <select
                            value={item.discountType || discountTypes[0].value}
                            onChange={(e) =>
                              update(index, { discountType: e.target.value })
                            }
                            className="w-14 px-1 py-1.5 text-[11px] bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-md text-gray-800 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-green-500/30 focus:border-green-400 cursor-pointer"
                          >
                            {discountTypes.map((d) => (
                              <option key={d.value} value={d.value}>
                                {d.value === "amount"
                                  ? item.currency || "Amt"
                                  : d.label}
                              </option>
                            ))}
                          </select>
                        )}
                      </div>
                    </td>
                  )}

                  {showTaxType && (
                    <td className="py-2.5 px-2">
                      <div className="flex items-center gap-1">
                        <select
                          value={currentTaxType}
                          onChange={(e) =>
                            handleTaxTypeChange(index, e.target.value)
                          }
                          className={`${compactSelectCls} flex-1 min-w-0`}
                        >
                          {effectiveTaxTypes.map((t) => (
                            <option key={t.value} value={t.value}>
                              {t.label}
                            </option>
                          ))}
                        </select>
                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          title="Tax %"
                          placeholder="%"
                          className="w-12 shrink-0 px-1 py-1.5 text-[11px] text-right bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-md text-gray-800 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-green-500/30 focus:border-green-400 tabular-nums [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                          value={item.tax || ""}
                          onChange={(e) =>
                            update(index, { tax: Number(e.target.value) || 0 })
                          }
                        />
                      </div>
                    </td>
                  )}

                  {extraColumn && (
                    <td className="py-2.5 px-2">{extraColumn.cell(item, index)}</td>
                  )}

                  <td className="text-right py-2.5 px-2 font-medium text-gray-800 dark:text-gray-100 tabular-nums whitespace-nowrap">
                    {calcAmount(item).toFixed(2)}
                  </td>

                  <td className="py-2.5 text-center">
                    <button
                      type="button"
                      onClick={() => removeRow(index)}
                      disabled={items.length === 1 || disabled}
                      className="p-1 text-gray-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-md transition-colors opacity-0 group-hover:opacity-100 disabled:opacity-0"
                      title="Remove line"
                      aria-label="Remove line"
                    >
                      <Trash2 size={13} />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="pt-3 pb-5">
        <button
          type="button"
          onClick={addRow}
          disabled={disabled}
          className="inline-flex items-center gap-1.5 px-4 py-1.5 text-xs md:text-sm font-semibold text-white bg-green-500 hover:bg-green-600 rounded-full shadow-md hover:shadow-lg transition-all disabled:opacity-60"
        >
          <Plus size={13} /> {addButtonLabel}
        </button>
      </div>
    </>
  );
}

export {
  defaultLineSubtotal as lineSubtotal,
  defaultLineDiscount as lineDiscount,
  defaultLineTaxable as lineTaxable,
  defaultLineAmount as lineAmount,
};