import { jsx, jsxs } from "react/jsx-runtime";
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { TransactionForm } from "../components/TransactionForm";
import { useAppState } from "../hooks";
import { getTransactionById } from "../services";
const EditTransactionPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [transaction, setTransaction] = useState(null);
  const [notFound, setNotFound] = useState(false);
  const {
    state: { selectedMonth }
  } = useAppState();
  useEffect(() => {
    if (!id) return;
    const record = getTransactionById(id);
    if (!record) {
      setNotFound(true);
      return;
    }
    setTransaction(record);
  }, [id, selectedMonth]);
  if (notFound) {
    return /* @__PURE__ */ jsx("div", { className: "rounded-3xl bg-slate-900/60 p-6 text-center text-sm text-slate-300", children: "Transaction not found." });
  }
  if (!transaction) {
    return /* @__PURE__ */ jsx("div", { className: "rounded-3xl bg-slate-900/60 p-6 text-center text-sm text-slate-300", children: "Loading transaction\u2026" });
  }
  return /* @__PURE__ */ jsxs("div", { className: "pb-24", children: [
    /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between", children: [
      /* @__PURE__ */ jsx("h1", { className: "text-lg font-semibold text-slate-200", children: "Edit transaction" }),
      /* @__PURE__ */ jsx(
        "button",
        {
          type: "button",
          onClick: () => navigate(-1),
          className: "rounded-full border border-white/20 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-slate-200 hover:border-white/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/60",
          children: "Back"
        }
      )
    ] }),
    /* @__PURE__ */ jsx("div", { className: "mt-4", children: /* @__PURE__ */ jsx(
      TransactionForm,
      {
        mode: "edit",
        transaction,
        onSuccess: () => navigate(-1)
      }
    ) })
  ] });
};
export {
  EditTransactionPage
};
