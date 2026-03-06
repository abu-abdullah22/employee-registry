import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext';

export default function Layout({ children }: { children: React.ReactNode }) {
    const { auth, logout, isAdmin } = useAuth();
    const navigate = useNavigate();

    return (
        <div className="min-h-screen flex flex-col">
            {/* Header */}
            <header className="bg-gradient-to-r from-slate-900 via-blue-950 to-slate-900 border-b border-slate-700/50 shadow-lg">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center justify-between h-16">
                        <Link to="/" className="flex items-center gap-3 group">
                            <div className="w-9 h-9 bg-gradient-to-br from-blue-500 to-cyan-400 rounded-lg flex items-center justify-center shadow-lg shadow-blue-500/20 group-hover:shadow-blue-500/40 transition-shadow">
                                <span className="text-white font-bold text-sm">ER</span>
                            </div>
                            <span className="text-lg font-semibold text-white tracking-tight">Employee Registry</span>
                        </Link>

                        <div className="flex items-center gap-4">
                            <span className="hidden sm:inline px-3 py-1 text-xs font-medium rounded-full bg-blue-500/15 text-blue-300 border border-blue-500/20">
                                {auth?.role}
                            </span>
                            <button
                                onClick={() => { logout(); navigate('/'); }}
                                className="px-3 py-1.5 text-sm text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-lg border border-slate-600/50 transition-all"
                            >
                                Logout
                            </button>
                        </div>
                    </div>
                </div>
            </header>

            {/* Main */}
            <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">
                {children}
            </main>

            {/* Footer */}
            <footer className="border-t border-slate-800 py-4 text-center text-xs text-slate-500">
                Employee & Family Registry — Bangladesh
            </footer>
        </div>
    );
}
