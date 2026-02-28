'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';

const AdminLoginPage = () => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const router = useRouter();

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            const res = await fetch('/api/admin/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, password }),
            });

            if (res.ok) {
                router.push('/admin/dashboard');
                router.refresh();
            } else {
                setError('Invalid credentials');
            }
        } catch (err) {
            setError('An error occurred. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-soft-white flex items-center justify-center px-6">
            <div className="max-w-md w-full bg-white p-10 shadow-2xl border border-primary-beige/30">
                <div className="text-center mb-10">
                    <h1 className="text-2xl font-light uppercase tracking-widest text-primary-black">
                        nirai Collective
                    </h1>
                    <p className="text-xs text-primary-black/40 mt-2 uppercase tracking-tighter">Admin Access</p>
                </div>

                <form onSubmit={handleLogin} className="space-y-6">
                    <div className="space-y-2">
                        <label className="text-xs uppercase tracking-widest text-primary-black/60">Username</label>
                        <input
                            type="text"
                            required
                            className="w-full bg-transparent border-b border-primary-black py-3 focus:outline-none focus:border-primary-beige transition-colors"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                        />
                    </div>

                    <div className="space-y-2">
                        <label className="text-xs uppercase tracking-widest text-primary-black/60">Password</label>
                        <input
                            type="password"
                            required
                            className="w-full bg-transparent border-b border-primary-black py-3 focus:outline-none focus:border-primary-beige transition-colors"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                        />
                    </div>

                    {error && <p className="text-sm text-red-500 text-center">{error}</p>}

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full py-4 bg-primary-black text-soft-white uppercase tracking-[0.3em] text-sm hover:bg-primary-beige hover:text-primary-black transition-all duration-300 disabled:opacity-50"
                    >
                        {loading ? 'Authenticating...' : 'Login'}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default AdminLoginPage;
