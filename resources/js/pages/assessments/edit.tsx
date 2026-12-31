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

type AssessmentData = {
    id: number;
    notes: string;
    period: { id: number; name: string; status: string };
    employee: { id: number; employee_code: string; name: string };
    scores: Record<string, { rating: string; raw_value: string }>;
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

export default function Edit({
    assessment,
    criteria,
}: {
    assessment: AssessmentData;
    criteria: CriterionItem[];
}) {
    const initialRatings = Object.fromEntries(
        criteria.map((c) => [
            String(c.id),
            assessment.scores[String(c.id)]?.rating ?? '',
        ]),
    );
    const initialRawValues = Object.fromEntries(
        criteria.map((c) => [
            String(c.id),
            assessment.scores[String(c.id)]?.raw_value ?? '',
        ]),
    );

    const form = useForm<{
        notes: string;
        input_mode: 'rating' | 'raw';
        ratings: Record<string, string>;
        raw_values: Record<string, string>;
    }>({
        notes: assessment.notes,
        input_mode: 'rating',
        ratings: initialRatings,
        raw_values: initialRawValues,
    });

    const submit = (e: FormEvent) => {
        e.preventDefault();
        form.put(`/assessments/${assessment.id}`);
    };

    return (
        <>
            <Head title="Edit Penilaian" />
            <AppLayout
                title="Edit Penilaian Karyawan"
                subtitle={`${assessment.employee.employee_code} — ${assessment.employee.name} (${assessment.period.name})`}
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
                            Edit Rating Langsung (1–5)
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
                            Edit Nilai Mentah (Otomatis)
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
                                        ({c.weight}%)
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
                                                Nilai belum cocok dengan rentang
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
                        disabled={form.processing}
                        className="rounded-md bg-emerald-800 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-emerald-900 disabled:opacity-50"
                    >
                        Simpan Perubahan
                    </button>
                </form>
            </AppLayout>
        </>
    );
}
