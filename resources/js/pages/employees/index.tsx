import { Head, Link, router } from '@inertiajs/react';
import { Plus, Search } from 'lucide-react';
import { useState } from 'react';
import AppLayout from '../../layouts/AppLayout';

type Employee = {
    id: number;
    employee_code: string;
    name: string;
    position: string;
    branch: string | null;
    is_active: boolean;
};

type Page<T> = {
    data: T[];
    links: { url: string | null; label: string; active: boolean }[];
};

export default function Index({ employees }: { employees: Page<Employee> }) {
    const [query, setQuery] = useState('');

    const remove = (id: number) => {
        if (window.confirm('Hapus data karyawan ini?')) {
            router.delete(`/employees/${id}`);
        }
    };

    const filtered = employees.data.filter((e) => {
        const q = query.trim().toLowerCase();
        if (!q) return true;
        return (
            e.name.toLowerCase().includes(q) ||
            e.employee_code.toLowerCase().includes(q)
        );
    });

    return (
        <>
            <Head title="Data Karyawan" />
            <AppLayout
                title="Data Karyawan"
                subtitle="Kelola daftar karyawan sales yang menjadi alternatif penilaian"
                actions={
                    <Link
                        href="/employees/create"
                        className="inline-flex items-center gap-1.5 rounded-md bg-emerald-800 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-emerald-900"
                    >
                        <Plus className="h-3.5 w-3.5" />
                        Tambah Karyawan
                    </Link>
                }
            >
                <div className="flex justify-end">
                    <div className="relative w-full sm:w-64">
                        <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400" />
                        <input
                            type="search"
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            placeholder="Cari kode atau nama..."
                            className="w-full rounded-md border border-zinc-300 bg-white py-1.5 pr-3 pl-8 text-xs focus:border-emerald-700 focus:outline-none"
                        />
                    </div>
                </div>

                <div className="overflow-x-auto rounded-lg border border-zinc-200 bg-white">
                    <table className="w-full text-left text-sm">
                        <thead className="border-b border-zinc-200 bg-zinc-50 text-[11px] font-semibold tracking-wider text-zinc-500 uppercase">
                            <tr>
                                {[
                                    'Kode',
                                    'Nama',
                                    'Jabatan',
                                    'Cabang',
                                    'Status',
                                    'Aksi',
                                ].map((x) => (
                                    <th key={x} className="px-4 py-3">
                                        {x}
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-zinc-100">
                            {filtered.map((e) => (
                                <tr key={e.id} className="hover:bg-zinc-50">
                                    <td className="px-4 py-3 font-mono text-xs text-zinc-500">
                                        {e.employee_code}
                                    </td>
                                    <td className="px-4 py-3 font-medium text-zinc-900">
                                        {e.name}
                                    </td>
                                    <td className="px-4 py-3 text-zinc-600">
                                        {e.position}
                                    </td>
                                    <td className="px-4 py-3 text-zinc-600">
                                        {e.branch ?? '—'}
                                    </td>
                                    <td className="px-4 py-3">
                                        <span
                                            className={`inline-flex rounded px-2 py-0.5 text-[11px] font-medium ${
                                                e.is_active
                                                    ? 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200'
                                                    : 'bg-zinc-100 text-zinc-600'
                                            }`}
                                        >
                                            {e.is_active ? 'Aktif' : 'Nonaktif'}
                                        </span>
                                    </td>
                                    <td className="space-x-3 px-4 py-3 text-xs font-medium">
                                        <Link
                                            className="text-emerald-800 hover:underline"
                                            href={`/employees/${e.id}/edit`}
                                        >
                                            Edit
                                        </Link>
                                        <button
                                            type="button"
                                            className="text-rose-700 hover:underline"
                                            onClick={() => remove(e.id)}
                                        >
                                            Hapus
                                        </button>
                                    </td>
                                </tr>
                            ))}
                            {filtered.length === 0 && (
                                <tr>
                                    <td
                                        colSpan={6}
                                        className="p-8 text-center text-xs text-zinc-500"
                                    >
                                        Belum ada data karyawan yang sesuai.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                <div className="flex flex-wrap gap-1.5">
                    {employees.links.map((l, i) => (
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
