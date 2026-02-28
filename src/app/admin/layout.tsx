'use client';

import React from 'react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { LayoutDashboard, Video, MessageSquare, LogOut } from 'lucide-react';

const AdminLayout = ({ children }: { children: React.ReactNode }) => {
    const router = useRouter();
    const pathname = usePathname();

    const handleLogout = async () => {
        await fetch('/api/admin/logout', { method: 'POST' });
        router.push('/admin/login');
        router.refresh();
    };

    const navItems = [
        { name: 'Dashboard', href: '/admin/dashboard', icon: <MessageSquare size={20} /> },
        { name: 'Works', href: '/admin/works', icon: <Video size={20} /> },
        { name: 'Testimonials', href: '/admin/testimonials', icon: <LayoutDashboard size={20} /> },
    ];

    if (pathname === '/admin/login') return <>{children}</>;

    return (
        <div className="flex min-h-screen bg-soft-white font-sans">
            {/* Sidebar */}
            <div className="w-64 bg-primary-black text-soft-white flex flex-col pt-10">
                <div className="px-8 mb-12">
                    <h1 className="text-xl font-light tracking-widest uppercase">Nirai Admin</h1>
                </div>

                <nav className="flex-1 px-4 space-y-2">
                    {navItems.map((item) => (
                        <Link
                            key={item.href}
                            href={item.href}
                            className={`flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${pathname === item.href ? 'bg-primary-beige text-primary-black' : 'hover:bg-white/10'
                                }`}
                        >
                            {item.icon}
                            <span className="text-sm font-medium">{item.name}</span>
                        </Link>
                    ))}
                </nav>

                <button
                    onClick={handleLogout}
                    className="m-6 flex items-center space-x-3 px-4 py-3 text-red-400 hover:bg-white/10 rounded-lg transition-colors"
                >
                    <LogOut size={20} />
                    <span className="text-sm font-medium">Logout</span>
                </button>
            </div>

            {/* Main Content */}
            <div className="flex-1 p-10 overflow-auto">
                {children}
            </div>
        </div>
    );
};

export default AdminLayout;
