'use client';

import React, { useState, useEffect, useCallback } from 'react';
import VideoCard from './VideoCard';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface Testimonial {
    id: string;
    client_name: string;
    video_url: string;
    testimonial_text: string;
}

interface TestimonialsSectionProps {
    testimonials: Testimonial[];
}

const TestimonialsSection: React.FC<TestimonialsSectionProps> = ({ testimonials }) => {
    const [currentIndex, setCurrentIndex] = useState(0);
    const [isAutoPlaying, setIsAutoPlaying] = useState(true);
    const [visibleCount, setVisibleCount] = useState(3);

    useEffect(() => {
        const updateVisibleCount = () => {
            if (window.innerWidth >= 1024) setVisibleCount(3);
            else if (window.innerWidth >= 768) setVisibleCount(2);
            else setVisibleCount(1);
        };
        updateVisibleCount();
        window.addEventListener('resize', updateVisibleCount);
        return () => window.removeEventListener('resize', updateVisibleCount);
    }, []);

    const nextSlide = useCallback(() => {
        if (testimonials.length <= visibleCount) return;
        setCurrentIndex((prev) => (prev + 1) % testimonials.length);
    }, [testimonials.length, visibleCount]);

    const prevSlide = () => {
        if (testimonials.length <= visibleCount) return;
        setCurrentIndex((prev) => (prev - 1 + testimonials.length) % testimonials.length);
    };

    useEffect(() => {
        if (!isAutoPlaying || testimonials.length <= visibleCount) return;
        const interval = setInterval(nextSlide, 5000);
        return () => clearInterval(interval);
    }, [isAutoPlaying, nextSlide, testimonials.length, visibleCount]);

    return (
        <section id="testimonials" className="py-24 px-6 bg-primary-black text-soft-white overflow-hidden">
            <div className="max-w-7xl mx-auto">
                <div className="text-center mb-20">
                    <span className="text-primary-beige uppercase tracking-[0.3em] text-xs font-semibold">Melodies Shared</span>
                    <h2 className="text-4xl md:text-5xl font-light mt-2 uppercase tracking-wider">
                        Client Testimonials
                    </h2>
                </div>

                {testimonials.length > 0 ? (
                    <div
                        className="relative group"
                        onMouseEnter={() => setIsAutoPlaying(false)}
                        onMouseLeave={() => setIsAutoPlaying(true)}
                    >
                        {testimonials.length > visibleCount ? (
                            <>
                                <div className="overflow-hidden">
                                    <div
                                        className="flex transition-transform duration-700 ease-in-out"
                                        style={{ transform: `translateX(-${currentIndex * (100 / visibleCount)}%)` }}
                                    >
                                        {testimonials.map((t) => (
                                            <div key={t.id} className="w-full md:w-1/2 lg:w-1/3 flex-shrink-0 px-4">
                                                <VideoCard
                                                    clientName={t.client_name}
                                                    videoUrl={t.video_url}
                                                    testimonialText={t.testimonial_text}
                                                />
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                <button
                                    onClick={prevSlide}
                                    className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-4 md:-translate-x-8 p-3 bg-white/10 hover:bg-white/20 rounded-full transition-all opacity-0 group-hover:opacity-100 backdrop-blur-sm"
                                >
                                    <ChevronLeft size={24} />
                                </button>
                                <button
                                    onClick={nextSlide}
                                    className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-4 md:translate-x-8 p-3 bg-white/10 hover:bg-white/20 rounded-full transition-all opacity-0 group-hover:opacity-100 backdrop-blur-sm"
                                >
                                    <ChevronRight size={24} />
                                </button>

                                <div className="flex justify-center space-x-2 mt-12">
                                    {testimonials.map((_, idx) => (
                                        <button
                                            key={idx}
                                            onClick={() => setCurrentIndex(idx)}
                                            className={`w-1.5 h-1.5 rounded-full transition-all ${idx === currentIndex ? 'bg-primary-beige w-6' : 'bg-white/20'}`}
                                        />
                                    ))}
                                </div>
                            </>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                                {testimonials.map((t) => (
                                    <VideoCard
                                        key={t.id}
                                        clientName={t.client_name}
                                        videoUrl={t.video_url}
                                        testimonialText={t.testimonial_text}
                                    />
                                ))}
                            </div>
                        )}
                    </div>
                ) : (
                    <div className="text-center py-20 bg-white/10 italic text-soft-white/40 rounded-2xl">
                        Voices of luxury weddings...
                    </div>
                )}
            </div>
        </section>
    );
};

export default TestimonialsSection;
