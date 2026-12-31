import { Head, Link } from '@inertiajs/react';
import { FileSpreadsheet, FileText, Search } from 'lucide-react';
import { useState } from 'react';
import AppLayout from '../../layouts/AppLayout';

type Period = { id: number; name: string; status: string };
type Row = {
    employee: { id: number; employee_code: string; name: string };
    rank: number;
    final_score: number;
    utilities: Record<string, number>;
    weighted_scores: Record<string, number>;
};

export default function Index({
    periods,
    selectedPeriod,
    results,
    criteria,
}: {
    periods: Period[];
    selectedPeriod: Period | null;
    results: Row[] | null;
    criteria: { code: string; name: string; weight: string }[];
}) {
    const [tab, setTab] = useState<'final' | 'utility'>('final');
    const [query, setQuery] = useState('');
    const topEmployee = results && results.length > 0 ? results[0] : null;

    const filteredResults = (results ?? []).filter((row) => {
        const q = query.trim().toLowerCase();
        if (!q) return true;
        return (
            row.employee.name.toLowerCase().includes(q) ||
            row.employee.employee_code.toLowerCase().includes(q)
        );
    });

    return (
        <>
            <Head title="Hasil SMART" />
            <AppLayout
                title="Hasil & Ranking SMART"
                subtitle="Evaluasi nilai utilitas, skor terbobot, dan peringkat karyawan sales"
                actions={
                    selectedPeriod && results !== null && results.length > 0 ? (
                        <>
                            <a
                                href={`/results/${selectedPeriod.id}/pdf`}
                                className="inline-flex items-center gap-1.5 rounded-md border border-zinc-300 bg-white px-3 py-1.5 text-xs font-semibold text-zinc-700 transition-colors hover:bg-zinc-50"
                            >
                                <FileText className="h-3.5 w-3.5 text-rose-700" />
                                Cetak PDF
                            </a>
                            <a
                                href={`/results/${selectedPeriod.id}/excel`}
                                className="inline-flex items-center gap-1.5 rounded-md bg-emerald-800 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-emerald-900"
                            >
                                <FileSpreadsheet className="h-3.5 w-3.5" />
                                Export Excel
                            </a>
                        </>
                    ) : undefined
                }
            >
                <div className="rounded-lg border border-zinc-200 bg-white p-4">
                    <p className="mb-2.5 text-xs font-medium text-zinc-500">
                        Periode Penilaian
                    </p>
                    <div className="flex flex-wrap gap-2">
                        {periods.map((p) => (
                            <Link
                                key={p.id}
                                href={`/results/${p.id}`}
                                className={`rounded-md border px-3 py-1.5 text-xs font-medium transition-colors ${
                                    selectedPeriod?.id === p.id
                                        ? 'border-emerald-800 bg-emerald-800 text-white'
                                        : 'border-zinc-200 bg-zinc-50 text-zinc-700 hover:bg-zinc-100'
                                }`}
                            >
                                {p.name}
                            </Link>
                        ))}
                        {periods.length === 0 && (
                            <p className="text-xs text-zinc-500">
                                Belum ada periode penilaian.
                            </p>
                        )}
                    </div>
                </div>

                {selectedPeriod && (
                    <>
                        {results === null || results.length === 0 ? (
                            <div className="rounded-lg border border-zinc-200 bg-white p-8 text-center text-sm text-zinc-500">
                                Belum ada penilaian final pada periode{' '}
                                <strong>{selectedPeriod.name}</strong>.
                            </div>
                        ) : (
                            <>
                                {topEmployee && (
                                    <div className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-l-4 border-emerald-200 border-l-emerald-800 bg-white p-4">
                                        <div>
                                            <p className="text-xs font-medium text-emerald-800">
                                                Rekomendasi Karyawan Sales
                                                Terbaik · {selectedPeriod.name}
                                            </p>
                                            <p className="mt-1 text-base font-semibold text-zinc-900">
                                                {
                                                    topEmployee.employee
                                                        .employee_code
                                                }{' '}
                                                — {topEmployee.employee.name}
                                            </p>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-[11px] text-zinc-500">
                                                Nilai Akhir SMART
                                            </p>
                                            <p className="text-xl font-bold text-emerald-800 tabular-nums">
                                                {Number(
                                                    topEmployee.final_score,
                                                ).toFixed(2)}
                                            </p>
                                        </div>
                                    </div>
                                )}

                                <div className="flex flex-wrap items-center justify-between gap-3">
                                    <div className="inline-flex rounded-md border border-zinc-200 bg-white p-0.5">
                                        <button
                                            type="button"
                                            onClick={() => setTab('final')}
                                            className={`rounded px-3 py-1.5 text-xs font-medium transition-colors ${
                                                tab === 'final'
                                                    ? 'bg-emerald-800 text-white'
                                                    : 'text-zinc-600 hover:text-zinc-900'
                                            }`}
                                        >
                                            Skor Terbobot & Ranking
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setTab('utility')}
                                            className={`rounded px-3 py-1.5 text-xs font-medium transition-colors ${
                                                tab === 'utility'
                                                    ? 'bg-emerald-800 text-white'
                                                    : 'text-zinc-600 hover:text-zinc-900'
                                            }`}
                                        >
                                            Nilai Utility (0–100)
                                        </button>
                                    </div>

                                    <div className="relative w-full sm:w-64">
                                        <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400" />
                                        <input
                                            type="search"
                                            value={query}
                                            onChange={(e) =>
                                                setQuery(e.target.value)
                                            }
                                            placeholder="Cari kode atau nama..."
                                            className="w-full rounded-md border border-zinc-300 bg-white py-1.5 pr-3 pl-8 text-xs focus:border-emerald-700 focus:outline-none"
                                        />
                                    </div>
                                </div>

                                <div className="overflow-x-auto rounded-lg border border-zinc-200 bg-white">
                                    <table className="w-full text-sm">
                                        <thead className="border-b border-zinc-200 bg-zinc-50 text-[11px] font-semibold tracking-wider text-zinc-500 uppercase">
                                            <tr>
                                                <th className="px-4 py-3 text-left">
                                                    Rank
                                                </th>
                                                <th className="px-4 py-3 text-left">
                                                    Kode
                                                </th>
                                                <th className="px-4 py-3 text-left">
                                                    Nama Karyawan
                                                </th>
                                                {criteria.map((c) => (
                                                    <th
                                                        key={c.code}
                                                        className="px-4 py-3 text-right"
                                                    >
                                                        {c.code} ({c.weight}%)
                                                        <span className="block text-[10px] font-normal text-zinc-400 normal-case">
                                                            {tab === 'final'
                                                                ? 'Terbobot'
                                                                : 'Utility'}
                                                        </span>
                                                    </th>
                                                ))}
                                                <th className="px-4 py-3 text-right">
                                                    Nilai Akhir
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-zinc-100">
                                            {filteredResults.map((row) => (
                                                <tr
                                                    key={row.employee.id}
                                                    className="hover:bg-zinc-50"
                                                >
                                                    <td className="px-4 py-3 font-semibold text-zinc-900 tabular-nums">
                                                        #{row.rank}
                                                    </td>
                                                    <td className="px-4 py-3 font-mono text-xs text-zinc-500">
                                                        {
                                                            row.employee
                                                                .employee_code
                                                        }
                                                    </td>
                                                    <td className="px-4 py-3 font-medium text-zinc-900">
                                                        {row.employee.name}
                                                    </td>
                                                    {criteria.map((c) => (
                                                        <td
                                                            key={c.code}
                                                            className="px-4 py-3 text-right text-zinc-600 tabular-nums"
                                                        >
                                                            {tab === 'final'
                                                                ? Number(
                                                                      row
                                                                          .weighted_scores[
                                                                          c.code
                                                                      ],
                                                                  ).toFixed(2)
                                                                : Number(
                                                                      row
                                                                          .utilities[
                                                                          c.code
                                                                      ],
                                                                  ).toFixed(2)}
                                                        </td>
                                                    ))}
                                                    <td className="px-4 py-3 text-right font-semibold text-zinc-900 tabular-nums">
                                                        {Number(
                                                            row.final_score,
                                                        ).toFixed(2)}
                                                    </td>
                                                </tr>
                                            ))}
                                            {filteredResults.length === 0 && (
                                                <tr>
                                                    <td
                                                        colSpan={
                                                            criteria.length + 4
                                                        }
                                                        className="p-6 text-center text-xs text-zinc-500"
                                                    >
                                                        Tidak ada karyawan yang
                                                        cocok dengan pencarian.
                                                    </td>
                                                </tr>
                                            )}
                                        </tbody>
                                    </table>
                                </div>

                                <p className="text-xs text-zinc-500">
                                    Utility dihitung pada skala 0–100; skor
                                    terbobot merupakan utility × bobot kriteria;
                                    nilai akhir adalah jumlah seluruh skor
                                    terbobot.
                                </p>
                            </>
                        )}
                    </>
                )}
            </AppLayout>
        </>
    );
}
