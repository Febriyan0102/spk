import { Head, Link, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import AppLayout from '../../layouts/AppLayout';

type Criterion = {
    id: number;
    code: string;
    name: string;
    description: string | null;
    weight: string;
    attribute_type: 'benefit' | 'cost';
    measurement_unit: string | null;
    sort_order: number;
    is_active: boolean;
} | null;

export default function FormPage({ criterion }: { criterion: Criterion }) {
    const form = useForm({
        code: criterion?.code ?? '',
        name: criterion?.name ?? '',
        description: criterion?.description ?? '',
        weight: criterion?.weight ?? '',
        attribute_type: (criterion?.attribute_type ?? 'benefit') as
            | 'benefit'
            | 'cost',
        measurement_unit: criterion?.measurement_unit ?? '',
        sort_order: criterion?.sort_order ?? 0,
        is_active: criterion?.is_active ?? true,
    });

    const submit = (e: FormEvent) => {
        e.preventDefault();
        if (criterion) {
            form.put(`/criteria/${criterion.id}`);
        } else {
            form.post('/criteria');
        }
    };

    return (
        <>
            <Head title={criterion ? 'Edit Kriteria' : 'Tambah Kriteria'} />
            <AppLayout
                title={criterion ? 'Edit Kriteria' : 'Tambah Kriteria'}
                subtitle="Tentukan kode, nama, bobot (%), dan tipe atribut kriteria"
                actions={
                    <Link
                        href="/criteria"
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
                    {(
                        [
                            ['code', 'Kode Kriteria'],
                            ['name', 'Nama Kriteria'],
                            ['weight', 'Bobot (%)'],
                            ['measurement_unit', 'Satuan Pengukuran'],
                            ['sort_order', 'Urutan'],
                        ] as const
                    ).map(([key, label]) => (
                        <label
                            key={key}
                            className="block text-xs font-medium text-zinc-700"
                        >
                            {label}
                            <input
                                type={
                                    key === 'weight' || key === 'sort_order'
                                        ? 'number'
                                        : 'text'
                                }
                                step={key === 'weight' ? '0.01' : '1'}
                                className="mt-1.5 w-full rounded-md border border-zinc-300 px-3 py-2 text-sm focus:border-emerald-700 focus:outline-none"
                                value={form.data[key]}
                                onChange={(e) =>
                                    form.setData(key, e.target.value as never)
                                }
                            />
                            {form.errors[key] && (
                                <span className="mt-1 block text-xs text-red-600">
                                    {form.errors[key]}
                                </span>
                            )}
                        </label>
                    ))}

                    <label className="block text-xs font-medium text-zinc-700">
                        Deskripsi
                        <textarea
                            className="mt-1.5 w-full rounded-md border border-zinc-300 px-3 py-2 text-sm focus:border-emerald-700 focus:outline-none"
                            value={form.data.description}
                            onChange={(e) =>
                                form.setData('description', e.target.value)
                            }
                        />
                    </label>

                    <label className="block text-xs font-medium text-zinc-700">
                        Jenis Atribut
                        <select
                            className="mt-1.5 w-full rounded-md border border-zinc-300 px-3 py-2 text-sm focus:border-emerald-700 focus:outline-none"
                            value={form.data.attribute_type}
                            onChange={(e) =>
                                form.setData(
                                    'attribute_type',
                                    e.target.value as 'benefit' | 'cost',
                                )
                            }
                        >
                            <option value="benefit">Benefit</option>
                            <option value="cost">Cost</option>
                        </select>
                    </label>

                    <label className="flex items-center gap-2 text-xs text-zinc-700">
                        <input
                            type="checkbox"
                            className="rounded border-zinc-300 text-emerald-800"
                            checked={form.data.is_active}
                            onChange={(e) =>
                                form.setData('is_active', e.target.checked)
                            }
                        />
                        Kriteria aktif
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
