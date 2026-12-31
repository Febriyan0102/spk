import { Head, Link, router } from '@inertiajs/react';
import { FileSpreadsheet, Plus, Search } from 'lucide-react';
import type { FormEvent } from 'react';
import { useState } from 'react';
import AppLayout from '../../layouts/AppLayout';

type AssessmentRow = {
    id: number;
    status: string;
    assessed_at: string | null;
    employee: { name: string; employee_code: string };
    period: { name: string };
};

type Page<T> = {
    data: T[];
    links: { url: string | null; label: string; active: boolean }[];
};

export default function Index({
    assessments,
    filters,
}: {
    assessments: Page<AssessmentRow>;
    filters?: { search?: string };
}) {
    const [query, setQuery] = useState(filters?.search ?? '');

    const filtered = assessments.data.filter((a) => {
        const q = query.trim().toLowerCase();
        if (!q) return true;
        return (
            a.employee.name.toLowerCase().includes(q) ||
            a.employee.employee_code.toLowerCase().includes(q) ||
            a.period.name.toLowerCase().includes(q)
        );
    });

    const handleSearch = (e: FormEvent) => {
        e.preventDefault();
        router.get(
            '/assessments',
            query.trim() ? { search: query.trim() } : {},
            {
                preserveState: true,
                replace: true,
            },
        );
    };

    return (
        <>
            <Head title="Penilaian" />
            <AppLayout
                title="Data Penilaian"
                subtitle="Kelola penilaian kinerja karyawan sales per periode"
                actions={
                    <>
                        <Link
                            href="/assessments/import"
                            className="inline-flex items-center gap-1.5 rounded-md border border-zinc-300 bg-white px-3 py-1.5 text-xs font-semibold text-zinc-700 transition-colors hover:bg-zinc-50"
                        >
                            <FileSpreadsheet className="h-3.5 w-3.5 text-emerald-700" />
                            Import Excel
                        </Link>
                        <Link
                            href="/assessments/create"
                            className="inline-flex items-center gap-1.5 rounded-md bg-emerald-800 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-emerald-900"
                        >
                            <Plus className="h-3.5 w-3.5" />
                            Input Penilaian
                        </Link>
                    </>
                }
            >
                <form
                    onSubmit={handleSearch}
                    className="flex justify-end gap-2"
                >
                    <div className="relative w-full sm:w-72">
                        <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400" />
                        <input
                            type="search"
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            placeholder="Cari periode, kode, nama (tekan Enter)..."
                            className="w-full rounded-md border border-zinc-300 bg-white py-1.5 pr-3 pl-8 text-xs focus:border-emerald-700 focus:outline-none"
                        />
                    </div>
                </form>

                <div className="overflow-x-auto rounded-lg border border-zinc-200 bg-white">
                    <table className="w-full text-left text-sm">
                        <thead className="border-b border-zinc-200 bg-zinc-50 text-[11px] font-semibold tracking-wider text-zinc-500 uppercase">
                            <tr>
                                {[
                                    'Periode',
                                    'Kode',
                                    'Karyawan',
                                    'Status',
                                    'Tanggal',
                                    'Aksi',
                                ].map((x) => (
                                    <th className="px-4 py-3" key={x}>
                                        {x}
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-zinc-100">
                            {filtered.map((a) => (
                                <tr className="hover:bg-zinc-50" key={a.id}>
                                    <td className="px-4 py-3 text-xs text-zinc-600">
                                        {a.period.name}
                                    </td>
                                    <td className="px-4 py-3 font-mono text-xs text-zinc-500">
                                        {a.employee.employee_code}
                                    </td>
                                    <td className="px-4 py-3 font-medium text-zinc-900">
                                        {a.employee.name}
                                    </td>
                                    <td className="px-4 py-3">
                                        <span className="inline-flex rounded bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-800 ring-1 ring-emerald-200">
                                            {a.status}
                                        </span>
                                    </td>
                                    <td className="px-4 py-3 text-xs text-zinc-600 tabular-nums">
                                        {a.assessed_at
                                            ? a.assessed_at.slice(0, 10)
                                            : '—'}
                                    </td>
                                    <td className="space-x-3 px-4 py-3 text-xs font-medium">
                                        <Link
                                            className="text-amber-700 hover:underline"
                                            href={`/assessments/${a.id}/edit`}
                                        >
                                            Edit
                                        </Link>
                                        <button
                                            type="button"
                                            className="text-rose-700 hover:underline"
                                            onClick={() => {
                                                if (
                                                    confirm(
                                                        'Hapus penilaian ini?',
                                                    )
                                                ) {
                                                    router.delete(
                                                        `/assessments/${a.id}`,
                                                    );
                                                }
                                            }}
                                        >
                                            Hapus
                                        </button>
                                    </td>
                                </tr>
                            ))}
                            {!filtered.length && (
                                <tr>
                                    <td
                                        colSpan={6}
                                        className="p-8 text-center text-xs text-zinc-500"
                                    >
                                        Belum ada penilaian yang sesuai.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                <div className="flex flex-wrap gap-1.5">
                    {assessments.links.map((l, i) => (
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
