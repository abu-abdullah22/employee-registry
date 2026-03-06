import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../api';
import { CreateEmployee, Spouse, Child } from '../types';
import toast from 'react-hot-toast';

const emptyForm: CreateEmployee = {
    name: '', nid: '', phone: '', department: '', basicSalary: 0,
    spouse: null, children: []
};

export default function EmployeeFormPage() {
    const { id } = useParams();
    const isEdit = Boolean(id);
    const navigate = useNavigate();
    const [form, setForm] = useState<CreateEmployee>({ ...emptyForm });
    const [hasSpouse, setHasSpouse] = useState(false);
    const [loading, setLoading] = useState(false);
    const [errors, setErrors] = useState<Record<string, string>>({});

    useEffect(() => {
        if (isEdit) {
            api.get(`/employees/${id}`).then(res => {
                const e = res.data;
                setForm({
                    name: e.name, nid: e.nid, phone: e.phone,
                    department: e.department, basicSalary: e.basicSalary,
                    spouse: e.spouse ? { name: e.spouse.name, nid: e.spouse.nid } : null,
                    children: e.children?.map((c: Child) => ({
                        name: c.name,
                        dateOfBirth: c.dateOfBirth?.split('T')[0] || ''
                    })) || []
                });
                setHasSpouse(!!e.spouse);
            }).catch(() => toast.error('Employee not found'));
        }
    }, [id, isEdit]);

    const setField = (field: keyof CreateEmployee, value: any) => {
        setForm(prev => ({ ...prev, [field]: value }));
        setErrors(prev => { const n = { ...prev }; delete n[field]; return n; });
    };

    const addChild = () => {
        setForm(prev => ({
            ...prev,
            children: [...(prev.children || []), { name: '', dateOfBirth: '' }]
        }));
    };

    const removeChild = (index: number) => {
        setForm(prev => ({
            ...prev,
            children: prev.children?.filter((_, i) => i !== index) || []
        }));
    };

    const updateChild = (index: number, field: keyof Child, value: string) => {
        setForm(prev => ({
            ...prev,
            children: prev.children?.map((c, i) => i === index ? { ...c, [field]: value } : c) || []
        }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setErrors({});

        const payload = {
            ...form,
            spouse: hasSpouse ? form.spouse : null,
            children: form.children?.filter(c => c.name.trim()) || []
        };

        try {
            if (isEdit) {
                await api.put(`/employees/${id}`, payload);
                toast.success('Employee updated');
            } else {
                await api.post('/employees', payload);
                toast.success('Employee created');
            }
            navigate('/');
        } catch (err: any) {
            const data = err.response?.data;
            if (data?.errors) {
                const fieldErrors: Record<string, string> = {};
                for (const [key, msgs] of Object.entries(data.errors)) {
                    fieldErrors[key] = Array.isArray(msgs) ? msgs[0] : String(msgs);
                }
                setErrors(fieldErrors);
            } else if (data?.error) {
                toast.error(data.error);
            } else {
                toast.error('Something went wrong');
            }
        }
        setLoading(false);
    };

    const inputClass = "w-full px-4 py-2.5 bg-slate-800 border border-slate-600/50 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:border-blue-500/40 transition-all";
    const labelClass = "block text-sm font-medium text-slate-300 mb-1.5";
    const errorClass = "text-xs text-red-400 mt-1";

    return (
        <div className="max-w-2xl mx-auto">
            {/* Breadcrumb */}
            <div className="flex items-center gap-2 text-sm text-slate-500 mb-6">
                <Link to="/" className="hover:text-slate-300 transition-colors">Employees</Link>
                <span>/</span>
                <span className="text-slate-300">{isEdit ? 'Edit' : 'New Employee'}</span>
            </div>

            <h1 className="text-2xl font-bold text-white mb-8">{isEdit ? 'Edit Employee' : 'Add New Employee'}</h1>

            <form onSubmit={handleSubmit} className="space-y-8">
                {/* Personal Info */}
                <div className="bg-slate-900/70 border border-slate-700/40 rounded-2xl p-6 shadow-xl">
                    <h2 className="text-lg font-semibold text-white mb-5">Personal Information</h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                        <div className="sm:col-span-2">
                            <label className={labelClass}>Full Name *</label>
                            <input id="field-name" className={inputClass} value={form.name} onChange={e => setField('name', e.target.value)} placeholder="e.g. Hasan Ahmed" required />
                            {errors.Name && <p className={errorClass}>{errors.Name}</p>}
                        </div>
                        <div>
                            <label className={labelClass}>NID (10 or 17 digits) *</label>
                            <input id="field-nid" className={inputClass} value={form.nid} onChange={e => setField('nid', e.target.value)} placeholder="e.g. 1234567890" required />
                            {errors.NID && <p className={errorClass}>{errors.NID}</p>}
                        </div>
                        <div>
                            <label className={labelClass}>Phone (BD Format) *</label>
                            <input id="field-phone" className={inputClass} value={form.phone} onChange={e => setField('phone', e.target.value)} placeholder="+8801XXXXXXXXX" required />
                            {errors.Phone && <p className={errorClass}>{errors.Phone}</p>}
                        </div>
                        <div>
                            <label className={labelClass}>Department *</label>
                            <select id="field-department" className={inputClass} value={form.department} onChange={e => setField('department', e.target.value)} required>
                                <option value="">Select...</option>
                                <option value="Engineering">Engineering</option>
                                <option value="Finance">Finance</option>
                                <option value="Human Resources">Human Resources</option>
                                <option value="Marketing">Marketing</option>
                                <option value="Administration">Administration</option>
                            </select>
                            {errors.Department && <p className={errorClass}>{errors.Department}</p>}
                        </div>
                        <div>
                            <label className={labelClass}>Basic Salary (৳) *</label>
                            <input id="field-salary" type="number" className={inputClass} value={form.basicSalary || ''} onChange={e => setField('basicSalary', Number(e.target.value))} placeholder="50000" required />
                            {errors.BasicSalary && <p className={errorClass}>{errors.BasicSalary}</p>}
                        </div>
                    </div>
                </div>

                {/* Spouse */}
                <div className="bg-slate-900/70 border border-slate-700/40 rounded-2xl p-6 shadow-xl">
                    <div className="flex items-center justify-between mb-5">
                        <h2 className="text-lg font-semibold text-white">Spouse Information</h2>
                        <label className="flex items-center gap-2 cursor-pointer">
                            <input
                                type="checkbox"
                                checked={hasSpouse}
                                onChange={e => {
                                    setHasSpouse(e.target.checked);
                                    if (e.target.checked && !form.spouse) setField('spouse', { name: '', nid: '' });
                                }}
                                className="w-4 h-4 rounded bg-slate-700 border-slate-600 text-blue-500 focus:ring-blue-500/40"
                            />
                            <span className="text-sm text-slate-400">Has Spouse</span>
                        </label>
                    </div>
                    {hasSpouse && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                            <div>
                                <label className={labelClass}>Spouse Name *</label>
                                <input className={inputClass} value={form.spouse?.name || ''} onChange={e => setField('spouse', { ...form.spouse, name: e.target.value, nid: form.spouse?.nid || '' })} placeholder="e.g. Fatema Begum" />
                            </div>
                            <div>
                                <label className={labelClass}>Spouse NID *</label>
                                <input className={inputClass} value={form.spouse?.nid || ''} onChange={e => setField('spouse', { ...form.spouse, nid: e.target.value, name: form.spouse?.name || '' })} placeholder="10 or 17 digits" />
                            </div>
                        </div>
                    )}
                </div>

                {/* Children */}
                <div className="bg-slate-900/70 border border-slate-700/40 rounded-2xl p-6 shadow-xl">
                    <div className="flex items-center justify-between mb-5">
                        <h2 className="text-lg font-semibold text-white">Children</h2>
                        <button type="button" onClick={addChild} className="px-3 py-1.5 text-sm bg-blue-600/20 hover:bg-blue-600/30 text-blue-300 rounded-lg border border-blue-500/30 transition-all flex items-center gap-1">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
                            Add Child
                        </button>
                    </div>
                    {form.children && form.children.length > 0 ? (
                        <div className="space-y-3">
                            {form.children.map((child, i) => (
                                <div key={i} className="flex items-center gap-3 p-3 bg-slate-800/50 rounded-xl border border-slate-700/30">
                                    <input className="flex-1 min-w-0 px-4 py-2.5 bg-slate-800 border border-slate-600/50 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:border-blue-500/40 transition-all" value={child.name} onChange={e => updateChild(i, 'name', e.target.value)} placeholder="Child name" />
                                    <input type="date" className="w-44 shrink-0 px-4 py-2.5 bg-slate-800 border border-slate-600/50 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:border-blue-500/40 transition-all" value={child.dateOfBirth} onChange={e => updateChild(i, 'dateOfBirth', e.target.value)} />
                                    <button type="button" onClick={() => removeChild(i)} className="p-2 shrink-0 text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-lg transition-all">
                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                                    </button>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p className="text-sm text-slate-500 italic">No children added yet.</p>
                    )}
                </div>

                {/* Submit */}
                <div className="flex items-center justify-end gap-3">
                    <Link to="/" className="px-5 py-2.5 text-sm text-slate-300 bg-slate-800 hover:bg-slate-700 rounded-xl border border-slate-600/50 transition-all">
                        Cancel
                    </Link>
                    <button
                        id="submit-btn"
                        type="submit"
                        disabled={loading}
                        className="px-6 py-2.5 text-sm font-semibold bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-white rounded-xl shadow-lg shadow-blue-600/20 transition-all disabled:opacity-50"
                    >
                        {loading ? 'Saving...' : isEdit ? 'Update Employee' : 'Create Employee'}
                    </button>
                </div>
            </form>
        </div>
    );
}
