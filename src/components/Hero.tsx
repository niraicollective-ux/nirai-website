'use client';

import React from 'react';

interface HeroProps {
    bannerUrl?: string;
}

const Hero: React.FC<HeroProps> = ({ bannerUrl }) => {
    const defaultBanner = "https://images.unsplash.com/photo-1514525253361-9f90680376cf?auto=format&fit=crop&q=80&w=2000";

    const handleContactClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
        e.preventDefault();
        const element = document.getElementById('contact');
        if (element) {
            element.scrollIntoView({ behavior: 'smooth' });
        }
    };

    return (
        <section id="hero" className="relative h-[90vh] md:h-screen w-full flex items-center justify-center overflow-hidden">
            {/* Dynamic Hero Image */}
            <div
                className="absolute inset-0 bg-cover bg-center bg-no-repeat transition-all duration-1000"
                style={{
                    backgroundImage: `linear-gradient(rgba(0,0,0,0.45), rgba(0,0,0,0.45)), url("${bannerUrl || defaultBanner}")`
                }}
            />

            <div className="relative z-10 w-full max-w-7xl px-6 md:px-12 h-full flex flex-col justify-center">
                <div className="grid grid-cols-1 md:grid-cols-2 items-center gap-12">
                    <div className="text-left">
                        <h1 className="text-4xl md:text-6xl lg:text-7xl font-light text-soft-white leading-[1.1] uppercase tracking-tighter">
                            An Astounding <br /> Musical Experience.
                        </h1>
                    </div>

                    <div className="flex md:justify-end">
                        <a
                            href="#contact"
                            onClick={handleContactClick}
                            className="inline-block px-12 py-5 bg-soft-white text-primary-black uppercase tracking-[0.3em] text-xs font-semibold rounded-full hover:bg-white hover:scale-105 transition-all duration-300 shadow-2xl"
                        >
                            Contact Us
                        </a>
                    </div>
                </div>
            </div>

            {/* Decorative center scroll indicator */}
            <div className="absolute bottom-12 left-1/2 -translate-x-1/2 opacity-50">
                <div className="w-[1px] h-20 bg-gradient-to-b from-soft-white to-transparent"></div>
            </div>
        </section>
    );
};

export default Hero;
