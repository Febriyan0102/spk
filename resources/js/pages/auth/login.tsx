import { Head, useForm } from '@inertiajs/react';
import { Building2 } from 'lucide-react';
import type { FormEvent } from 'react';

export default function Login() {
    const form = useForm({
        email: '',
        password: '',
        remember: false,
    });

    const submit = (e: FormEvent) => {
        e.preventDefault();
        form.post('/login');
    };

    const fillDemo = (email: string) => {
        form.setData({
            email,
            password: 'password',
            remember: false,
        });
    };

    return (
        <>
            <Head title="Masuk — SPK SMART" />
            <main className="flex min-h-screen flex-col items-center justify-center bg-[#F7F8FA] p-4 text-zinc-900">
                <div className="w-full max-w-md rounded-lg border border-t-4 border-zinc-200 border-t-emerald-800 bg-white p-7 shadow-xs">
                    <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 items-center justify-center rounded-md bg-emerald-800 text-white">
                            <Building2 className="h-4 w-4" />
                        </div>
                        <div>
                            <p className="text-xs font-semibold tracking-wider text-emerald-800 uppercase">
                                AJB Bumiputera 1912
                            </p>
                            <p className="text-xs text-zinc-500">
                                Wilayah Jambi · SPK SMART
                            </p>
                        </div>
                    </div>

                    <h1 className="mt-6 text-xl font-semibold tracking-tight text-zinc-900">
                        Masuk ke Sistem Penilaian
                    </h1>
                    <p className="mt-1 text-xs text-zinc-500">
                        Penilaian Kinerja Karyawan Sales Terbaik menggunakan
                        metode SMART.
                    </p>

                    <form onSubmit={submit} className="mt-5 space-y-4">
                        <label className="block text-xs font-medium text-zinc-700">
                            Email
                            <input
                                type="email"
                                required
                                autoFocus
                                className="mt-1.5 w-full rounded-md border border-zinc-300 px-3 py-2 text-sm focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/15 focus:outline-none"
                                value={form.data.email}
                                onChange={(e) =>
                                    form.setData('email', e.target.value)
                                }
                                placeholder="nama@spk.test"
                            />
                            {form.errors.email && (
                                <small className="mt-1 block text-red-600">
                                    {form.errors.email}
                                </small>
                            )}
                        </label>

                        <label className="block text-xs font-medium text-zinc-700">
                            Kata Sandi
                            <input
                                type="password"
                                required
                                className="mt-1.5 w-full rounded-md border border-zinc-300 px-3 py-2 text-sm focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/15 focus:outline-none"
                                value={form.data.password}
                                onChange={(e) =>
                                    form.setData('password', e.target.value)
                                }
                                placeholder="••••••••"
                            />
                            {form.errors.password && (
                                <small className="mt-1 block text-red-600">
                                    {form.errors.password}
                                </small>
                            )}
                        </label>

                        <label className="flex items-center gap-2 text-xs text-zinc-600">
                            <input
                                type="checkbox"
                                className="rounded border-zinc-300 text-emerald-800 focus:ring-emerald-700"
                                checked={form.data.remember}
                                onChange={(e) =>
                                    form.setData('remember', e.target.checked)
                                }
                            />
                            Ingat sesi saya
                        </label>

                        <button
                            type="submit"
                            disabled={form.processing}
                            className="w-full rounded-md bg-emerald-800 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-emerald-900 disabled:opacity-50"
                        >
                            {form.processing ? 'Memproses...' : 'Masuk'}
                        </button>
                    </form>

                    <div className="mt-6 border-t border-zinc-200 pt-4 text-xs text-zinc-500">
                        <p className="font-medium text-zinc-700">
                            Akun Demo (password:{' '}
                            <code className="rounded bg-zinc-100 px-1 py-0.5">
                                password
                            </code>
                            ):
                        </p>
                        <div className="mt-2 grid grid-cols-3 gap-1.5">
                            {[
                                ['Admin HRD', 'admin@spk.test'],
                                ['Penilai', 'penilai@spk.test'],
                                ['Pimpinan', 'pimpinan@spk.test'],
                            ].map(([label, email]) => (
                                <button
                                    key={email}
                                    type="button"
                                    onClick={() => fillDemo(email)}
                                    className="rounded-md border border-zinc-200 bg-zinc-50 px-2 py-1.5 text-center font-medium text-zinc-700 transition-colors hover:border-emerald-700 hover:bg-white hover:text-emerald-800"
                                >
                                    {label}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            </main>
        </>
    );
}
