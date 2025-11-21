import { jsx, jsxs } from "react/jsx-runtime";
import { useEffect, useMemo, useState } from "react";
const AllocationInputs = ({ value, onChange, disabled }) => {
  const [inputValues, setInputValues] = useState(() => {
    const entries = {};
    Object.entries(value).forEach(([key, percentage]) => {
      entries[key] = Number.isFinite(percentage) ? String(percentage) : "";
    });
    return entries;
  });
  const [errors, setErrors] = useState({});
  useEffect(() => {
    const next = {};
    Object.entries(value).forEach(([key, percentage]) => {
      next[key] = Number.isFinite(percentage) ? String(percentage) : "";
    });
    setInputValues(next);
  }, [value]);
  const total = useMemo(
    () => Object.values(value).reduce((acc, percentage) => acc + percentage, 0),
    [value]
  );
  const handleChange = (key, rawValue) => {
    if (disabled) return;
    if (!/^\d{0,3}$/.test(rawValue)) return;
    setInputValues((current) => ({ ...current, [key]: rawValue }));
    if (rawValue === "") {
      setErrors((current) => ({ ...current, [key]: "Enter a value" }));
      return;
    }
    const parsed = Number(rawValue);
    if (!Number.isFinite(parsed) || parsed < 0 || parsed > 100) {
      setErrors((current) => ({ ...current, [key]: "0-100 only" }));
      return;
    }
    setErrors((current) => ({ ...current, [key]: null }));
    onChange({ ...value, [key]: parsed });
  };
  return /* @__PURE__ */ jsxs("fieldset", { className: "space-y-3 rounded-3xl bg-slate-900/60 p-4", children: [
    /* @__PURE__ */ jsxs("legend", { className: "text-sm font-semibold text-slate-200", children: [
      "Allocation percentages ",
      /* @__PURE__ */ jsx("span", { className: "text-xs text-slate-400", children: "(max 100%)" })
    ] }),
    /* @__PURE__ */ jsx("div", { className: "grid grid-cols-3 gap-3 text-xs font-medium text-slate-400", children: Object.entries(value).map(([key, percentage]) => /* @__PURE__ */ jsxs("label", { className: "flex flex-col gap-1", children: [
      /* @__PURE__ */ jsx("span", { className: "capitalize text-slate-300", children: key }),
      /* @__PURE__ */ jsxs("div", { children: [
        /* @__PURE__ */ jsx(
          "input",
          {
            type: "text",
            inputMode: "numeric",
            disabled,
            value: inputValues[key] ?? "",
            onChange: (event) => handleChange(key, event.target.value),
            className: "w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-center text-slate-100 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/30"
          }
        ),
        errors[key] && /* @__PURE__ */ jsx("p", { className: "mt-1 text-xs text-rose-300", role: "alert", children: errors[key] })
      ] })
    ] }, key)) }),
    /* @__PURE__ */ jsxs(
      "p",
      {
        className: `text-xs font-semibold ${total > 100 ? "text-rose-400" : "text-slate-400"}`,
        "aria-live": "polite",
        children: [
          "Total allocation: ",
          total,
          "%"
        ]
      }
    )
  ] });
};
export {
  AllocationInputs
};
