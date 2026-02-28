import React from 'react';
import Navbar from '@/components/Navbar';
import VideoCard from '@/components/VideoCard';
import { createServerClient } from '@/utils/supabase/server';

export const revalidate = 0;

export default async function WorksPage() {
    const supabase = await createServerClient();
    const { data: works } = await supabase
        .from('works')
        .select('*')
        .order('created_at', { ascending: false });

    return (
        <main className="min-h-screen bg-soft-white">
            <Navbar />

            <section className="pt-32 pb-24 px-6">
                <div className="max-w-7xl mx-auto">
                    <div className="mb-16 text-center">
                        <span className="text-primary-beige uppercase tracking-[0.3em] text-xs font-semibold">The Portfolio</span>
                        <h1 className="text-5xl md:text-6xl font-light mt-4 text-primary-black uppercase tracking-tight">
                            Our <span className="font-serif italic font-normal">Works</span>
                        </h1>
                        <p className="mt-6 text-primary-black/60 max-w-2xl mx-auto italic">
                            A curated collection of our live performances and musical narratives.
                        </p>
                    </div>

                    {works && works.length > 0 ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                            {works.map((work) => (
                                <VideoCard
                                    key={work.id}
                                    title={work.title}
                                    videoUrl={work.video_url}
                                    description={work.description}
                                />
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-24 bg-white/50 border border-dashed border-primary-black/10 rounded-lg italic text-primary-black/40">
                            Exploring new melodies... Our portfolio is being updated.
                        </div>
                    )}
                </div>
            </section>

            <footer className="py-12 px-6 border-t border-primary-black/10 text-center">
                <p className="text-xs uppercase tracking-widest text-primary-black/50">
                    &copy; {new Date().getFullYear()} nirai Collective. All rights reserved.
                </p>
            </footer>
        </main>
    );
}
