import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from 'react';
import { useProfiles } from '../hooks';
export const ProfileManager = () => {
    const { profiles, activeProfileId, createProfile, renameProfile, removeProfile, selectProfile } = useProfiles();
    const [newProfileName, setNewProfileName] = useState('');
    const [editingProfileId, setEditingProfileId] = useState(null);
    const [editingName, setEditingName] = useState('');
    const [error, setError] = useState(null);
    const handleCreateProfile = (event) => {
        event.preventDefault();
        try {
            createProfile(newProfileName || 'Profile');
            setNewProfileName('');
            setError(null);
        }
        catch (creationError) {
            setError(creationError instanceof Error ? creationError.message : 'Failed to create profile');
        }
    };
    const startEditing = (profileId, currentName) => {
        setEditingProfileId(profileId);
        setEditingName(currentName);
        setError(null);
    };
    const cancelEditing = () => {
        setEditingProfileId(null);
        setEditingName('');
    };
    const handleRename = (event) => {
        event.preventDefault();
        if (!editingProfileId)
            return;
        try {
            renameProfile(editingProfileId, editingName);
            cancelEditing();
            setError(null);
        }
        catch (renameError) {
            setError(renameError instanceof Error ? renameError.message : 'Failed to rename profile');
        }
    };
    const handleSelect = (profileId) => {
        try {
            selectProfile(profileId);
            setError(null);
        }
        catch (selectionError) {
            setError(selectionError instanceof Error ? selectionError.message : 'Failed to switch profile');
        }
    };
    const handleRemove = (profileId) => {
        try {
            removeProfile(profileId);
            if (editingProfileId === profileId) {
                cancelEditing();
            }
            setError(null);
        }
        catch (removalError) {
            setError(removalError instanceof Error ? removalError.message : 'Failed to delete profile');
        }
    };
    return (_jsxs("section", { className: "space-y-4 rounded-3xl border border-white/20 bg-slate-900/60 p-5", children: [_jsxs("header", { children: [_jsx("h2", { className: "text-base font-semibold text-slate-200", children: "Profiles" }), _jsx("p", { className: "text-sm text-slate-400", children: "Maintain separate household budgets for different people or scenarios." })] }), _jsxs("form", { onSubmit: handleCreateProfile, className: "grid gap-3 sm:grid-cols-[2fr_1fr]", children: [_jsxs("label", { className: "flex flex-col text-sm text-slate-300", children: [_jsx("span", { children: "New profile name" }), _jsx("input", { value: newProfileName, onChange: (event) => setNewProfileName(event.target.value), placeholder: "e.g. Parents", className: "mt-2 w-full rounded-2xl border border-white/20 bg-slate-900 px-4 py-3 text-slate-100 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/30" })] }), _jsx("button", { type: "submit", className: "rounded-3xl bg-brand-primary px-6 py-3 text-xs font-semibold uppercase tracking-wider text-white shadow transition hover:bg-brand-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/60", children: "Add profile" })] }), _jsx("div", { className: "space-y-3", children: profiles.map((profile) => {
                    const isActive = profile.id === activeProfileId;
                    const isEditing = editingProfileId === profile.id;
                    return (_jsxs("div", { className: "rounded-2xl border border-white/20 bg-slate-900/70 p-4", children: [_jsxs("div", { className: "flex flex-wrap items-center justify-between gap-3", children: [_jsxs("div", { children: [_jsx("p", { className: "text-sm font-semibold text-slate-200", children: profile.name }), _jsx("p", { className: "text-xs text-slate-500", children: isActive ? 'Active profile' : 'Inactive' })] }), _jsxs("div", { className: "flex flex-wrap gap-2 text-xs font-semibold uppercase tracking-wider", children: [!isActive && (_jsx("button", { type: "button", onClick: () => handleSelect(profile.id), className: "rounded-2xl bg-slate-800 px-3 py-2 text-slate-200 hover:bg-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/50", children: "Switch" })), _jsx("button", { type: "button", onClick: () => startEditing(profile.id, profile.name), className: "rounded-2xl bg-slate-800 px-3 py-2 text-slate-200 hover:bg-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/50", children: "Rename" }), _jsx("button", { type: "button", disabled: profiles.length <= 1, onClick: () => handleRemove(profile.id), className: "rounded-2xl bg-rose-500/10 px-3 py-2 text-rose-300 transition hover:bg-rose-500/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400/50 disabled:cursor-not-allowed disabled:opacity-50", children: "Delete" })] })] }), isEditing && (_jsxs("form", { onSubmit: handleRename, className: "mt-3 flex flex-col gap-2 text-sm text-slate-300", children: [_jsxs("label", { className: "flex flex-col", children: [_jsx("span", { children: "Profile name" }), _jsx("input", { value: editingName, onChange: (event) => setEditingName(event.target.value), className: "mt-1 w-full rounded-2xl border border-white/20 bg-slate-900 px-4 py-3 text-slate-100 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/30" })] }), _jsxs("div", { className: "flex gap-2 text-xs font-semibold uppercase tracking-wider", children: [_jsx("button", { type: "submit", className: "flex-1 rounded-2xl bg-brand-primary px-4 py-3 text-white hover:bg-brand-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/60", children: "Save" }), _jsx("button", { type: "button", onClick: cancelEditing, className: "flex-1 rounded-2xl bg-slate-800 px-4 py-3 text-slate-200 hover:bg-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/50", children: "Cancel" })] })] }))] }, profile.id));
                }) }), error && (_jsx("p", { className: "rounded-2xl bg-rose-500/10 px-4 py-3 text-xs text-rose-300", children: error }))] }));
};



