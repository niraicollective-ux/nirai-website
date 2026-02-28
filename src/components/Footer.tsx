'use client';

import React, { useEffect, useState } from 'react';
import { createBrowserClient } from '@/utils/supabase/client';
import { Instagram, Youtube, Facebook, Music, Link as LinkIcon, Phone, Mail } from 'lucide-react';

interface SocialLink {
    id: string;
    name: string;
    url: string;
    icon: string;
}

const Footer = () => {
    const [socialLinks, setSocialLinks] = useState<SocialLink[]>([]);
    const supabase = createBrowserClient();

    useEffect(() => {
        const fetchSocial = async () => {
            const { data } = await supabase.from('social_links').select('*').order('created_at', { ascending: true });
            if (data) setSocialLinks(data);
        };
        fetchSocial();
    }, []);

    const getIcon = (iconName: string) => {
        switch (iconName) {
            case 'Instagram': return <Instagram size={18} />;
            case 'Youtube': return <Youtube size={18} />;
            case 'Facebook': return <Facebook size={18} />;
            case 'Music': return <Music size={18} />;
            default: return <LinkIcon size={18} />;
        }
    };

    const scrollToSection = (id: string) => {
        const element = document.getElementById(id);
        if (element) {
            element.scrollIntoView({ behavior: 'smooth' });
        }
    };

    return (
        <footer className="bg-primary-black text-soft-white pt-24 pb-12 px-6">
            <div className="max-w-6xl mx-auto">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-16">
                    {/* Brand Section */}
                    <div className="md:col-span-1 space-y-6">
                        <h2 className="text-xl font-light tracking-[0.2em] uppercase">Nirai Collective</h2>
                        <p className="text-xs text-soft-white/50 leading-relaxed max-w-[200px]">
                            An Indian Classical Fusion Narrative Wedding Band. Curating astounding musical experiences for your special day.
                        </p>
                    </div>

                    {/* Quick Links */}
                    <div className="md:col-span-1 space-y-6">
                        <h3 className="text-[10px] uppercase tracking-[0.3em] font-bold text-primary-beige">Quick Links</h3>
                        <ul className="space-y-3 text-xs uppercase tracking-widest font-light">
                            <li><button onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} className="hover:text-primary-beige transition-colors">Home</button></li>
                            <li><a href="/about" className="hover:text-primary-beige transition-colors">About Us</a></li>
                            <li><button onClick={() => scrollToSection('works')} className="hover:text-primary-beige transition-colors">Our Works</button></li>
                            <li><button onClick={() => scrollToSection('testimonials')} className="hover:text-primary-beige transition-colors">Testimonials</button></li>
                            <li><button onClick={() => scrollToSection('contact')} className="hover:text-primary-beige transition-colors">Contact Us</button></li>
                        </ul>
                    </div>

                    {/* Social Media */}
                    <div className="md:col-span-1 space-y-6">
                        <h3 className="text-[10px] uppercase tracking-[0.3em] font-bold text-primary-beige">Follow Us</h3>
                        <div className="flex flex-wrap gap-4">
                            {socialLinks.map(link => (
                                <a key={link.id} href={link.url} target="_blank" rel="noopener noreferrer" className="p-2 border border-soft-white/10 rounded-full hover:bg-soft-white/10 transition-all" title={link.name}>
                                    {getIcon(link.icon)}
                                </a>
                            ))}
                        </div>
                    </div>

                    {/* Contact Info */}
                    <div className="md:col-span-1 space-y-6">
                        <h3 className="text-[10px] uppercase tracking-[0.3em] font-bold text-primary-beige">Get In Touch</h3>
                        <div className="space-y-4 text-xs font-light tracking-wider">
                            <a href="tel:+919940625079" className="flex items-center space-x-3 hover:text-primary-beige transition-colors">
                                <Phone size={14} className="text-primary-beige" />
                                <span>+91 99406 25079</span>
                            </a>
                            <div className="flex items-center space-x-3 text-soft-white/50">
                                <Mail size={14} className="text-primary-beige" />
                                <span>contact@niraicollective.com</span>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="pt-12 border-t border-soft-white/5 text-center">
                    <p className="text-[10px] uppercase tracking-[0.3em] font-bold text-soft-white/20">
                        &copy; {new Date().getFullYear()} Nirai Collective. All rights reserved.
                    </p>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
