import { jsx, jsxs } from "react/jsx-runtime";
import { useEffect, useState } from "react";
import { formatAmountInput, formatCurrency, parseNumericInput } from "../utils";
const PreSavingsPanel = ({
  totalAmount,
  currency,
  locale,
  folders,
  entriesByFolder,
  onReserve,
  onCreateFolder,
  onDeleteFolder,
  onEditEntry,
  onDeleteEntry
}) => {
  const [amountInput, setAmountInput] = useState("");
  const [note, setNote] = useState("");
  const [selectedFolderId, setSelectedFolderId] = useState("");
  const [formError, setFormError] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [showFolderForm, setShowFolderForm] = useState(false);
  const [newFolderName, setNewFolderName] = useState("");
  const [folderError, setFolderError] = useState(null);
  const [creatingFolder, setCreatingFolder] = useState(false);
  useEffect(() => {
    if (!folders.length) {
      setSelectedFolderId("");
      return;
    }
    if (!folders.some((folder) => folder.id === selectedFolderId)) {
      setSelectedFolderId(folders[0].id);
    }
  }, [folders, selectedFolderId]);
  const selectedFolderEntries = entriesByFolder[selectedFolderId] ?? [];
  const handleReserve = async (event) => {
    event.preventDefault();
    setFormError(null);
    if (!selectedFolderId) {
      setFormError("Select a folder first");
      return;
    }
    const parsedAmount = parseNumericInput(amountInput);
    if (parsedAmount === null || parsedAmount <= 0) {
      setFormError("Enter an amount greater than zero");
      return;
    }
    try {
      setSubmitting(true);
      await onReserve({
        folderId: selectedFolderId,
        amount: parsedAmount,
        note: note.trim() ? note.trim() : void 0
      });
      setAmountInput("");
      setNote("");
    } catch (error) {
      setFormError(error instanceof Error ? error.message : "Failed to reserve");
    } finally {
      setSubmitting(false);
    }
  };
  const handleCreateFolder = async () => {
    const trimmed = newFolderName.trim();
    if (!trimmed) {
      setFolderError("Name is required");
      return;
    }
    setFolderError(null);
    try {
      setCreatingFolder(true);
      const result = await onCreateFolder(trimmed);
      if (result?.id) {
        setSelectedFolderId(result.id);
      }
      setNewFolderName("");
      setShowFolderForm(false);
    } catch (error) {
      setFolderError(error instanceof Error ? error.message : "Failed to add folder");
    } finally {
      setCreatingFolder(false);
    }
  };
  const handleDeleteFolder = async () => {
    if (!selectedFolderId) {
      setFormError("Select a folder first");
      return;
    }
    if (window.confirm(
      selectedFolderEntries.length ? "This folder has entries. Delete it? Entries will remain as raw transactions." : "Delete this folder?"
    )) {
      try {
        await onDeleteFolder(selectedFolderId);
        setSelectedFolderId("");
      } catch (error) {
        setFormError(error instanceof Error ? error.message : "Failed to delete folder");
      }
    }
  };
  return /* @__PURE__ */ jsxs("div", { className: "rounded-3xl border border-white/20 bg-slate-900/60 p-4", children: [
    /* @__PURE__ */ jsxs("div", { className: "flex flex-col gap-1", children: [
      /* @__PURE__ */ jsx("p", { className: "text-xs font-semibold uppercase tracking-wider text-slate-400", children: "Pre-savings" }),
      /* @__PURE__ */ jsx("p", { className: "text-3xl font-semibold text-slate-100", children: formatCurrency(totalAmount, locale, currency) })
    ] }),
    /* @__PURE__ */ jsxs("div", { className: "mt-3 text-xs uppercase tracking-wider text-slate-400", children: [
      "Active folder:",
      " ",
      /* @__PURE__ */ jsx("span", { className: "text-slate-200", children: folders.find((folder) => folder.id === selectedFolderId)?.name ?? "None selected" })
    ] }),
    /* @__PURE__ */ jsxs("form", { onSubmit: handleReserve, className: "mt-4 space-y-3", children: [
      /* @__PURE__ */ jsxs("label", { className: "block text-sm text-slate-300", children: [
        "Amount",
        /* @__PURE__ */ jsx(
          "input",
          {
            value: amountInput,
            onChange: (event) => setAmountInput(formatAmountInput(event.target.value)),
            inputMode: "decimal",
            placeholder: "0",
            className: "mt-2 w-full rounded-2xl border border-white/20 bg-slate-900 px-4 py-3 text-right text-2xl font-semibold text-slate-100 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/30"
          }
        )
      ] }),
      /* @__PURE__ */ jsxs("label", { className: "block text-sm text-slate-300", children: [
        "Label (optional)",
        /* @__PURE__ */ jsx(
          "input",
          {
            value: note,
            onChange: (event) => setNote(event.target.value),
            placeholder: "e.g. Emergency fund",
            className: "mt-2 w-full rounded-2xl border border-white/20 bg-slate-900 px-4 py-3 text-slate-100 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/30"
          }
        )
      ] }),
      formError && /* @__PURE__ */ jsx("p", { className: "rounded-2xl bg-rose-500/10 px-4 py-2 text-sm text-rose-300", children: formError }),
      /* @__PURE__ */ jsx(
        "button",
        {
          type: "submit",
          disabled: submitting || !folders.length,
          className: "w-full rounded-3xl bg-brand-primary px-6 py-3 text-sm font-semibold uppercase tracking-wider text-white transition hover:bg-brand-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/60 disabled:cursor-not-allowed disabled:opacity-70",
          children: submitting ? "Saving..." : "Reserve now"
        }
      )
    ] }),
    /* @__PURE__ */ jsxs("div", { className: "mt-6 space-y-3 rounded-3xl border border-white/20 bg-slate-900/50 p-4", children: [
      /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between gap-2", children: [
        /* @__PURE__ */ jsx("h3", { className: "text-sm font-semibold text-slate-200", children: "Folders" }),
        /* @__PURE__ */ jsxs("div", { className: "flex gap-2", children: [
          /* @__PURE__ */ jsx(
            "button",
            {
              type: "button",
              onClick: () => setShowFolderForm((value) => !value),
              className: "rounded-full bg-slate-800 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-slate-200 hover:bg-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/50",
              children: showFolderForm ? "Close" : "New folder"
            }
          ),
          /* @__PURE__ */ jsx(
            "button",
            {
              type: "button",
              onClick: handleDeleteFolder,
              disabled: !selectedFolderId,
              className: "rounded-full bg-rose-600 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-white transition hover:bg-rose-500 disabled:cursor-not-allowed disabled:opacity-50",
              children: "Delete folder"
            }
          )
        ] })
      ] }),
      showFolderForm && /* @__PURE__ */ jsxs("div", { className: "rounded-2xl border border-dashed border-white/20 p-3", children: [
        /* @__PURE__ */ jsxs("label", { className: "block text-xs font-semibold uppercase tracking-wider text-slate-400", children: [
          "Folder name",
          /* @__PURE__ */ jsx(
            "input",
            {
              value: newFolderName,
              onChange: (event) => setNewFolderName(event.target.value),
              className: "mt-2 w-full rounded-2xl border border-white/20 bg-slate-900 px-4 py-2 text-sm text-slate-100 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/30"
            }
          )
        ] }),
        folderError && /* @__PURE__ */ jsx("p", { className: "mt-2 text-xs text-rose-300", children: folderError }),
        /* @__PURE__ */ jsxs("div", { className: "mt-3 flex gap-2", children: [
          /* @__PURE__ */ jsx(
            "button",
            {
              type: "button",
              onClick: handleCreateFolder,
              disabled: creatingFolder,
              className: "flex-1 rounded-2xl bg-brand-primary px-4 py-2 text-xs font-semibold uppercase tracking-wider text-white hover:bg-brand-primary/90 disabled:opacity-60",
              children: creatingFolder ? "Saving..." : "Save folder"
            }
          ),
          /* @__PURE__ */ jsx(
            "button",
            {
              type: "button",
              className: "flex-1 rounded-2xl border border-white/20 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-slate-200 hover:border-slate-400",
              onClick: () => {
                setShowFolderForm(false);
                setNewFolderName("");
                setFolderError(null);
              },
              children: "Cancel"
            }
          )
        ] })
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "grid gap-2 sm:grid-cols-2", children: [
        folders.map((folder) => /* @__PURE__ */ jsxs(
          "div",
          {
            className: `cursor-pointer rounded-2xl border px-4 py-3 ${selectedFolderId === folder.id ? "border-brand-primary bg-brand-primary/10" : "border-white/20 bg-slate-900/70 hover:border-slate-400"}`,
            onClick: () => setSelectedFolderId(folder.id),
            children: [
              /* @__PURE__ */ jsx("p", { className: "text-sm font-semibold text-slate-200", children: folder.name }),
              /* @__PURE__ */ jsx("p", { className: "text-base font-semibold text-slate-100", children: formatCurrency(folder.total, locale, currency) })
            ]
          },
          folder.id
        )),
        !folders.length && /* @__PURE__ */ jsx("p", { className: "rounded-2xl border border-dashed border-white/20 px-4 py-3 text-xs text-slate-400", children: "Create a folder to start reserving." })
      ] })
    ] }),
    /* @__PURE__ */ jsxs("div", { className: "mt-6 space-y-3 rounded-3xl border border-white/20 bg-slate-900/40 p-4", children: [
      /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between", children: [
        /* @__PURE__ */ jsx("h3", { className: "text-sm font-semibold text-slate-200", children: "Folder details" }),
        /* @__PURE__ */ jsxs("p", { className: "text-xs text-slate-400", children: [
          selectedFolderEntries.length,
          " item",
          selectedFolderEntries.length === 1 ? "" : "s"
        ] })
      ] }),
      selectedFolderEntries.length === 0 ? /* @__PURE__ */ jsx("p", { className: "text-xs text-slate-500", children: "No entries yet." }) : /* @__PURE__ */ jsx("ul", { className: "space-y-2 text-sm", children: selectedFolderEntries.map((entry) => /* @__PURE__ */ jsx(
        "li",
        {
          className: "rounded-2xl bg-slate-900/60 px-3 py-2",
          children: /* @__PURE__ */ jsxs("div", { className: "flex items-start justify-between gap-3", children: [
            /* @__PURE__ */ jsxs("div", { children: [
              /* @__PURE__ */ jsx("p", { className: "font-semibold text-slate-100", children: entry.note ?? "Untitled entry" }),
              /* @__PURE__ */ jsx("p", { className: "text-xs text-slate-500", children: new Date(entry.createdAt).toLocaleDateString() }),
              /* @__PURE__ */ jsx("p", { className: "text-sm font-semibold text-slate-100", children: formatCurrency(entry.amount, locale, currency) })
            ] }),
            /* @__PURE__ */ jsxs("div", { className: "flex flex-col gap-1 text-xs", children: [
              /* @__PURE__ */ jsx(
                "button",
                {
                  type: "button",
                  onClick: () => onEditEntry?.(entry),
                  className: "rounded-full border border-white/20 px-2 py-1 uppercase tracking-wider text-slate-200 hover:border-white/40 disabled:opacity-40",
                  disabled: !entry.transactionId,
                  children: "Edit"
                }
              ),
              /* @__PURE__ */ jsx(
                "button",
                {
                  type: "button",
                  onClick: () => {
                    if (window.confirm("Remove this entry?")) {
                      onDeleteEntry?.(entry);
                    }
                  },
                  className: "rounded-full border border-rose-500 px-2 py-1 uppercase tracking-wider text-rose-300 hover:bg-rose-500/10",
                  children: "Remove"
                }
              )
            ] })
          ] })
        },
        entry.id
      )) })
    ] })
  ] });
};
export {
  PreSavingsPanel
};
