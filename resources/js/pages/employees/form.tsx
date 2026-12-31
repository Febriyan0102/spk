import { Head, Link, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import AppLayout from '../../layouts/AppLayout';

type Employee = {
    id: number;
    employee_code: string;
    name: string;
    position: string;
    branch: string | null;
    phone: string | null;
    is_active: boolean;
} | null;

export default function FormPage({ employee }: { employee: Employee }) {
    const form = useForm({
        employee_code: employee?.employee_code ?? '',
        name: employee?.name ?? '',
        position: employee?.position ?? 'Sales',
        branch: employee?.branch ?? '',
        phone: employee?.phone ?? '',
        is_active: employee?.is_active ?? true,
    });

    const submit = (e: FormEvent) => {
        e.preventDefault();
        if (employee) {
            form.put(`/employees/${employee.id}`);
        } else {
            form.post('/employees');
        }
    };

    const field = (
        key: 'employee_code' | 'name' | 'position' | 'branch' | 'phone',
        label: string,
    ) => (
        <label className="block text-xs font-medium text-zinc-700">
            {label}
            <input
                className="mt-1.5 w-full rounded-md border border-zinc-300 px-3 py-2 text-sm focus:border-emerald-700 focus:outline-none"
                value={String(form.data[key])}
                onChange={(e) => form.setData(key, e.target.value)}
            />
            {form.errors[key] && (
                <span className="mt-1 block text-xs text-red-600">
                    {form.errors[key]}
                </span>
            )}
        </label>
    );

    return (
        <>
            <Head title={employee ? 'Edit Karyawan' : 'Tambah Karyawan'} />
            <AppLayout
                title={employee ? 'Edit Karyawan' : 'Tambah Karyawan'}
                subtitle="Lengkapi identitas karyawan sales"
                actions={
                    <Link
                        href="/employees"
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
                    {field('employee_code', 'Kode Karyawan')}
                    {field('name', 'Nama Karyawan')}
                    {field('position', 'Jabatan')}
                    {field('branch', 'Cabang')}
                    {field('phone', 'Nomor Telepon')}
                    <label className="flex items-center gap-2 text-xs text-zinc-700">
                        <input
                            type="checkbox"
                            className="rounded border-zinc-300 text-emerald-800"
                            checked={form.data.is_active}
                            onChange={(e) =>
                                form.setData('is_active', e.target.checked)
                            }
                        />
                        Karyawan aktif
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
