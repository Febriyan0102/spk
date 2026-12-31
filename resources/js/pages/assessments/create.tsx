import { Head, Link, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import AppLayout from '../../layouts/AppLayout';

type Parameter = {
    id: number;
    score: number;
    label: string;
    min_value: string | null;
    max_value: string | null;
};

type CriterionItem = {
    id: number;
    code: string;
    name: string;
    weight: string;
    measurement_unit?: string | null;
    parameters: Parameter[];
};

type SelectItem = {
    id: number;
    name: string;
    employee_code?: string;
};

function previewRating(parameters: Parameter[], rawStr: string): number | null {
    if (rawStr === '' || Number.isNaN(Number(rawStr))) {
        return null;
    }
    const val = Number(rawStr);
    const match = parameters.find((p) => {
        if (p.min_value === null && p.max_value === null) return false;
        const minOk = p.min_value === null || val >= Number(p.min_value);
        const maxOk = p.max_value === null || val <= Number(p.max_value);
        return minOk && maxOk;
    });
    return match ? match.score : null;
}

export default function Create({
    periods,
    employees,
    criteria,
}: {
    periods: SelectItem[];
    employees: SelectItem[];
    criteria: CriterionItem[];
}) {
    const emptyMap = Object.fromEntries(
        criteria.map((c) => [String(c.id), '']),
    );
    const form = useForm<{
        assessment_period_id: string;
        employee_id: string;
        notes: string;
        input_mode: 'rating' | 'raw';
        ratings: Record<string, string>;
        raw_values: Record<string, string>;
    }>({
        assessment_period_id: '',
        employee_id: '',
        notes: '',
        input_mode: 'rating',
        ratings: { ...emptyMap },
        raw_values: { ...emptyMap },
    });

    const submit = (e: FormEvent) => {
        e.preventDefault();
        form.post('/assessments');
    };

    return (
        <>
            <Head title="Input Penilaian" />
            <AppLayout
                title="Input Penilaian Karyawan"
                subtitle="Pilih periode terbuka dan karyawan, lalu isi rating atau nilai mentah"
                actions={
                    <Link
                        href="/assessments"
                        className="rounded-md border border-zinc-300 bg-white px-3.5 py-2 text-xs font-semibold text-zinc-700 hover:bg-zinc-50"
                    >
                        ← Daftar Penilaian
                    </Link>
                }
            >
                <form
                    onSubmit={submit}
                    className="max-w-2xl space-y-4 rounded-lg border border-zinc-200 bg-white p-6"
                >
                    <label className="block text-xs font-medium text-zinc-700">
                        Periode
                        <select
                            required
                            className="mt-1.5 w-full rounded-md border border-zinc-300 px-3 py-2 text-sm focus:border-emerald-700 focus:outline-none"
                            value={form.data.assessment_period_id}
                            onChange={(e) =>
                                form.setData(
                                    'assessment_period_id',
                                    e.target.value,
                                )
                            }
                        >
                            <option value="">Pilih periode terbuka</option>
                            {periods.map((p) => (
                                <option key={p.id} value={p.id}>
                                    {p.name}
                                </option>
                            ))}
                        </select>
                        {form.errors.assessment_period_id && (
                            <small className="text-red-600">
                                {form.errors.assessment_period_id}
                            </small>
                        )}
                    </label>

                    <label className="block text-xs font-medium text-zinc-700">
                        Karyawan
                        <select
                            required
                            className="mt-1.5 w-full rounded-md border border-zinc-300 px-3 py-2 text-sm focus:border-emerald-700 focus:outline-none"
                            value={form.data.employee_id}
                            onChange={(e) =>
                                form.setData('employee_id', e.target.value)
                            }
                        >
                            <option value="">Pilih karyawan</option>
                            {employees.map((p) => (
                                <option key={p.id} value={p.id}>
                                    {p.employee_code} — {p.name}
                                </option>
                            ))}
                        </select>
                        {form.errors.employee_id && (
                            <small className="text-red-600">
                                {form.errors.employee_id}
                            </small>
                        )}
                    </label>

                    <div className="inline-flex rounded-md border border-zinc-200 bg-zinc-50 p-0.5">
                        <button
                            type="button"
                            onClick={() => form.setData('input_mode', 'rating')}
                            className={`rounded px-3 py-1.5 text-xs font-medium transition-colors ${
                                form.data.input_mode === 'rating'
                                    ? 'bg-emerald-800 text-white'
                                    : 'text-zinc-600 hover:text-zinc-900'
                            }`}
                        >
                            Rating Langsung (1–5)
                        </button>
                        <button
                            type="button"
                            onClick={() => form.setData('input_mode', 'raw')}
                            className={`rounded px-3 py-1.5 text-xs font-medium transition-colors ${
                                form.data.input_mode === 'raw'
                                    ? 'bg-emerald-800 text-white'
                                    : 'text-zinc-600 hover:text-zinc-900'
                            }`}
                        >
                            Nilai Mentah (Otomatis)
                        </button>
                    </div>

                    {criteria.map((c) => {
                        const key = String(c.id);
                        const matchedScore =
                            form.data.input_mode === 'raw'
                                ? previewRating(
                                      c.parameters,
                                      form.data.raw_values[key] ?? '',
                                  )
                                : null;

                        return (
                            <div
                                key={c.id}
                                className="rounded-md border border-zinc-200 bg-zinc-50/60 p-3.5"
                            >
                                <label className="block text-xs font-medium text-zinc-800">
                                    {c.code} — {c.name}{' '}
                                    <span className="text-zinc-500">
                                        ({c.weight}%
                                        {c.measurement_unit
                                            ? ` · ${c.measurement_unit}`
                                            : ''}
                                        )
                                    </span>
                                    {form.data.input_mode === 'rating' ? (
                                        <select
                                            className="mt-1.5 w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm font-normal focus:border-emerald-700 focus:outline-none"
                                            required
                                            value={form.data.ratings[key] ?? ''}
                                            onChange={(e) =>
                                                form.setData('ratings', {
                                                    ...form.data.ratings,
                                                    [key]: e.target.value,
                                                })
                                            }
                                        >
                                            <option value="">
                                                Pilih rating
                                            </option>
                                            {[1, 2, 3, 4, 5].map((n) => (
                                                <option key={n} value={n}>
                                                    {n}
                                                </option>
                                            ))}
                                        </select>
                                    ) : (
                                        <input
                                            type="number"
                                            step="any"
                                            required
                                            placeholder="Masukkan nilai mentah"
                                            className="mt-1.5 w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm font-normal focus:border-emerald-700 focus:outline-none"
                                            value={
                                                form.data.raw_values[key] ?? ''
                                            }
                                            onChange={(e) =>
                                                form.setData('raw_values', {
                                                    ...form.data.raw_values,
                                                    [key]: e.target.value,
                                                })
                                            }
                                        />
                                    )}
                                </label>
                                {form.data.input_mode === 'raw' && (
                                    <p className="mt-1.5 text-xs text-zinc-600">
                                        {matchedScore !== null ? (
                                            <span className="font-semibold text-emerald-800">
                                                Konversi otomatis: Rating{' '}
                                                {matchedScore}
                                            </span>
                                        ) : (
                                            <span>
                                                Pastikan nilai sesuai rentang
                                                parameter kriteria ini.
                                            </span>
                                        )}
                                    </p>
                                )}
                            </div>
                        );
                    })}

                    {form.errors.ratings && (
                        <p className="text-xs text-red-600">
                            {form.errors.ratings}
                        </p>
                    )}
                    {form.errors.raw_values && (
                        <p className="text-xs text-red-600">
                            {form.errors.raw_values}
                        </p>
                    )}

                    <label className="block text-xs font-medium text-zinc-700">
                        Catatan
                        <textarea
                            className="mt-1.5 w-full rounded-md border border-zinc-300 px-3 py-2 text-sm focus:border-emerald-700 focus:outline-none"
                            value={form.data.notes}
                            onChange={(e) =>
                                form.setData('notes', e.target.value)
                            }
                        />
                    </label>

                    <button
                        disabled={form.processing || !criteria.length}
                        className="rounded-md bg-emerald-800 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-emerald-900 disabled:opacity-50"
                    >
                        Simpan Penilaian
                    </button>
                    {!criteria.length && (
                        <p className="text-xs text-red-600">
                            Tambahkan kriteria aktif terlebih dahulu.
                        </p>
                    )}
                </form>
            </AppLayout>
        </>
    );
}
