import { Head, Link, useForm } from '@inertiajs/react';
import { Download } from 'lucide-react';
import type { FormEvent } from 'react';
import AppLayout from '../../layouts/AppLayout';

type Period = { id: number; name: string };
type Criterion = {
    id: number;
    code: string;
    name: string;
    weight: string;
    parameters_count: number;
};

export default function Import({
    periods,
    criteria,
}: {
    periods: Period[];
    criteria: Criterion[];
}) {
    const form = useForm<{
        assessment_period_id: string;
        input_mode: 'rating' | 'raw';
        file: File | null;
    }>({
        assessment_period_id: '',
        input_mode: 'rating',
        file: null,
    });

    const submit = (e: FormEvent) => {
        e.preventDefault();
        form.post('/assessments/import', {
            forceFormData: true,
        });
    };

    return (
        <>
            <Head title="Import Data Excel" />
            <AppLayout
                title="Import Data Penilaian Excel"
                subtitle="Unggah data penelitian (Data Jurnal / Perhitungan SMART) atau template standar"
                actions={
                    <>
                        <Link
                            href="/assessments"
                            className="rounded-md border border-zinc-300 bg-white px-3 py-1.5 text-xs font-semibold text-zinc-700 hover:bg-zinc-50"
                        >
                            ← Daftar Penilaian
                        </Link>
                        <a
                            href="/assessments/import/template"
                            className="inline-flex items-center gap-1.5 rounded-md border border-emerald-700 bg-white px-3 py-1.5 text-xs font-semibold text-emerald-800 hover:bg-emerald-50"
                        >
                            <Download className="h-3.5 w-3.5" />
                            Download Template (.xlsx)
                        </a>
                    </>
                }
            >
                <div className="max-w-2xl space-y-4">
                    <div className="rounded-lg border border-l-4 border-zinc-200 border-l-emerald-800 bg-white p-4 text-xs text-zinc-600">
                        <p className="font-semibold text-zinc-900">
                            Format Excel yang Didukung:
                        </p>
                        <p className="mt-1 leading-relaxed">
                            Mendukung workbook penelitian Anda (sheet{' '}
                            <code>Data Jurnal</code> /{' '}
                            <code>Perhitungan SMART</code>) maupun template
                            standar dengan kolom <code>kode_karyawan</code>{' '}
                            (atau <code>Kode</code>), <code>nama_karyawan</code>
                            , serta kode kriteria aktif (
                            {criteria.map((c) => c.code).join(', ') ||
                                'belum ada kriteria'}
                            ). Mode nilai mentah otomatis membaca kolom{' '}
                            <code>Rata C1..C4</code> jika tersedia.
                        </p>
                    </div>

                    <form
                        onSubmit={submit}
                        className="space-y-4 rounded-lg border border-zinc-200 bg-white p-6"
                    >
                        <label className="block text-xs font-medium text-zinc-700">
                            Periode Penilaian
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
                            Mode Nilai pada File Excel
                            <select
                                className="mt-1.5 w-full rounded-md border border-zinc-300 px-3 py-2 text-sm focus:border-emerald-700 focus:outline-none"
                                value={form.data.input_mode}
                                onChange={(e) =>
                                    form.setData(
                                        'input_mode',
                                        e.target.value as 'rating' | 'raw',
                                    )
                                }
                            >
                                <option value="rating">
                                    Rating Langsung (1–5)
                                </option>
                                <option value="raw">
                                    Nilai Mentah (Konversi Otomatis via
                                    Parameter Kriteria)
                                </option>
                            </select>
                        </label>

                        <label className="block text-xs font-medium text-zinc-700">
                            File Excel / CSV (.xlsx, .xls, .csv)
                            <input
                                type="file"
                                required
                                accept=".xlsx,.xls,.csv"
                                className="mt-1.5 block w-full rounded-md border border-zinc-300 p-2 text-xs"
                                onChange={(e) =>
                                    form.setData(
                                        'file',
                                        e.target.files?.[0] ?? null,
                                    )
                                }
                            />
                            {form.errors.file && (
                                <small className="text-red-600">
                                    {form.errors.file}
                                </small>
                            )}
                        </label>

                        <button
                            disabled={form.processing || !criteria.length}
                            className="rounded-md bg-emerald-800 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-emerald-900 disabled:opacity-50"
                        >
                            {form.processing ? 'Mengimpor...' : 'Import Data'}
                        </button>
                    </form>
                </div>
            </AppLayout>
        </>
    );
}
