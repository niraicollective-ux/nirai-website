import React from 'react';
import Navbar from '@/components/Navbar';
import { createServerClient } from '@/utils/supabase/server';
import * as Icons from 'lucide-react';

export const revalidate = 0;

const AboutPage = async () => {
    const supabase = await createServerClient();

    // Fetch Social Links
    const { data: socialLinks } = await supabase
        .from('social_links')
        .select('*')
        .order('created_at', { ascending: true });

    // Fetch About Image from settings
    const { data: aboutSetting } = await supabase
        .from('settings')
        .select('value')
        .eq('key', 'about_image_url')
        .single();

    const aboutImageUrl = aboutSetting?.value || "https://images.unsplash.com/photo-1511735111819-9a3f7709049c?auto=format&fit=crop&q=80&w=1000";

    const getIcon = (iconName: string) => {
        const IconComponent = (Icons as any)[iconName];
        return IconComponent ? <IconComponent size={24} /> : <Icons.Link size={24} />;
    };

    return (
        <main className="min-h-screen bg-soft-white">
            <Navbar />

            <section className="pt-40 pb-24 px-6 md:px-12">
                <div className="max-w-7xl mx-auto">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-20 items-center">
                        <div className="relative aspect-[4/5] overflow-hidden shadow-2xl rounded-2xl">
                            <img
                                src={aboutImageUrl}
                                alt="Nirai Collective Performance"
                                className="w-full h-full object-cover transform hover:scale-105 transition-transform duration-1000"
                            />
                            <div className="absolute inset-0 border-[1px] border-soft-white/20 m-6 pointer-events-none rounded-xl"></div>
                        </div>

                        <div className="space-y-10">
                            <div>
                                <span className="text-primary-black/30 uppercase tracking-[0.4em] text-[10px] font-bold">The Narrative</span>
                                <h1 className="text-5xl md:text-7xl font-light mt-4 text-primary-black tracking-tighter leading-none uppercase">
                                    Nirai <br /> <span className="font-serif italic capitalize">Collective</span>
                                </h1>
                            </div>

                            <div className="space-y-8 text-primary-black/70 leading-relaxed text-lg font-light max-w-lg">
                                <p>
                                    Nirai Collective is an Indian Classical Fusion Narrative Wedding Band dedicated to creating soulful, grand, and unforgettable musical experiences. We believe that every wedding is a story, and music is its most profound narrator.
                                </p>
                                <p>
                                    Our performances blend the traditional richness of Indian Classical music with modern fusion elements, creating a soundscape that is both culturally rooted and contemporary.
                                </p>
                            </div>

                            <div className="pt-10 border-t border-primary-black/5">
                                <p className="text-[10px] uppercase tracking-[0.4em] font-bold text-primary-black/30 mb-8">Outbound Connections</p>
                                <div className="flex flex-wrap gap-8">
                                    {socialLinks && socialLinks.length > 0 ? (
                                        socialLinks.map((link) => (
                                            <a
                                                key={link.id}
                                                href={link.url}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="group relative"
                                                title={link.name}
                                            >
                                                <div className="text-primary-black hover:text-black transition-colors">
                                                    {getIcon(link.icon)}
                                                </div>
                                                <span className="absolute -bottom-6 left-1/2 -translate-x-1/2 text-[8px] uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap font-bold">
                                                    {link.name}
                                                </span>
                                            </a>
                                        ))
                                    ) : (
                                        <p className="text-xs italic text-primary-black/30">Curating connections...</p>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <section className="py-32 bg-primary-black text-soft-white px-6 text-center">
                <div className="max-w-3xl mx-auto">
                    <h2 className="text-3xl md:text-4xl font-light mb-12 uppercase tracking-[0.2em]">Ready to curate your story?</h2>
                    <a
                        href="/#contact"
                        className="inline-block px-14 py-6 border border-soft-white/30 text-soft-white uppercase tracking-[0.4em] text-[10px] font-bold rounded-full hover:bg-soft-white hover:text-primary-black transition-all duration-500"
                    >
                        Start an Inquiry
                    </a>
                </div>
            </section>

            <footer className="py-16 px-6 bg-soft-white text-center">
                <p className="text-[10px] uppercase tracking-[0.3em] font-bold text-primary-black/20">
                    &copy; {new Date().getFullYear()} Nirai Collective. All rights reserved.
                </p>
            </footer>
        </main>
    );
};

export default AboutPage;
