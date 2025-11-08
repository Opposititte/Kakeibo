import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { TransactionForm } from '../components/TransactionForm';
import { useAppState } from '../hooks';
import { getTransactionById } from '../services';
export const EditTransactionPage = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [transaction, setTransaction] = useState(null);
    const [notFound, setNotFound] = useState(false);
    const { state: { selectedMonth } } = useAppState();
    useEffect(() => {
        if (!id)
            return;
        const record = getTransactionById(id);
        if (!record) {
            setNotFound(true);
            return;
        }
        setTransaction(record);
    }, [id, selectedMonth]);
    if (notFound) {
        return (_jsx("div", { className: "rounded-3xl bg-slate-900/60 p-6 text-center text-sm text-slate-300", children: "Transaction not found." }));
    }
    if (!transaction) {
        return (_jsx("div", { className: "rounded-3xl bg-slate-900/60 p-6 text-center text-sm text-slate-300", children: "Loading transaction\u2026" }));
    }
    return (_jsxs("div", { className: "pb-24", children: [_jsx("h1", { className: "text-lg font-semibold text-slate-200", children: "Edit transaction" }), _jsx("div", { className: "mt-4", children: _jsx(TransactionForm, { mode: "edit", transaction: transaction, onSuccess: () => navigate(-1) }) })] }));
};
