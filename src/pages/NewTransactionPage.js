import { jsx, jsxs } from "react/jsx-runtime";
import { useNavigate } from "react-router-dom";
import { TransactionForm } from "../components";
const NewTransactionPage = () => {
  const navigate = useNavigate();
  return /* @__PURE__ */ jsxs("div", { className: "space-y-6 pb-24", children: [
    /* @__PURE__ */ jsxs("div", { children: [
      /* @__PURE__ */ jsx("h1", { className: "text-lg font-semibold text-slate-200", children: "Add transaction" }),
      /* @__PURE__ */ jsx("p", { className: "text-sm text-slate-400", children: "Capture spending or income." })
    ] }),
    /* @__PURE__ */ jsx("div", { children: /* @__PURE__ */ jsx(TransactionForm, { mode: "create", onSuccess: () => navigate("/") }) })
  ] });
};
export {
  NewTransactionPage
};
