import { Head, Link, router, usePage } from '@inertiajs/react';
import { Plus } from 'lucide-react';
import AppLayout from '../../layouts/AppLayout';

type UserRow = {
    id: number;
    name: string;
    email: string;
    role: 'admin' | 'penilai' | 'pimpinan';
};

type Page<T> = {
    data: T[];
    links: { url: string | null; label: string; active: boolean }[];
};

const roleBadges: Record<UserRow['role'], { label: string; cls: string }> = {
    admin: {
        label: 'Admin (HRD)',
        cls: 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200',
    },
    penilai: {
        label: 'Penilai (Supervisor)',
        cls: 'bg-amber-50 text-amber-800 ring-1 ring-amber-200',
    },
    pimpinan: {
        label: 'Pimpinan (Kacab)',
        cls: 'bg-zinc-100 text-zinc-700 ring-1 ring-zinc-200',
    },
};

export default function Index({ users }: { users: Page<UserRow> }) {
    const currentUserId = usePage<{ auth?: { user?: { id: number } } }>().props
        .auth?.user?.id;

    const remove = (id: number) => {
        if (window.confirm('Hapus akun pengguna ini?')) {
            router.delete(`/users/${id}`);
        }
    };

    return (
        <>
            <Head title="Kelola Akun Pengguna" />
            <AppLayout
                title="Akun Pengguna"
                subtitle="Kelola akses Admin (HRD), Penilai (Supervisor), dan Pimpinan"
                actions={
                    <Link
                        href="/users/create"
                        className="inline-flex items-center gap-1.5 rounded-md bg-emerald-800 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-emerald-900"
                    >
                        <Plus className="h-3.5 w-3.5" />
                        Tambah Pengguna
                    </Link>
                }
            >
                <div className="overflow-x-auto rounded-lg border border-zinc-200 bg-white">
                    <table className="w-full text-left text-sm">
                        <thead className="border-b border-zinc-200 bg-zinc-50 text-[11px] font-semibold tracking-wider text-zinc-500 uppercase">
                            <tr>
                                {[
                                    'Nama',
                                    'Email',
                                    'Role / Hak Akses',
                                    'Aksi',
                                ].map((x) => (
                                    <th key={x} className="px-4 py-3">
                                        {x}
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-zinc-100">
                            {users.data.map((u) => {
                                const badge = roleBadges[u.role] ?? {
                                    label: u.role,
                                    cls: 'bg-zinc-100 text-zinc-700',
                                };
                                return (
                                    <tr key={u.id} className="hover:bg-zinc-50">
                                        <td className="px-4 py-3 font-medium text-zinc-900">
                                            {u.name}
                                        </td>
                                        <td className="px-4 py-3 text-xs text-zinc-600">
                                            {u.email}
                                        </td>
                                        <td className="px-4 py-3">
                                            <span
                                                className={`inline-flex rounded px-2 py-0.5 text-[11px] font-medium ${badge.cls}`}
                                            >
                                                {badge.label}
                                            </span>
                                        </td>
                                        <td className="space-x-3 px-4 py-3 text-xs font-medium">
                                            <Link
                                                className="text-emerald-800 hover:underline"
                                                href={`/users/${u.id}/edit`}
                                            >
                                                Edit
                                            </Link>
                                            {u.id !== currentUserId && (
                                                <button
                                                    type="button"
                                                    className="text-rose-700 hover:underline"
                                                    onClick={() => remove(u.id)}
                                                >
                                                    Hapus
                                                </button>
                                            )}
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>

                <div className="flex flex-wrap gap-1.5">
                    {users.links.map((l, i) => (
                        <Link
                            key={i}
                            href={l.url ?? '#'}
                            preserveScroll
                            className={`rounded-md border px-3 py-1.5 text-xs font-medium ${
                                l.active
                                    ? 'border-emerald-800 bg-emerald-800 text-white'
                                    : 'border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-50'
                            }`}
                            dangerouslySetInnerHTML={{ __html: l.label }}
                        />
                    ))}
                </div>
            </AppLayout>
        </>
    );
}
