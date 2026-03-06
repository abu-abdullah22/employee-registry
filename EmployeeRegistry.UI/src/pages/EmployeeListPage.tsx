import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';
import { Employee } from '../types';
import { useDebounce } from '../useDebounce';
import { useAuth } from '../AuthContext';
import toast from 'react-hot-toast';

export default function EmployeeListPage() {
    const { isAdmin } = useAuth();
    const [employees, setEmployees] = useState<Employee[]>([]);
    const [search, setSearch] = useState('');
    const [loading, setLoading] = useState(true);
    const debouncedSearch = useDebounce(search, 400);

    const fetchEmployees = async (query: string) => {
        setLoading(true);
        try {
            const { data } = await api.get('/employees', { params: { search: query || undefined } });
            setEmployees(data);
        } catch { toast.error('Failed to load employees'); }
        setLoading(false);
    };

    useEffect(() => { fetchEmployees(debouncedSearch); }, [debouncedSearch]);

    const handleDelete = async (id: number, name: string) => {
        if (!confirm(`Delete employee "${name}"?`)) return;
        try {
            await api.delete(`/employees/${id}`);
            toast.success('Employee deleted');
            fetchEmployees(debouncedSearch);
        } catch { toast.error('Failed to delete'); }
    };

    const handleExportList = async () => {
        const params = new URLSearchParams();
        if (debouncedSearch) params.set('search', debouncedSearch);

        setLoading(true);
        try {
            const res = await api.get(`/employees/export-list?${params}`, { responseType: 'blob' });
            const url = window.URL.createObjectURL(new Blob([res.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', 'EmployeeList.pdf');
            document.body.appendChild(link);
            link.click();
            link.parentNode?.removeChild(link);
            window.URL.revokeObjectURL(url);
        } catch {
            toast.error('Failed to export PDF');
        }
        setLoading(false);
    };

    return (
        <div>
            {/* Page Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
                <div>
                    <h1 className="text-2xl font-bold text-white">Employees</h1>
                    <p className="text-slate-400 text-sm mt-1">{employees.length} total records</p>
                </div>
                <div className="flex items-center gap-3">
                    <button
                        id="export-pdf-btn"
                        onClick={handleExportList}
                        className="px-4 py-2 text-sm bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl border border-slate-600/50 transition-all flex items-center gap-2"
                    >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                        Export PDF
                    </button>
                    {isAdmin && (
                        <Link
                            to="/employees/new"
                            id="add-employee-btn"
                            className="px-4 py-2 text-sm bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-white font-medium rounded-xl shadow-lg shadow-blue-600/20 transition-all flex items-center gap-2"
                        >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
                            Add Employee
                        </Link>
                    )}
                </div>
            </div>

            {/* Search */}
            <div className="mb-6">
                <div className="relative">
                    <svg className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
                    <input
                        id="search-input"
                        type="text"
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                        placeholder="Search by name, NID, or department..."
                        className="w-full pl-12 pr-4 py-3 bg-slate-900/80 border border-slate-700/50 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:border-blue-500/40 transition-all"
                    />
                    {search && (
                        <button onClick={() => setSearch('')} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300">✕</button>
                    )}
                </div>
            </div>

            {/* Table */}
            <div className="bg-slate-900/60 border border-slate-700/40 rounded-2xl overflow-hidden shadow-xl">
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead>
                            <tr className="border-b border-slate-700/50">
                                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">Name</th>
                                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">NID</th>
                                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider hidden sm:table-cell">Phone</th>
                                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">Department</th>
                                <th className="px-6 py-4 text-right text-xs font-semibold text-slate-400 uppercase tracking-wider hidden md:table-cell">Salary</th>
                                <th className="px-6 py-4 text-center text-xs font-semibold text-slate-400 uppercase tracking-wider hidden lg:table-cell">Family</th>
                                <th className="px-6 py-4 text-right text-xs font-semibold text-slate-400 uppercase tracking-wider">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800/60">
                            {loading ? (
                                <tr><td colSpan={7} className="px-6 py-16 text-center text-slate-500">Loading...</td></tr>
                            ) : employees.length === 0 ? (
                                <tr><td colSpan={7} className="px-6 py-16 text-center text-slate-500">No employees found</td></tr>
                            ) : employees.map(emp => (
                                <tr key={emp.id} className="hover:bg-slate-800/40 transition-colors">
                                    <td className="px-6 py-4">
                                        <Link to={`/employees/${emp.id}`} className="text-blue-400 hover:text-blue-300 font-medium transition-colors">
                                            {emp.name}
                                        </Link>
                                    </td>
                                    <td className="px-6 py-4 text-slate-300 font-mono text-sm">{emp.nid}</td>
                                    <td className="px-6 py-4 text-slate-300 hidden sm:table-cell">{emp.phone}</td>
                                    <td className="px-6 py-4">
                                        <span className="px-2.5 py-1 text-xs font-medium rounded-full bg-blue-500/10 text-blue-300 border border-blue-500/20">
                                            {emp.department}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-right text-slate-300 hidden md:table-cell">৳{emp.basicSalary?.toLocaleString()}</td>
                                    <td className="px-6 py-4 text-center text-slate-400 text-sm hidden lg:table-cell">
                                        {emp.hasSpouse ? '👫' : ''} {emp.childrenCount ? `👶×${emp.childrenCount}` : ''}
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <div className="flex items-center justify-end gap-2">
                                            <Link to={`/employees/${emp.id}`} className="px-2.5 py-1 text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg border border-slate-600/50 transition-all">
                                                View
                                            </Link>
                                            {isAdmin && (
                                                <>
                                                    <Link to={`/employees/${emp.id}/edit`} className="px-2.5 py-1 text-xs bg-blue-600/20 hover:bg-blue-600/30 text-blue-300 rounded-lg border border-blue-500/30 transition-all">
                                                        Edit
                                                    </Link>
                                                    <button
                                                        onClick={() => handleDelete(emp.id, emp.name)}
                                                        className="px-2.5 py-1 text-xs bg-red-600/15 hover:bg-red-600/25 text-red-400 rounded-lg border border-red-500/20 transition-all"
                                                    >
                                                        Delete
                                                    </button>
                                                </>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
