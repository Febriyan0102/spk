import { Head, Link, router, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import AppLayout from '../../layouts/AppLayout';

type Parameter = {
    id: number;
    score: number;
    label: string;
    min_value: string | null;
    max_value: string | null;
    description: string | null;
};

type Criterion = { id: number; code: string; name: string };

export default function Index({
    criterion,
    parameters,
}: {
    criterion: Criterion;
    parameters: Parameter[];
}) {
    const form = useForm({
        score: 1,
        label: '',
        min_value: '',
        max_value: '',
        description: '',
    });

    const submit = (e: FormEvent) => {
        e.preventDefault();
        form.post(`/criteria/${criterion.id}/parameters`, {
            onSuccess: () =>
                form.reset('label', 'min_value', 'max_value', 'description'),
        });
    };

    return (
        <>
            <Head title="Parameter Kriteria" />
            <AppLayout
                title={`Parameter ${criterion.code} — ${criterion.name}`}
                subtitle="Atur skala rating 1–5 dan rentang nilai min/maks untuk konversi otomatis"
                actions={
                    <Link
                        href="/criteria"
                        className="rounded-md border border-zinc-300 bg-white px-3.5 py-2 text-xs font-semibold text-zinc-700 hover:bg-zinc-50"
                    >
                        ← Kembali ke Kriteria
                    </Link>
                }
            >
                <form
                    onSubmit={submit}
                    className="grid gap-4 rounded-lg border border-zinc-200 bg-white p-5 md:grid-cols-2"
                >
                    <label className="block text-xs font-medium text-zinc-700">
                        Rating (1–5)
                        <select
                            className="mt-1.5 w-full rounded-md border border-zinc-300 px-3 py-2 text-sm focus:border-emerald-700 focus:outline-none"
                            value={form.data.score}
                            onChange={(e) =>
                                form.setData('score', Number(e.target.value))
                            }
                        >
                            {[1, 2, 3, 4, 5].map((n) => (
                                <option key={n}>{n}</option>
                            ))}
                        </select>
                    </label>
                    <label className="block text-xs font-medium text-zinc-700">
                        Label Kategori
                        <input
                            required
                            className="mt-1.5 w-full rounded-md border border-zinc-300 px-3 py-2 text-sm focus:border-emerald-700 focus:outline-none"
                            value={form.data.label}
                            onChange={(e) =>
                                form.setData('label', e.target.value)
                            }
                        />
                    </label>
                    <label className="block text-xs font-medium text-zinc-700">
                        Nilai Minimum
                        <input
                            type="number"
                            step="any"
                            className="mt-1.5 w-full rounded-md border border-zinc-300 px-3 py-2 text-sm focus:border-emerald-700 focus:outline-none"
                            value={form.data.min_value}
                            onChange={(e) =>
                                form.setData('min_value', e.target.value)
                            }
                        />
                    </label>
                    <label className="block text-xs font-medium text-zinc-700">
                        Nilai Maksimum
                        <input
                            type="number"
                            step="any"
                            className="mt-1.5 w-full rounded-md border border-zinc-300 px-3 py-2 text-sm focus:border-emerald-700 focus:outline-none"
                            value={form.data.max_value}
                            onChange={(e) =>
                                form.setData('max_value', e.target.value)
                            }
                        />
                    </label>
                    <label className="block text-xs font-medium text-zinc-700 md:col-span-2">
                        Keterangan
                        <textarea
                            className="mt-1.5 w-full rounded-md border border-zinc-300 px-3 py-2 text-sm focus:border-emerald-700 focus:outline-none"
                            value={form.data.description}
                            onChange={(e) =>
                                form.setData('description', e.target.value)
                            }
                        />
                    </label>
                    <button className="rounded-md bg-emerald-800 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-emerald-900 md:col-span-2">
                        Simpan Parameter
                    </button>
                </form>

                <div className="overflow-x-auto rounded-lg border border-zinc-200 bg-white">
                    <table className="w-full text-left text-sm">
                        <thead className="border-b border-zinc-200 bg-zinc-50 text-[11px] font-semibold tracking-wider text-zinc-500 uppercase">
                            <tr>
                                {[
                                    'Rating',
                                    'Label',
                                    'Min',
                                    'Maks',
                                    'Keterangan',
                                    'Aksi',
                                ].map((x) => (
                                    <th key={x} className="px-4 py-3">
                                        {x}
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-zinc-100">
                            {parameters.map((p) => (
                                <tr key={p.id} className="hover:bg-zinc-50">
                                    <td className="px-4 py-3 font-semibold text-emerald-800">
                                        {p.score}
                                    </td>
                                    <td className="px-4 py-3 font-medium text-zinc-900">
                                        {p.label}
                                    </td>
                                    <td className="px-4 py-3 text-zinc-600 tabular-nums">
                                        {p.min_value ?? '—'}
                                    </td>
                                    <td className="px-4 py-3 text-zinc-600 tabular-nums">
                                        {p.max_value ?? '—'}
                                    </td>
                                    <td className="px-4 py-3 text-xs text-zinc-600">
                                        {p.description ?? '—'}
                                    </td>
                                    <td className="px-4 py-3 text-xs font-medium">
                                        <button
                                            type="button"
                                            className="text-rose-700 hover:underline"
                                            onClick={() =>
                                                router.delete(
                                                    `/criteria/${criterion.id}/parameters/${p.id}`,
                                                )
                                            }
                                        >
                                            Hapus
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </AppLayout>
        </>
    );
}
