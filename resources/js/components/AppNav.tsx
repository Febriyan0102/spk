import { Link, router, usePage } from '@inertiajs/react';

type AuthUser = {
    id: number;
    name: string;
    email: string;
    role: 'admin' | 'penilai' | 'pimpinan';
};

type SharedProps = {
    auth?: { user: AuthUser | null };
    flash?: { success?: string | null; error?: string | null };
};

const roleLabel: Record<AuthUser['role'], string> = {
    admin: 'Admin / HRD',
    penilai: 'Penilai / Supervisor',
    pimpinan: 'Pimpinan',
};

export default function AppNav() {
    const { auth, flash } = usePage<SharedProps>().props;
    const user = auth?.user;

    return (
        <>
            {user && (
                <header className="border-b bg-white">
                    <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-6 py-3">
                        <div className="flex flex-wrap items-center gap-4 text-sm">
                            <Link href="/" className="font-bold text-blue-700">
                                SPK SMART
                            </Link>
                            {user.role === 'admin' && (
                                <>
                                    <Link
                                        href="/employees"
                                        className="text-slate-600 hover:text-slate-900"
                                    >
                                        Karyawan
                                    </Link>
                                    <Link
                                        href="/criteria"
                                        className="text-slate-600 hover:text-slate-900"
                                    >
                                        Kriteria
                                    </Link>
                                    <Link
                                        href="/periods"
                                        className="text-slate-600 hover:text-slate-900"
                                    >
                                        Periode
                                    </Link>
                                    <Link
                                        href="/users"
                                        className="text-slate-600 hover:text-slate-900"
                                    >
                                        Pengguna
                                    </Link>
                                </>
                            )}
                            {user.role === 'penilai' && (
                                <Link
                                    href="/assessments"
                                    className="text-slate-600 hover:text-slate-900"
                                >
                                    Penilaian
                                </Link>
                            )}
                            <Link
                                href="/results"
                                className="text-slate-600 hover:text-slate-900"
                            >
                                Hasil SMART
                            </Link>
                        </div>

                        <div className="flex items-center gap-3 text-sm">
                            <span className="text-slate-700">{user.name}</span>
                            <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-medium text-blue-700">
                                {roleLabel[user.role] ?? user.role}
                            </span>
                            <button
                                type="button"
                                onClick={() => router.post('/logout')}
                                className="rounded border border-slate-300 px-2.5 py-1 text-xs text-slate-700 hover:bg-slate-100"
                            >
                                Keluar
                            </button>
                        </div>
                    </div>
                </header>
            )}

            {(flash?.success || flash?.error) && (
                <div className="mx-auto mt-4 max-w-6xl px-6">
                    {flash.success && (
                        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
                            {flash.success}
                        </div>
                    )}
                    {flash.error && (
                        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
                            {flash.error}
                        </div>
                    )}
                </div>
            )}
        </>
    );
}
