import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useNavigate } from 'react-router-dom';
import { TransactionForm } from '../components/TransactionForm';
export const NewTransactionPage = () => {
    const navigate = useNavigate();
    return (_jsxs("div", { className: "pb-24", children: [_jsx("h1", { className: "text-lg font-semibold text-slate-200", children: "Add transaction" }), _jsx("div", { className: "mt-4", children: _jsx(TransactionForm, { mode: "create", onSuccess: () => navigate('/') }) })] }));
};
