import { Link, router, usePage } from '@inertiajs/react';
import {
    Building2,
    CalendarRange,
    ClipboardCheck,
    FileSpreadsheet,
    LayoutDashboard,
    LogOut,
    Menu,
    PlusCircle,
    SlidersHorizontal,
    Trophy,
    UserCog,
    Users,
    X,
} from 'lucide-react';
import type { ReactNode } from 'react';
import { useState } from 'react';

type AuthUser = {
    id: number;
    name: string;
    email: string;
    role: 'admin' | 'penilai' | 'pimpinan';
};

type SharedProps = {
    auth?: { user: AuthUser | null };
    flash?: { success?: string | null; error?: string | null };
};

const roleLabel: Record<AuthUser['role'], string> = {
    admin: 'Admin / HRD',
    penilai: 'Penilai / Supervisor',
    pimpinan: 'Pimpinan Cabang',
};

type NavItem = {
    label: string;
    href: string;
    icon: typeof LayoutDashboard;
    matchPrefix?: string;
};

export default function AppLayout({
    title,
    subtitle,
    actions,
    children,
}: {
    title: string;
    subtitle?: string;
    actions?: ReactNode;
    children: ReactNode;
}) {
    const { url, props } = usePage<SharedProps>();
    const user = props.auth?.user;
    const flash = props.flash;
    const [mobileOpen, setMobileOpen] = useState(false);

    const isActive = (href: string, matchPrefix?: string) => {
        if (href === '/') {
            return url === '/';
        }
        const prefix = matchPrefix ?? href;
        return (
            url === prefix ||
            url.startsWith(`${prefix}/`) ||
            url.startsWith(`${prefix}?`)
        );
    };

    const groups: { heading: string; items: NavItem[] }[] = [
        {
            heading: 'Utama',
            items: [{ label: 'Dashboard', href: '/', icon: LayoutDashboard }],
        },
    ];

    if (user?.role === 'admin') {
        groups.push({
            heading: 'Master Data',
            items: [
                { label: 'Data Karyawan', href: '/employees', icon: Users },
                {
                    label: 'Kriteria & Parameter',
                    href: '/criteria',
                    icon: SlidersHorizontal,
                },
                {
                    label: 'Periode Penilaian',
                    href: '/periods',
                    icon: CalendarRange,
                },
            ],
        });
    }

    if (user?.role === 'penilai') {
        groups.push({
            heading: 'Penilaian',
            items: [
                {
                    label: 'Data Penilaian',
                    href: '/assessments',
                    icon: ClipboardCheck,
                    matchPrefix: '/assessments',
                },
                {
                    label: 'Input Penilaian',
                    href: '/assessments/create',
                    icon: PlusCircle,
                },
                {
                    label: 'Import Excel',
                    href: '/assessments/import',
                    icon: FileSpreadsheet,
                },
            ],
        });
    }

    groups.push({
        heading: 'Laporan',
        items: [
            { label: 'Hasil & Ranking SMART', href: '/results', icon: Trophy },
        ],
    });

    if (user?.role === 'admin') {
        groups.push({
            heading: 'Sistem',
            items: [{ label: 'Akun Pengguna', href: '/users', icon: UserCog }],
        });
    }

    const sidebarContent = (
        <div className="flex h-full flex-col border-r border-zinc-200 bg-white text-zinc-800">
            <div className="flex items-center justify-between border-b border-zinc-200 px-5 py-4">
                <Link href="/" className="flex items-center gap-2.5">
                    <div className="flex h-8 w-8 items-center justify-center rounded-md bg-emerald-800 text-white">
                        <Building2 className="h-4 w-4" />
                    </div>
                    <div className="leading-tight">
                        <p className="text-sm font-semibold tracking-tight text-zinc-900">
                            SPK SMART
                        </p>
                        <p className="text-[11px] text-zinc-500">
                            AJB Bumiputera 1912
                        </p>
                    </div>
                </Link>
                <button
                    type="button"
                    onClick={() => setMobileOpen(false)}
                    className="rounded-md p-1 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700 lg:hidden"
                >
                    <X className="h-5 w-5" />
                </button>
            </div>

            <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-4">
                {groups.map((group) => (
                    <div key={group.heading}>
                        <p className="px-2.5 text-[11px] font-medium tracking-wider text-zinc-400 uppercase">
                            {group.heading}
                        </p>
                        <div className="mt-1.5 space-y-0.5">
                            {group.items.map((item) => {
                                const Icon = item.icon;
                                const active =
                                    item.href === '/assessments'
                                        ? url === '/assessments' ||
                                          (url.startsWith('/assessments/') &&
                                              !url.startsWith(
                                                  '/assessments/create',
                                              ) &&
                                              !url.startsWith(
                                                  '/assessments/import',
                                              ))
                                        : isActive(item.href, item.matchPrefix);

                                return (
                                    <Link
                                        key={item.href}
                                        href={item.href}
                                        onClick={() => setMobileOpen(false)}
                                        className={`flex items-center gap-2.5 rounded-md px-2.5 py-2 text-[13px] font-medium transition-colors ${
                                            active
                                                ? 'bg-emerald-50 text-emerald-900 ring-1 ring-emerald-200/80'
                                                : 'text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900'
                                        }`}
                                    >
                                        <Icon
                                            className={`h-4 w-4 shrink-0 ${active ? 'text-emerald-700' : 'text-zinc-400'}`}
                                        />
                                        <span>{item.label}</span>
                                    </Link>
                                );
                            })}
                        </div>
                    </div>
                ))}
            </nav>

            {user && (
                <div className="border-t border-zinc-200 p-3">
                    <div className="flex items-center gap-2.5 rounded-md bg-zinc-50 px-2.5 py-2 ring-1 ring-zinc-200/70">
                        <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded bg-emerald-800 text-xs font-semibold text-white">
                            {user.name.charAt(0).toUpperCase()}
                        </div>
                        <div className="min-w-0 flex-1">
                            <p className="truncate text-xs font-semibold text-zinc-900">
                                {user.name}
                            </p>
                            <p className="truncate text-[11px] text-zinc-500">
                                {roleLabel[user.role] ?? user.role}
                            </p>
                        </div>
                    </div>
                    <button
                        type="button"
                        onClick={() => router.post('/logout')}
                        className="mt-2 flex w-full items-center justify-center gap-1.5 rounded-md border border-zinc-200 bg-white px-2.5 py-1.5 text-xs font-medium text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-900"
                    >
                        <LogOut className="h-3.5 w-3.5" />
                        Keluar
                    </button>
                </div>
            )}
        </div>
    );

    return (
        <div className="flex min-h-screen bg-[#F7F8FA] text-zinc-900">
            <aside className="hidden w-60 shrink-0 lg:block">
                {sidebarContent}
            </aside>

            {mobileOpen && (
                <div className="fixed inset-0 z-50 flex lg:hidden">
                    <div
                        className="fixed inset-0 bg-zinc-950/40"
                        onClick={() => setMobileOpen(false)}
                    />
                    <aside className="relative z-10 w-60 max-w-[80vw]">
                        {sidebarContent}
                    </aside>
                </div>
            )}

            <div className="flex min-w-0 flex-1 flex-col">
                <header className="sticky top-0 z-30 border-b border-zinc-200 bg-white">
                    <div className="flex flex-wrap items-center justify-between gap-4 px-5 py-3.5 lg:px-8">
                        <div className="flex items-center gap-3">
                            <button
                                type="button"
                                onClick={() => setMobileOpen(true)}
                                className="rounded-md border border-zinc-200 p-1.5 text-zinc-600 hover:bg-zinc-100 lg:hidden"
                            >
                                <Menu className="h-5 w-5" />
                            </button>
                            <div>
                                <h1 className="text-lg font-semibold tracking-tight text-zinc-900 lg:text-xl">
                                    {title}
                                </h1>
                                {subtitle && (
                                    <p className="text-xs text-zinc-500">
                                        {subtitle}
                                    </p>
                                )}
                            </div>
                        </div>
                        {actions && (
                            <div className="flex flex-wrap items-center gap-2">
                                {actions}
                            </div>
                        )}
                    </div>
                </header>

                <main className="flex-1 p-5 lg:p-8">
                    <div className="mx-auto max-w-6xl space-y-5">
                        {flash?.success && (
                            <div className="rounded-md border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm text-emerald-900">
                                {flash.success}
                            </div>
                        )}
                        {flash?.error && (
                            <div className="rounded-md border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-800">
                                {flash.error}
                            </div>
                        )}
                        {children}
                    </div>
                </main>
            </div>
        </div>
    );
}
