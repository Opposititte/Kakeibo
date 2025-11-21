import { jsx, jsxs } from "react/jsx-runtime";
import { useEffect, useMemo, useState } from "react";
import { Switch } from "@headlessui/react";
import { useNavigate } from "react-router-dom";
import { useAppState, useAuth } from "../hooks";
import { createId } from "../utils";
import { ProfileManager } from "../components/ProfileManager";
const SettingsPage = () => {
  const navigate = useNavigate();
  const {
    state: { settings },
    actions
  } = useAppState();
  const { signOut } = useAuth();
  const [currency, setCurrency] = useState(settings.currency);
  const [locale, setLocale] = useState(settings.locale);
  const [theme, setTheme] = useState(settings.theme);
  const [monthlyBudget, setMonthlyBudget] = useState(
    settings.monthlyBudget ? String(settings.monthlyBudget) : ""
  );
  const [allocationRows, setAllocationRows] = useState(
    () => Object.entries(settings.defaultAllocationPercentages).map(([label, percentage]) => ({
      id: createId("allocation-row"),
      label,
      percentage: String(percentage)
    }))
  );
  const [autoEnableAllocations, setAutoEnableAllocations] = useState(
    settings.autoEnableAllocations
  );
  const [confirmation, setConfirmation] = useState(null);
  useEffect(() => {
    setAllocationRows(
      Object.entries(settings.defaultAllocationPercentages).map(([label, percentage]) => ({
        id: createId("allocation-row"),
        label,
        percentage: String(percentage)
      }))
    );
  }, [settings.defaultAllocationPercentages]);
  useEffect(() => {
    setCurrency(settings.currency);
    setLocale(settings.locale);
  }, [settings.currency, settings.locale]);
  useEffect(() => {
    setTheme(settings.theme);
  }, [settings.theme]);
  const allocationTotal = useMemo(
    () => allocationRows.reduce((acc, row) => {
      const numeric = Number(row.percentage);
      return acc + (Number.isFinite(numeric) ? numeric : 0);
    }, 0),
    [allocationRows]
  );
  const handleAllocationChange = (id, updates) => {
    setAllocationRows(
      (rows) => rows.map((row) => row.id === id ? { ...row, ...updates } : row)
    );
  };
  const handleAddAllocationRow = () => {
    setAllocationRows((rows) => [
      ...rows,
      {
        id: createId("allocation-row"),
        label: `Allocation ${rows.length + 1}`,
        percentage: "0"
      }
    ]);
  };
  const handleRemoveAllocationRow = (id) => {
    setAllocationRows((rows) => rows.filter((row) => row.id !== id));
  };
  const handleSubmit = (event) => {
    event.preventDefault();
    const normalizedAllocations = allocationRows.map((row) => ({
      label: row.label.trim(),
      percentage: Number(row.percentage) || 0
    })).filter((row) => row.label.length > 0);
    const defaultAllocations = normalizedAllocations.reduce(
      (acc, row) => {
        acc[row.label] = row.percentage;
        return acc;
      },
      {}
    );
    actions.updateSettings({
      currency,
      locale,
      monthlyBudget: monthlyBudget ? Number(monthlyBudget) : void 0,
      defaultAllocationPercentages: defaultAllocations,
      autoEnableAllocations,
      theme
    });
    setConfirmation("Settings updated successfully");
    setTimeout(() => setConfirmation(null), 2e3);
  };
  return /* @__PURE__ */ jsxs("div", { className: "space-y-6 pb-24", children: [
    /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between gap-3", children: [
      /* @__PURE__ */ jsx(
        "button",
        {
          type: "button",
          onClick: () => navigate(-1),
          className: "rounded-full border border-white/20 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-slate-200 transition hover:border-brand-primary/60 hover:text-brand-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/40",
          children: "Back"
        }
      ),
      /* @__PURE__ */ jsx("h1", { className: "text-lg font-semibold text-slate-200", children: "Settings" })
    ] }),
    /* @__PURE__ */ jsx(ProfileManager, {}),
    /* @__PURE__ */ jsxs(
      "form",
      {
        onSubmit: handleSubmit,
        className: "space-y-5 rounded-3xl border border-white/20 bg-slate-900/60 p-5",
        children: [
          /* @__PURE__ */ jsxs("label", { className: "block text-sm text-slate-300", children: [
            "Currency",
            /* @__PURE__ */ jsx(
              "input",
              {
                value: currency,
                onChange: (event) => setCurrency(event.target.value.toUpperCase()),
                maxLength: 3,
                className: "mt-1 w-full rounded-2xl border border-white/20 bg-slate-900 px-4 py-3 uppercase text-slate-100 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/30"
              }
            ),
            /* @__PURE__ */ jsx("p", { className: "mt-1 text-xs text-slate-500", children: "Use the three-letter ISO code (e.g., USD, MXN, PHP)." })
          ] }),
          /* @__PURE__ */ jsxs("label", { className: "block text-sm text-slate-300", children: [
            "Locale",
            /* @__PURE__ */ jsx(
              "input",
              {
                value: locale,
                onChange: (event) => setLocale(event.target.value),
                className: "mt-1 w-full rounded-2xl border border-white/20 bg-slate-900 px-4 py-3 text-slate-100 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/30",
                placeholder: "ja-JP"
              }
            )
          ] }),
          /* @__PURE__ */ jsxs("label", { className: "block text-sm text-slate-300", children: [
            "Theme",
            /* @__PURE__ */ jsxs(
              "select",
              {
                value: theme,
                onChange: (event) => setTheme(event.target.value),
                className: "mt-1 w-full rounded-2xl border border-white/20 bg-slate-900 px-4 py-3 text-slate-100 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/30",
                children: [
                  /* @__PURE__ */ jsx("option", { value: "dark", children: "Dark" }),
                  /* @__PURE__ */ jsx("option", { value: "light", children: "Light" })
                ]
              }
            )
          ] }),
          /* @__PURE__ */ jsxs("label", { className: "block text-sm text-slate-300", children: [
            "Monthly Budget",
            /* @__PURE__ */ jsx(
              "input",
              {
                value: monthlyBudget,
                onChange: (event) => setMonthlyBudget(event.target.value),
                inputMode: "numeric",
                placeholder: "0",
                className: "mt-1 w-full rounded-2xl border border-white/20 bg-slate-900 px-4 py-3 text-slate-100 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/30"
              }
            )
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "rounded-3xl border border-white/20 bg-slate-800/40 p-4", children: [
            /* @__PURE__ */ jsxs("div", { className: "mb-3 flex items-center justify-between text-sm text-slate-300", children: [
              /* @__PURE__ */ jsx("span", { children: "Enable allocations by default" }),
              /* @__PURE__ */ jsx(
                Switch,
                {
                  checked: autoEnableAllocations,
                  onChange: setAutoEnableAllocations,
                  className: `relative inline-flex h-6 w-12 items-center rounded-full transition ${autoEnableAllocations ? "bg-brand-primary" : "bg-slate-700"}`,
                  children: /* @__PURE__ */ jsx(
                    "span",
                    {
                      className: `inline-block h-5 w-5 transform rounded-full bg-white transition ${autoEnableAllocations ? "translate-x-6" : "translate-x-1"}`
                    }
                  )
                }
              )
            ] }),
            /* @__PURE__ */ jsx("p", { className: "text-xs text-slate-400", children: "Applied when creating a new income transaction. You can adjust per entry." })
          ] }),
          /* @__PURE__ */ jsxs("section", { className: "space-y-3 rounded-3xl border border-white/20 bg-slate-900/60 p-4", children: [
            /* @__PURE__ */ jsxs("header", { className: "flex items-center justify-between", children: [
              /* @__PURE__ */ jsx("h2", { className: "text-sm font-semibold text-slate-200", children: "Allocation percentages" }),
              /* @__PURE__ */ jsx(
                "button",
                {
                  type: "button",
                  onClick: handleAddAllocationRow,
                  className: "rounded-full bg-brand-primary px-3 py-1 text-xs font-semibold uppercase tracking-wider text-white hover:bg-brand-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/60",
                  children: "Add"
                }
              )
            ] }),
            /* @__PURE__ */ jsxs(
              "p",
              {
                className: `text-xs ${allocationTotal > 100 ? "text-rose-400" : "text-slate-400"}`,
                children: [
                  "Total allocation: ",
                  allocationTotal,
                  "% (max 100%)"
                ]
              }
            ),
            /* @__PURE__ */ jsxs("div", { className: "space-y-3", children: [
              allocationRows.map((row) => /* @__PURE__ */ jsxs(
                "div",
                {
                  className: "grid gap-2 sm:grid-cols-[1fr_auto_auto]",
                  children: [
                    /* @__PURE__ */ jsx(
                      "input",
                      {
                        value: row.label,
                        onChange: (event) => handleAllocationChange(row.id, { label: event.target.value }),
                        placeholder: "Category name",
                        className: "rounded-2xl border border-white/20 bg-slate-900 px-4 py-3 text-slate-100 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/30"
                      }
                    ),
                    /* @__PURE__ */ jsx(
                      "input",
                      {
                        type: "text",
                        inputMode: "numeric",
                        value: row.percentage,
                        onChange: (event) => handleAllocationChange(row.id, {
                          percentage: event.target.value.replace(/[^0-9]/g, "")
                        }),
                        className: "w-full rounded-2xl border border-white/20 bg-slate-900 px-3 py-3 text-center text-slate-100 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/30 sm:w-24"
                      }
                    ),
                    /* @__PURE__ */ jsx(
                      "button",
                      {
                        type: "button",
                        onClick: () => {
                          if (window.confirm("Remove this allocation?")) {
                            handleRemoveAllocationRow(row.id);
                          }
                        },
                        className: "rounded-2xl bg-rose-500/10 px-4 py-3 text-xs font-semibold uppercase tracking-wider text-rose-300 hover:bg-rose-500/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400/50",
                        children: "Remove"
                      }
                    )
                  ]
                },
                row.id
              )),
              !allocationRows.length && /* @__PURE__ */ jsx("p", { className: "rounded-2xl bg-slate-900/70 px-4 py-3 text-xs text-slate-400", children: "No allocations defined. You can add as many categories as you need." })
            ] })
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "space-y-3", children: [
            /* @__PURE__ */ jsx(
              "button",
              {
                type: "submit",
                className: "w-full rounded-3xl bg-brand-primary px-6 py-3 text-sm font-semibold uppercase tracking-wider text-white shadow transition hover:bg-brand-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/60",
                children: "Save Settings"
              }
            ),
            /* @__PURE__ */ jsx(
              "button",
              {
                type: "button",
                onClick: signOut,
                className: "w-full rounded-3xl bg-rose-600 px-6 py-3 text-sm font-semibold uppercase tracking-wider text-white shadow transition hover:bg-rose-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400/60",
                children: "Log Out"
              }
            )
          ] }),
          confirmation && /* @__PURE__ */ jsx("p", { className: "rounded-2xl bg-emerald-500/10 px-4 py-3 text-xs font-semibold text-emerald-300", children: confirmation })
        ]
      }
    )
  ] });
};
export {
  SettingsPage
};
