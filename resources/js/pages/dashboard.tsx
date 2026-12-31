import { Head, Link, usePage } from '@inertiajs/react';
import { ArrowUpRight } from 'lucide-react';
import AppLayout from '../layouts/AppLayout';

type Props = {
    stats: {
        employees: number;
        activeEmployees: number;
        criteria: number;
        periods: number;
        assessments: number;
    };
};

type AuthProps = {
    auth?: {
        user?: {
            name: string;
            role: 'admin' | 'penilai' | 'pimpinan';
        };
    };
};

export default function Dashboard({ stats }: Props) {
    const user = usePage<AuthProps>().props.auth?.user;
    const role = user?.role;

    const kpis = [
        {
            label: 'Total Karyawan',
            value: stats.employees,
            note: `${stats.activeEmployees} aktif`,
        },
        {
            label: 'Kriteria Aktif',
            value: stats.criteria,
            note: 'Metode SMART',
        },
        {
            label: 'Periode Penilaian',
            value: stats.periods,
            note: 'Siklus evaluasi',
        },
        {
            label: 'Data Penilaian',
            value: stats.assessments,
            note: 'Tercatat di sistem',
        },
    ];

    const links = [
        ...(role === 'admin'
            ? [
                  {
                      href: '/employees',
                      title: 'Data Karyawan Sales',
                      desc: 'Kelola daftar alternatif karyawan yang dinilai.',
                  },
                  {
                      href: '/criteria',
                      title: 'Kriteria & Bobot SMART',
                      desc: 'Atur bobot kriteria (100%) dan rentang parameter skala 1–5.',
                  },
                  {
                      href: '/periods',
                      title: 'Periode Penilaian',
                      desc: 'Buka, ubah, atau tutup periode penilaian kinerja.',
                  },
                  {
                      href: '/users',
                      title: 'Akun Pengguna',
                      desc: 'Kelola akun Admin HRD, Penilai Supervisor, dan Pimpinan.',
                  },
              ]
            : []),
        ...(role === 'penilai'
            ? [
                  {
                      href: '/assessments',
                      title: 'Daftar Penilaian',
                      desc: 'Lihat dan perbarui penilaian kinerja pada periode terbuka.',
                  },
                  {
                      href: '/assessments/create',
                      title: 'Input Penilaian Manual',
                      desc: 'Isi rating 1–5 atau nilai mentah dengan konversi otomatis.',
                  },
                  {
                      href: '/assessments/import',
                      title: 'Import Data Excel',
                      desc: 'Unggah data penilaian massal dari workbook penelitian.',
                  },
              ]
            : []),
        {
            href: '/results',
            title: 'Hasil & Perangkingan SMART',
            desc: 'Tinjau nilai utilitas, skor akhir, peringkat, dan unduh laporan PDF/Excel.',
        },
    ];

    return (
        <>
            <Head title="Dashboard — SPK SMART" />
            <AppLayout
                title="Ringkasan Sistem"
                subtitle="Penilaian Kinerja Karyawan Sales Terbaik · AJB Bumiputera 1912 Wilayah Jambi"
                actions={
                    <Link
                        href="/results"
                        className="rounded-md bg-emerald-800 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-emerald-900"
                    >
                        Lihat Hasil Ranking
                    </Link>
                }
            >
                <div className="grid divide-y divide-zinc-200 overflow-hidden rounded-lg border border-zinc-200 bg-white sm:grid-cols-2 sm:divide-x sm:divide-y-0 lg:grid-cols-4">
                    {kpis.map((item) => (
                        <div key={item.label} className="p-5">
                            <p className="text-xs font-medium text-zinc-500">
                                {item.label}
                            </p>
                            <p className="mt-2 text-2xl font-semibold tracking-tight text-zinc-900 tabular-nums">
                                {item.value}
                            </p>
                            <p className="mt-1 text-xs text-zinc-400">
                                {item.note}
                            </p>
                        </div>
                    ))}
                </div>

                <div className="rounded-lg border border-zinc-200 bg-white p-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                            <h2 className="text-sm font-semibold text-zinc-900">
                                Komposisi Bobot Kriteria Penelitian
                            </h2>
                            <p className="text-xs text-zinc-500">
                                Total bobot kriteria metode SMART wajib 100%
                            </p>
                        </div>
                        <span className="text-xs font-semibold text-emerald-800 tabular-nums">
                            Total: 100%
                        </span>
                    </div>
                    <div className="mt-4 flex h-2.5 w-full overflow-hidden rounded-full bg-zinc-100">
                        <div
                            className="bg-emerald-800"
                            style={{ width: '35%' }}
                            title="C1: 35%"
                        />
                        <div
                            className="bg-emerald-600"
                            style={{ width: '25%' }}
                            title="C2: 25%"
                        />
                        <div
                            className="bg-amber-600"
                            style={{ width: '20%' }}
                            title="C3: 20%"
                        />
                        <div
                            className="bg-zinc-600"
                            style={{ width: '20%' }}
                            title="C4: 20%"
                        />
                    </div>
                    <div className="mt-3 grid gap-2 text-xs text-zinc-600 sm:grid-cols-2 lg:grid-cols-4">
                        <div className="flex items-center gap-2">
                            <span className="h-2.5 w-2.5 rounded-xs bg-emerald-800" />
                            <span>C1 Target Penjualan (35%)</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <span className="h-2.5 w-2.5 rounded-xs bg-emerald-600" />
                            <span>C2 Pelanggan Baru (25%)</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <span className="h-2.5 w-2.5 rounded-xs bg-amber-600" />
                            <span>C3 Kualitas Pelayanan (20%)</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <span className="h-2.5 w-2.5 rounded-xs bg-zinc-600" />
                            <span>C4 Disiplin Kerja (20%)</span>
                        </div>
                    </div>
                </div>

                <div>
                    <h2 className="mb-3 text-xs font-semibold tracking-wider text-zinc-500 uppercase">
                        Menu Tersedia ({user?.name})
                    </h2>
                    <div className="grid gap-3 md:grid-cols-2">
                        {links.map((item) => (
                            <Link
                                key={item.href}
                                href={item.href}
                                className="group flex items-start justify-between gap-4 rounded-lg border border-zinc-200 bg-white p-4 transition-colors hover:border-emerald-700/50 hover:bg-zinc-50/50"
                            >
                                <div>
                                    <p className="text-sm font-semibold text-zinc-900 group-hover:text-emerald-800">
                                        {item.title}
                                    </p>
                                    <p className="mt-1 text-xs leading-relaxed text-zinc-500">
                                        {item.desc}
                                    </p>
                                </div>
                                <ArrowUpRight className="h-4 w-4 shrink-0 text-zinc-400 transition-colors group-hover:text-emerald-700" />
                            </Link>
                        ))}
                    </div>
                </div>
            </AppLayout>
        </>
    );
}
