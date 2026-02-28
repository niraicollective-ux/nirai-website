'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { Menu, X } from 'lucide-react';

const Navbar = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);
    const router = useRouter();
    const pathname = usePathname();

    useEffect(() => {
        const handleScroll = () => {
            setScrolled(window.scrollY > 50);
        };
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const navItems = [
        { name: 'About Us', href: '/about' },
        { name: 'Our Works', href: '/#works' },
        { name: 'Client Testimonials', href: '/#testimonials' },
        { name: 'Contact Us', href: '/#contact' },
    ];

    const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
        setIsOpen(false);

        const isSamePage = href.startsWith('/#') && pathname === '/';
        const isBranding = href === '/#hero' && pathname === '/';

        if (isBranding || isSamePage) {
            e.preventDefault();
            const id = href.split('#')[1];
            const element = document.getElementById(id);
            if (element) {
                element.scrollIntoView({ behavior: 'smooth' });
            } else if (id === 'hero') {
                window.scrollTo({ top: 0, behavior: 'smooth' });
            }
        }
        // If it's a hash link and we are NOT on the home page, let the default Link behavior 
        // handle the navigation to the home page, and the browser will handle the hash.
        // Or we can explicitly push if needed, but standard Link with /#id works best.
    };

    return (
        <nav
            className={`fixed top-0 w-full z-50 transition-all duration-300 ${scrolled || pathname !== '/' ? 'bg-soft-white/95 backdrop-blur-md shadow-sm py-3' : 'bg-transparent py-5'
                }`}
        >
            <div className="max-w-7xl mx-auto px-6 flex justify-between items-center">
                <Link
                    href="/#hero"
                    onClick={(e) => handleNavClick(e, '/#hero')}
                    className="text-2xl font-bold tracking-tighter text-primary-black"
                >
                    Nirai Collective
                </Link>

                {/* Desktop Menu */}
                <div className="hidden md:flex space-x-10">
                    {navItems.map((item) => (
                        <Link
                            key={item.name}
                            href={item.href}
                            onClick={(e) => handleNavClick(e, item.href)}
                            className="text-[11px] uppercase tracking-[0.25em] font-medium hover:text-primary-black/60 transition-colors"
                        >
                            {item.name}
                        </Link>
                    ))}
                </div>

                {/* Mobile Toggle */}
                <button
                    className="md:hidden text-primary-black"
                    onClick={() => setIsOpen(!isOpen)}
                    aria-label="Toggle Menu"
                >
                    {isOpen ? <X size={24} /> : <Menu size={24} />}
                </button>
            </div>

            {/* Mobile Menu */}
            <div
                className={`fixed inset-0 bg-soft-white z-40 flex flex-col items-center justify-center space-y-10 transition-transform duration-500 md:hidden ${isOpen ? 'translate-x-0' : 'translate-x-full'
                    }`}
            >
                <button
                    className="absolute top-6 right-6 text-primary-black"
                    onClick={() => setIsOpen(false)}
                >
                    <X size={32} />
                </button>
                {navItems.map((item) => (
                    <Link
                        key={item.name}
                        href={item.href}
                        onClick={(e) => handleNavClick(e, item.href)}
                        className="text-2xl uppercase tracking-[0.2em] font-light hover:text-primary-beige transition-colors"
                    >
                        {item.name}
                    </Link>
                ))}
            </div>
        </nav>
    );
};

export default Navbar;
