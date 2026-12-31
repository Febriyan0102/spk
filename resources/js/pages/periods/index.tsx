import { Head, Link, router, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import { useState } from 'react';
import AppLayout from '../../layouts/AppLayout';

type Period = {
    id: number;
    name: string;
    start_date: string;
    end_date: string;
    status: 'draft' | 'open' | 'closed';
    assessments_count: number;
};

const statusBadge: Record<Period['status'], { label: string; cls: string }> = {
    open: {
        label: 'Dibuka',
        cls: 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200',
    },
    draft: {
        label: 'Draft',
        cls: 'bg-amber-50 text-amber-800 ring-1 ring-amber-200',
    },
    closed: { label: 'Ditutup', cls: 'bg-zinc-100 text-zinc-600' },
};

export default function Index({ periods }: { periods: { data: Period[] } }) {
    const [editingId, setEditingId] = useState<number | null>(null);
    const form = useForm({
        name: '',
        start_date: '',
        end_date: '',
        status: 'open' as Period['status'],
    });

    const startEdit = (period: Period) => {
        setEditingId(period.id);
        form.setData({
            name: period.name,
            start_date: period.start_date.slice(0, 10),
            end_date: period.end_date.slice(0, 10),
            status: period.status,
        });
        form.clearErrors();
    };

    const cancelEdit = () => {
        setEditingId(null);
        form.reset();
        form.clearErrors();
    };

    const submit = (e: FormEvent) => {
        e.preventDefault();
        if (editingId !== null) {
            form.put(`/periods/${editingId}`, {
                onSuccess: () => cancelEdit(),
            });
            return;
        }
        form.post('/periods', { onSuccess: () => form.reset() });
    };

    return (
        <>
            <Head title="Periode Penilaian" />
            <AppLayout
                title="Periode Penilaian"
                subtitle="Buat, edit, buka, atau tutup periode penilaian karyawan"
            >
                <form
                    onSubmit={submit}
                    className="grid gap-4 rounded-lg border border-zinc-200 bg-white p-5 md:grid-cols-4"
                >
                    <div className="flex items-center justify-between md:col-span-4">
                        <h2 className="text-sm font-semibold text-zinc-900">
                            {editingId !== null
                                ? 'Edit Periode Penilaian'
                                : 'Tambah Periode Baru'}
                        </h2>
                        {editingId !== null && (
                            <button
                                type="button"
                                onClick={cancelEdit}
                                className="text-xs font-medium text-zinc-600 underline"
                            >
                                Batal Edit
                            </button>
                        )}
                    </div>

                    <label className="text-xs font-medium text-zinc-700">
                        Nama Periode
                        <input
                            required
                            className="mt-1.5 w-full rounded-md border border-zinc-300 px-3 py-2 text-sm focus:border-emerald-700 focus:outline-none"
                            value={form.data.name}
                            onChange={(e) =>
                                form.setData('name', e.target.value)
                            }
                        />
                        {form.errors.name && (
                            <small className="text-red-600">
                                {form.errors.name}
                            </small>
                        )}
                    </label>

                    <label className="text-xs font-medium text-zinc-700">
                        Tanggal Mulai
                        <input
                            required
                            type="date"
                            className="mt-1.5 w-full rounded-md border border-zinc-300 px-3 py-2 text-sm focus:border-emerald-700 focus:outline-none"
                            value={form.data.start_date}
                            onChange={(e) =>
                                form.setData('start_date', e.target.value)
                            }
                        />
                    </label>

                    <label className="text-xs font-medium text-zinc-700">
                        Tanggal Selesai
                        <input
                            required
                            type="date"
                            className="mt-1.5 w-full rounded-md border border-zinc-300 px-3 py-2 text-sm focus:border-emerald-700 focus:outline-none"
                            value={form.data.end_date}
                            onChange={(e) =>
                                form.setData('end_date', e.target.value)
                            }
                        />
                        {form.errors.end_date && (
                            <small className="text-red-600">
                                {form.errors.end_date}
                            </small>
                        )}
                    </label>

                    <label className="text-xs font-medium text-zinc-700">
                        Status
                        <select
                            className="mt-1.5 w-full rounded-md border border-zinc-300 px-3 py-2 text-sm focus:border-emerald-700 focus:outline-none"
                            value={form.data.status}
                            onChange={(e) =>
                                form.setData(
                                    'status',
                                    e.target.value as Period['status'],
                                )
                            }
                        >
                            <option value="open">Dibuka</option>
                            <option value="draft">Draft</option>
                            <option value="closed">Ditutup</option>
                        </select>
                    </label>

                    <button
                        disabled={form.processing}
                        className="rounded-md bg-emerald-800 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-emerald-900 disabled:opacity-50 md:col-span-4"
                    >
                        {editingId !== null
                            ? 'Simpan Perubahan Periode'
                            : 'Tambah Periode'}
                    </button>
                </form>

                <div className="overflow-x-auto rounded-lg border border-zinc-200 bg-white">
                    <table className="w-full text-left text-sm">
                        <thead className="border-b border-zinc-200 bg-zinc-50 text-[11px] font-semibold tracking-wider text-zinc-500 uppercase">
                            <tr>
                                {[
                                    'Nama',
                                    'Mulai',
                                    'Selesai',
                                    'Status',
                                    'Penilaian',
                                    'Aksi',
                                ].map((x) => (
                                    <th key={x} className="px-4 py-3">
                                        {x}
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-zinc-100">
                            {periods.data.map((p) => {
                                const badge = statusBadge[p.status];
                                return (
                                    <tr key={p.id} className="hover:bg-zinc-50">
                                        <td className="px-4 py-3 font-medium text-zinc-900">
                                            {p.name}
                                        </td>
                                        <td className="px-4 py-3 text-xs text-zinc-600 tabular-nums">
                                            {p.start_date.slice(0, 10)}
                                        </td>
                                        <td className="px-4 py-3 text-xs text-zinc-600 tabular-nums">
                                            {p.end_date.slice(0, 10)}
                                        </td>
                                        <td className="px-4 py-3">
                                            <span
                                                className={`inline-flex rounded px-2 py-0.5 text-[11px] font-medium ${badge.cls}`}
                                            >
                                                {badge.label}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3 text-zinc-700 tabular-nums">
                                            {p.assessments_count}
                                        </td>
                                        <td className="space-x-3 px-4 py-3 text-xs font-medium">
                                            <Link
                                                className="text-emerald-800 hover:underline"
                                                href={`/results/${p.id}`}
                                            >
                                                Hasil
                                            </Link>
                                            <button
                                                type="button"
                                                className="text-amber-700 hover:underline"
                                                onClick={() => startEdit(p)}
                                            >
                                                Edit
                                            </button>
                                            <button
                                                type="button"
                                                className="text-rose-700 hover:underline"
                                                onClick={() => {
                                                    if (
                                                        confirm(
                                                            'Hapus periode ini?',
                                                        )
                                                    ) {
                                                        router.delete(
                                                            `/periods/${p.id}`,
                                                        );
                                                    }
                                                }}
                                            >
                                                Hapus
                                            </button>
                                        </td>
                                    </tr>
                                );
                            })}
                            {!periods.data.length && (
                                <tr>
                                    <td
                                        colSpan={6}
                                        className="p-8 text-center text-xs text-zinc-500"
                                    >
                                        Belum ada periode.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </AppLayout>
        </>
    );
}
