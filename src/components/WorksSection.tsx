import React from 'react';
import VideoCard from './VideoCard';

interface Work {
    id: string;
    title: string;
    video_url: string;
    description: string;
}

interface WorksSectionProps {
    works: Work[];
}

const WorksSection: React.FC<WorksSectionProps> = ({ works }) => {
    return (
        <section id="works" className="py-24 px-6 bg-soft-white">
            <div className="max-w-7xl mx-auto">
                <div className="flex justify-between items-end mb-12">
                    <div>
                        <span className="text-primary-beige uppercase tracking-[0.3em] text-xs font-semibold">Discovery</span>
                        <h2 className="text-4xl md:text-5xl font-light mt-2 text-primary-black uppercase tracking-wider">
                            Our Works
                        </h2>
                    </div>
                    <a
                        href="/works"
                        className="hidden md:block text-sm uppercase tracking-widest border-b border-primary-black pb-1 hover:text-primary-beige hover:border-primary-beige transition-all"
                    >
                        View All Works
                    </a>
                </div>

                {works.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {works.slice(0, 3).map((work) => (
                            <VideoCard
                                key={work.id}
                                title={work.title}
                                videoUrl={work.video_url}
                                description={work.description}
                            />
                        ))}
                    </div>
                ) : (
                    <div className="text-center py-20 bg-white/30 italic text-primary-black/50">
                        Capturing musical stories... Content coming soon.
                    </div>
                )}

                <div className="mt-12 text-center md:hidden">
                    <a
                        href="/works"
                        className="inline-block px-8 py-3 bg-primary-black text-soft-white uppercase tracking-widest text-xs rounded-full hover:bg-primary-beige hover:text-primary-black transition-all"
                    >
                        View All Works
                    </a>
                </div>
            </div>
        </section>
    );
};

export default WorksSection;
