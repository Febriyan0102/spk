import { Head, Link, router } from '@inertiajs/react';
import { Plus } from 'lucide-react';
import AppLayout from '../../layouts/AppLayout';

type Criterion = {
    id: number;
    code: string;
    name: string;
    weight: string;
    attribute_type: 'benefit' | 'cost';
    is_active: boolean;
};

type Page<T> = {
    data: T[];
    links: { url: string | null; label: string; active: boolean }[];
};

export default function Index({ criteria }: { criteria: Page<Criterion> }) {
    const remove = (id: number) => {
        if (window.confirm('Hapus kriteria ini?')) {
            router.delete(`/criteria/${id}`);
        }
    };

    const totalWeight = criteria.data
        .filter((c) => c.is_active)
        .reduce((acc, c) => acc + Number(c.weight), 0);

    return (
        <>
            <Head title="Data Kriteria" />
            <AppLayout
                title="Kriteria & Parameter"
                subtitle="Atur kriteria penilaian, bobot (total wajib 100%), dan parameter skala 1–5"
                actions={
                    <Link
                        href="/criteria/create"
                        className="inline-flex items-center gap-1.5 rounded-md bg-emerald-800 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-emerald-900"
                    >
                        <Plus className="h-3.5 w-3.5" />
                        Tambah Kriteria
                    </Link>
                }
            >
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-zinc-200 bg-white px-4 py-3 text-xs">
                    <span className="text-zinc-600">
                        Total bobot kriteria aktif:
                    </span>
                    <span
                        className={`rounded px-2.5 py-1 font-semibold tabular-nums ${
                            Math.abs(totalWeight - 100) < 0.01
                                ? 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200'
                                : 'bg-amber-50 text-amber-800 ring-1 ring-amber-200'
                        }`}
                    >
                        {totalWeight.toFixed(0)}%
                    </span>
                </div>

                <div className="overflow-x-auto rounded-lg border border-zinc-200 bg-white">
                    <table className="w-full text-left text-sm">
                        <thead className="border-b border-zinc-200 bg-zinc-50 text-[11px] font-semibold tracking-wider text-zinc-500 uppercase">
                            <tr>
                                {[
                                    'Kode',
                                    'Nama Kriteria',
                                    'Bobot',
                                    'Atribut',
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
                            {criteria.data.map((c) => (
                                <tr key={c.id} className="hover:bg-zinc-50">
                                    <td className="px-4 py-3 font-mono text-xs font-semibold text-emerald-800">
                                        {c.code}
                                    </td>
                                    <td className="px-4 py-3 font-medium text-zinc-900">
                                        {c.name}
                                    </td>
                                    <td className="px-4 py-3 font-medium text-zinc-700 tabular-nums">
                                        {c.weight}%
                                    </td>
                                    <td className="px-4 py-3 text-xs text-zinc-600 capitalize">
                                        {c.attribute_type}
                                    </td>
                                    <td className="px-4 py-3">
                                        <span
                                            className={`inline-flex rounded px-2 py-0.5 text-[11px] font-medium ${
                                                c.is_active
                                                    ? 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200'
                                                    : 'bg-zinc-100 text-zinc-600'
                                            }`}
                                        >
                                            {c.is_active ? 'Aktif' : 'Nonaktif'}
                                        </span>
                                    </td>
                                    <td className="space-x-3 px-4 py-3 text-xs font-medium">
                                        <Link
                                            className="text-emerald-800 hover:underline"
                                            href={`/criteria/${c.id}/edit`}
                                        >
                                            Edit
                                        </Link>
                                        <Link
                                            className="text-zinc-700 hover:underline"
                                            href={`/criteria/${c.id}/parameters`}
                                        >
                                            Parameter
                                        </Link>
                                        <button
                                            type="button"
                                            className="text-rose-700 hover:underline"
                                            onClick={() => remove(c.id)}
                                        >
                                            Hapus
                                        </button>
                                    </td>
                                </tr>
                            ))}
                            {criteria.data.length === 0 && (
                                <tr>
                                    <td
                                        colSpan={6}
                                        className="p-8 text-center text-xs text-zinc-500"
                                    >
                                        Belum ada kriteria.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                <div className="flex flex-wrap gap-1.5">
                    {criteria.links.map((l, i) => (
                        <Link
                            key={i}
                            href={l.url ?? '#'}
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
