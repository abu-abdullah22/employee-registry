import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import api from '../api';
import { Employee } from '../types';
import { useAuth } from '../AuthContext';
import toast from 'react-hot-toast';

export default function EmployeeDetailPage() {
    const { id } = useParams();
    const { isAdmin } = useAuth();
    const navigate = useNavigate();
    const [employee, setEmployee] = useState<Employee | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        api.get(`/employees/${id}`)
            .then(res => setEmployee(res.data))
            .catch(() => toast.error('Employee not found'))
            .finally(() => setLoading(false));
    }, [id]);

    const handleDelete = async () => {
        if (!confirm(`Delete "${employee?.name}"?`)) return;
        try {
            await api.delete(`/employees/${id}`);
            toast.success('Employee deleted');
            navigate('/');
        } catch { toast.error('Failed to delete'); }
    };

    const handleExportCv = async () => {
        setLoading(true);
        try {
            const res = await api.get(`/employees/${id}/export-cv`, { responseType: 'blob' });
            const url = window.URL.createObjectURL(new Blob([res.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `${employee?.name?.replace(/\s+/g, '_')}_CV.pdf`);
            document.body.appendChild(link);
            link.click();
            link.parentNode?.removeChild(link);
            window.URL.revokeObjectURL(url);
        } catch {
            toast.error('Failed to export CV');
        }
        setLoading(false);
    };

    if (loading) return <div className="text-center py-20 text-slate-500">Loading...</div>;
    if (!employee) return <div className="text-center py-20 text-slate-500">Employee not found</div>;

    return (
        <div className="max-w-3xl mx-auto">
            {/* Breadcrumb */}
            <div className="flex items-center gap-2 text-sm text-slate-500 mb-6">
                <Link to="/" className="hover:text-slate-300 transition-colors">Employees</Link>
                <span>/</span>
                <span className="text-slate-300">{employee.name}</span>
            </div>

            {/* Header Card */}
            <div className="bg-slate-900/70 border border-slate-700/40 rounded-2xl p-6 mb-6 shadow-xl">
                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-bold text-white">{employee.name}</h1>
                        <span className="inline-block mt-2 px-3 py-1 text-xs font-medium rounded-full bg-blue-500/15 text-blue-300 border border-blue-500/20">
                            {employee.department}
                        </span>
                    </div>
                    <div className="flex items-center gap-2">
                        <button
                            onClick={handleExportCv}
                            className="px-4 py-2 text-sm bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl border border-slate-600/50 transition-all flex items-center gap-2"
                        >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                            Download CV
                        </button>
                        {isAdmin && (
                            <>
                                <Link to={`/employees/${id}/edit`} className="px-4 py-2 text-sm bg-blue-600/20 hover:bg-blue-600/30 text-blue-300 rounded-xl border border-blue-500/30 transition-all">
                                    Edit
                                </Link>
                                <button onClick={handleDelete} className="px-4 py-2 text-sm bg-red-600/15 hover:bg-red-600/25 text-red-400 rounded-xl border border-red-500/20 transition-all">
                                    Delete
                                </button>
                            </>
                        )}
                    </div>
                </div>

                {/* Info Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-6 pt-6 border-t border-slate-700/40">
                    <div>
                        <p className="text-xs text-slate-500 uppercase tracking-wider">NID</p>
                        <p className="text-sm text-slate-200 font-mono mt-1">{employee.nid}</p>
                    </div>
                    <div>
                        <p className="text-xs text-slate-500 uppercase tracking-wider">Phone</p>
                        <p className="text-sm text-slate-200 mt-1">{employee.phone}</p>
                    </div>
                    <div>
                        <p className="text-xs text-slate-500 uppercase tracking-wider">Department</p>
                        <p className="text-sm text-slate-200 mt-1">{employee.department}</p>
                    </div>
                    <div>
                        <p className="text-xs text-slate-500 uppercase tracking-wider">Basic Salary</p>
                        <p className="text-sm text-slate-200 font-semibold mt-1">৳{employee.basicSalary?.toLocaleString()}</p>
                    </div>
                </div>
            </div>

            {/* Spouse */}
            <div className="bg-slate-900/70 border border-slate-700/40 rounded-2xl p-6 mb-6 shadow-xl">
                <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                    👫 Spouse Information
                </h2>
                {employee.spouse ? (
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <p className="text-xs text-slate-500 uppercase tracking-wider">Name</p>
                            <p className="text-sm text-slate-200 mt-1">{employee.spouse.name}</p>
                        </div>
                        <div>
                            <p className="text-xs text-slate-500 uppercase tracking-wider">NID</p>
                            <p className="text-sm text-slate-200 font-mono mt-1">{employee.spouse.nid}</p>
                        </div>
                    </div>
                ) : (
                    <p className="text-slate-500 text-sm italic">No spouse information recorded.</p>
                )}
            </div>

            {/* Children */}
            <div className="bg-slate-900/70 border border-slate-700/40 rounded-2xl p-6 shadow-xl">
                <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                    👶 Children ({employee.children?.length || 0})
                </h2>
                {employee.children && employee.children.length > 0 ? (
                    <div className="space-y-3">
                        {employee.children.map((child, i) => (
                            <div key={child.id || i} className="flex items-center justify-between p-3 bg-slate-800/50 rounded-xl border border-slate-700/30">
                                <span className="text-slate-200">{child.name}</span>
                                <span className="text-sm text-slate-400">{new Date(child.dateOfBirth).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}</span>
                            </div>
                        ))}
                    </div>
                ) : (
                    <p className="text-slate-500 text-sm italic">No children recorded.</p>
                )}
            </div>
        </div>
    );
}
