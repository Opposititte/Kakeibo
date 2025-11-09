import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useState } from 'react';
import { useAppState } from '../hooks';
export const ManageCategoriesPanel = ({ onClose, initialType, onCategoryCreated }) => {
    const { state: { categories }, actions } = useAppState();
    const resolvedInitialType = initialType ?? 'expense';
    const [newCategoryName, setNewCategoryName] = useState('');
    const [newCategoryType, setNewCategoryType] = useState(resolvedInitialType);
    const [errors, setErrors] = useState(null);
    const [editNames, setEditNames] = useState({});
    const [editTypes, setEditTypes] = useState({});
    useEffect(() => {
        setNewCategoryType(resolvedInitialType);
    }, [resolvedInitialType]);
    useEffect(() => {
        setEditNames(categories.reduce((acc, category) => {
            acc[category.id] = category.name;
            return acc;
        }, {}));
        setEditTypes(categories.reduce((acc, category) => {
            acc[category.id] = category.type;
            return acc;
        }, {}));
    }, [categories]);
    const handleCreate = (event) => {
        event.preventDefault();
        setErrors(null);
        try {
            const createdCategory = actions.createCategory({ name: newCategoryName, type: newCategoryType });
            onCategoryCreated?.(createdCategory);
            setNewCategoryName('');
            setNewCategoryType(createdCategory.type);
        }
        catch (error) {
            setErrors(error instanceof Error ? error.message : 'Failed to create category');
        }
    };
    const handleSave = (category) => {
        setErrors(null);
        try {
            actions.updateCategory(category.id, {
                name: editNames[category.id] ?? category.name,
                type: editTypes[category.id] ?? category.type
            });
        }
        catch (error) {
            setErrors(error instanceof Error ? error.message : 'Failed to update category');
        }
    };
    const handleDelete = (category) => {
        setErrors(null);
        try {
            actions.deleteCategory(category.id);
        }
        catch (error) {
            setErrors(error instanceof Error ? error.message : 'Failed to delete category');
        }
    };
    const sortedCategories = [...categories].sort((a, b) => a.name.localeCompare(b.name));
    return (_jsx("div", { className: "fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/70 px-4", children: _jsxs("div", { className: "w-full max-w-lg rounded-3xl bg-slate-900 p-6 shadow-xl", children: [_jsxs("header", { className: "flex items-center justify-between", children: [_jsx("h2", { className: "text-lg font-semibold text-slate-100", children: "Manage categories" }), _jsx("button", { type: "button", onClick: onClose, className: "rounded-full bg-slate-800 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-slate-200 hover:bg-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/50", children: "Close" })] }), _jsx("div", { className: "mt-4 max-h-72 space-y-6 overflow-y-auto pr-1", children: [
                        {
                            title: 'Income categories',
                            emptyLabel: 'No income categories defined yet.',
                            items: sortedCategories.filter((category) => category.type === 'income')
                        },
                        {
                            title: 'Expense categories',
                            emptyLabel: 'No expense categories defined yet.',
                            items: sortedCategories.filter((category) => category.type === 'expense')
                        }
                    ].map((group) => (_jsxs("section", { className: "space-y-3", children: [_jsxs("header", { className: "flex items-center justify-between", children: [_jsx("h3", { className: "text-sm font-semibold text-slate-300", children: group.title }), _jsxs("span", { className: "text-xs text-slate-500", children: [group.items.length, " total"] })] }), group.items.length ? (group.items.map((category) => (_jsxs("div", { className: "space-y-2 rounded-2xl bg-slate-900/60 p-4 text-sm text-slate-200", children: [_jsxs("div", { className: "grid gap-2 sm:grid-cols-[1fr_auto_auto] sm:items-center", children: [_jsx("input", { value: editNames[category.id] ?? category.name, onChange: (event) => setEditNames((current) => ({
                                                    ...current,
                                                    [category.id]: event.target.value
                                                })), className: "rounded-2xl border border-slate-700 bg-slate-950 px-3 py-2 text-slate-100 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/30" }), _jsxs("select", { value: editTypes[category.id] ?? category.type, onChange: (event) => setEditTypes((current) => ({
                                                    ...current,
                                                    [category.id]: event.target.value
                                                })), className: "rounded-2xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs uppercase tracking-wider text-slate-100 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/30", children: [_jsx("option", { value: "income", children: "Income" }), _jsx("option", { value: "expense", children: "Expense" })] }), _jsxs("div", { className: "flex gap-2", children: [_jsx("button", { type: "button", onClick: () => handleSave(category), className: "flex-1 rounded-2xl bg-brand-secondary px-3 py-2 text-xs font-semibold uppercase tracking-wider text-white hover:bg-brand-secondary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-secondary/60", children: "Save" }), _jsx("button", { type: "button", onClick: () => handleDelete(category), className: "flex-1 rounded-2xl bg-rose-500/10 px-3 py-2 text-xs font-semibold uppercase tracking-wider text-rose-300 hover:bg-rose-500/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400/50", children: "Delete" })] })] }), category.isDefault && (_jsx("p", { className: "text-xs text-slate-500", children: "This category was provided by default; you can modify or remove it if it no longer fits." }))] }, category.id)))) : (_jsx("p", { className: "rounded-2xl bg-slate-900/60 px-4 py-3 text-xs text-slate-400", children: group.emptyLabel }))] }, group.title))) }), _jsxs("form", { onSubmit: handleCreate, className: "mt-4 space-y-3 rounded-2xl bg-slate-900/60 p-4", children: [_jsx("h3", { className: "text-sm font-semibold text-slate-200", children: "Add category" }), _jsx("input", { value: newCategoryName, onChange: (event) => setNewCategoryName(event.target.value), placeholder: "Category name", className: "w-full rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3 text-slate-100 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/30" }), _jsxs("select", { value: newCategoryType, onChange: (event) => setNewCategoryType(event.target.value), className: "w-full rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3 text-xs uppercase tracking-wider text-slate-100 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/30", children: [_jsx("option", { value: "income", children: "Income" }), _jsx("option", { value: "expense", children: "Expense" })] }), _jsx("button", { type: "submit", className: "w-full rounded-2xl bg-brand-primary px-4 py-2 text-xs font-semibold uppercase tracking-wider text-white hover:bg-brand-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/60", children: "Add" })] }), errors && (_jsx("p", { className: "mt-3 rounded-2xl bg-rose-500/10 px-4 py-3 text-xs text-rose-300", children: errors }))] }) }));
};
