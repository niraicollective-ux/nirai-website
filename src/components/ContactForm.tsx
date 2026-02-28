'use client';

import React, { useState } from 'react';
import { createBrowserClient } from '@/utils/supabase/client';

const ContactForm = () => {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        event_date: '',
        description: '',
    });

    const [errors, setErrors] = useState<Record<string, string>>({});
    const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');

    const validate = () => {
        const newErrors: Record<string, string> = {};

        if (!formData.name.trim()) newErrors.name = 'Name is required';

        const emailRegex = /^[^@]+@[^@]+\.[^@]+$/;
        if (!formData.email.match(emailRegex)) {
            newErrors.email = 'Please enter a valid email address';
        }

        if (!formData.phone.match(/^\d{10}$/)) {
            newErrors.phone = 'Phone number must be exactly 10 digits';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!validate()) return;

        setStatus('submitting');

        try {
            const supabase = createBrowserClient();
            const { error } = await supabase.from('contacts').insert([
                {
                    name: formData.name,
                    email: formData.email,
                    phone: formData.phone,
                    event_date: formData.event_date || null,
                    description: formData.description,
                    status: 'Enquiry'
                }
            ]);

            if (error) throw error;

            setStatus('success');
            setFormData({ name: '', email: '', phone: '', event_date: '', description: '' });
        } catch (err) {
            console.error(err);
            setStatus('error');
        }
    };

    return (
        <section id="contact" className="py-24 px-6 bg-soft-white">
            <div className="max-w-4xl mx-auto bg-white p-12 rounded-2xl shadow-sm border border-primary-black/5">
                <div className="text-center mb-16">
                    <span className="text-primary-beige uppercase tracking-[0.3em] text-xs font-semibold">Connect With Us</span>
                    <h2 className="text-4xl md:text-5xl font-light mt-2 text-primary-black uppercase tracking-wider">
                        Contact
                    </h2>
                </div>

                {status === 'success' ? (
                    <div className="bg-primary-beige/20 p-8 text-center border border-primary-beige">
                        <h3 className="text-2xl font-light text-primary-black mb-2 uppercase">Thank You</h3>
                        <p className="text-primary-black/70 italic">Your inquiry has been received. We will get in touch with you shortly.</p>
                        <button
                            onClick={() => setStatus('idle')}
                            className="mt-6 text-sm uppercase tracking-widest underline underline-offset-4"
                        >
                            Send another message
                        </button>
                    </div>
                ) : (
                    <form onSubmit={handleSubmit} className="space-y-8">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <div className="space-y-2">
                                <label className="text-xs uppercase tracking-widest text-primary-black/60">Name *</label>
                                <input
                                    type="text"
                                    required
                                    placeholder="Your Name"
                                    className={`w-full bg-transparent border-b ${errors.name ? 'border-red-500' : 'border-primary-black'} py-3 focus:outline-none focus:border-primary-beige transition-colors`}
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                />
                                {errors.name && <p className="text-xs text-red-500">{errors.name}</p>}
                            </div>

                            <div className="space-y-2">
                                <label className="text-xs uppercase tracking-widest text-primary-black/60">Email *</label>
                                <input
                                    type="email"
                                    required
                                    placeholder="hello@example.com"
                                    className={`w-full bg-transparent border-b ${errors.email ? 'border-red-500' : 'border-primary-black'} py-3 focus:outline-none focus:border-primary-beige transition-colors`}
                                    value={formData.email}
                                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                />
                                {errors.email && <p className="text-xs text-red-500">{errors.email}</p>}
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <div className="space-y-2">
                                <label className="text-xs uppercase tracking-widest text-primary-black/60">Contact Number *</label>
                                <input
                                    type="text"
                                    required
                                    placeholder="10 digit number"
                                    className={`w-full bg-transparent border-b ${errors.phone ? 'border-red-500' : 'border-primary-black'} py-3 focus:outline-none focus:border-primary-beige transition-colors`}
                                    value={formData.phone}
                                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                />
                                {errors.phone && <p className="text-xs text-red-500">{errors.phone}</p>}
                            </div>

                            <div className="space-y-2">
                                <label className="text-xs uppercase tracking-widest text-primary-black/60">Event Date</label>
                                <input
                                    type="date"
                                    className="w-full bg-transparent border-b border-primary-black py-3 focus:outline-none focus:border-primary-beige transition-colors"
                                    value={formData.event_date}
                                    onChange={(e) => setFormData({ ...formData, event_date: e.target.value })}
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-xs uppercase tracking-widest text-primary-black/60">Description</label>
                            <textarea
                                placeholder="Tell us about your event..."
                                rows={4}
                                className="w-full bg-transparent border-b border-primary-black py-3 focus:outline-none focus:border-primary-beige transition-colors resize-none"
                                value={formData.description}
                                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={status === 'submitting'}
                            className="w-full py-4 bg-primary-black text-soft-white uppercase tracking-[0.3em] text-sm rounded-full hover:bg-primary-beige hover:text-primary-black transition-all duration-300 disabled:opacity-50"
                        >
                            {status === 'submitting' ? 'Sending...' : 'Submit Inquiry'}
                        </button>

                        {status === 'error' && (
                            <p className="text-sm text-red-500 text-center">Something went wrong. Please try again or contact us directly.</p>
                        )}
                    </form>
                )}
            </div>
        </section>
    );
};

export default ContactForm;
