import { Head, Link, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import AppLayout from '../../layouts/AppLayout';

type UserData = {
    id: number;
    name: string;
    email: string;
    role: 'admin' | 'penilai' | 'pimpinan';
} | null;

export default function FormPage({ user }: { user: UserData }) {
    const form = useForm({
        name: user?.name ?? '',
        email: user?.email ?? '',
        role: (user?.role ?? 'penilai') as 'admin' | 'penilai' | 'pimpinan',
        password: '',
    });

    const submit = (e: FormEvent) => {
        e.preventDefault();
        if (user) {
            form.put(`/users/${user.id}`);
        } else {
            form.post('/users');
        }
    };

    return (
        <>
            <Head title={user ? 'Edit Pengguna' : 'Tambah Pengguna'} />
            <AppLayout
                title={user ? 'Edit Akun Pengguna' : 'Tambah Akun Pengguna'}
                subtitle="Atur identitas dan role hak akses pengguna"
                actions={
                    <Link
                        href="/users"
                        className="rounded-md border border-zinc-300 bg-white px-3.5 py-2 text-xs font-semibold text-zinc-700 hover:bg-zinc-50"
                    >
                        ← Kembali
                    </Link>
                }
            >
                <form
                    onSubmit={submit}
                    className="max-w-xl space-y-4 rounded-lg border border-zinc-200 bg-white p-6"
                >
                    <label className="block text-xs font-medium text-zinc-700">
                        Nama Lengkap
                        <input
                            required
                            className="mt-1.5 w-full rounded-md border border-zinc-300 px-3 py-2 text-sm focus:border-emerald-700 focus:outline-none"
                            value={form.data.name}
                            onChange={(e) =>
                                form.setData('name', e.target.value)
                            }
                        />
                        {form.errors.name && (
                            <span className="mt-1 block text-xs text-red-600">
                                {form.errors.name}
                            </span>
                        )}
                    </label>

                    <label className="block text-xs font-medium text-zinc-700">
                        Email
                        <input
                            type="email"
                            required
                            className="mt-1.5 w-full rounded-md border border-zinc-300 px-3 py-2 text-sm focus:border-emerald-700 focus:outline-none"
                            value={form.data.email}
                            onChange={(e) =>
                                form.setData('email', e.target.value)
                            }
                        />
                        {form.errors.email && (
                            <span className="mt-1 block text-xs text-red-600">
                                {form.errors.email}
                            </span>
                        )}
                    </label>

                    <label className="block text-xs font-medium text-zinc-700">
                        Role / Hak Akses
                        <select
                            className="mt-1.5 w-full rounded-md border border-zinc-300 px-3 py-2 text-sm focus:border-emerald-700 focus:outline-none"
                            value={form.data.role}
                            onChange={(e) =>
                                form.setData(
                                    'role',
                                    e.target.value as
                                        | 'admin'
                                        | 'penilai'
                                        | 'pimpinan',
                                )
                            }
                        >
                            <option value="admin">
                                Admin (HRD / Personalia)
                            </option>
                            <option value="penilai">
                                Penilai (Supervisor)
                            </option>
                            <option value="pimpinan">
                                Pimpinan (Kepala Cabang)
                            </option>
                        </select>
                        {form.errors.role && (
                            <span className="mt-1 block text-xs text-red-600">
                                {form.errors.role}
                            </span>
                        )}
                    </label>

                    <label className="block text-xs font-medium text-zinc-700">
                        Kata Sandi{' '}
                        {user ? '(kosongkan jika tidak ingin mengubah)' : ''}
                        <input
                            type="password"
                            required={!user}
                            className="mt-1.5 w-full rounded-md border border-zinc-300 px-3 py-2 text-sm focus:border-emerald-700 focus:outline-none"
                            value={form.data.password}
                            onChange={(e) =>
                                form.setData('password', e.target.value)
                            }
                            placeholder="Minimal 6 karakter"
                        />
                        {form.errors.password && (
                            <span className="mt-1 block text-xs text-red-600">
                                {form.errors.password}
                            </span>
                        )}
                    </label>

                    <button
                        disabled={form.processing}
                        className="rounded-md bg-emerald-800 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-emerald-900 disabled:opacity-50"
                    >
                        {form.processing ? 'Menyimpan...' : 'Simpan'}
                    </button>
                </form>
            </AppLayout>
        </>
    );
}
