'use client';

import React, { useState, useEffect } from 'react';
import { createBrowserClient } from '@/utils/supabase/client';
import { Plus, Edit2, Trash2, X, Quote, Video, AlertTriangle } from 'lucide-react';
import { saveTestimonial, deleteTestimonial } from '../actions';

interface Testimonial {
    id: string;
    client_name: string;
    video_url: string;
    testimonial_text: string;
}

const AdminTestimonialsPage = () => {
    const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingTestimonial, setEditingTestimonial] = useState<Testimonial | null>(null);
    const [formData, setFormData] = useState({ client_name: '', video_url: '', testimonial_text: '' });
    const [saving, setSaving] = useState(false);

    // Custom Delete Confirmation
    const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
    const [deleting, setDeleting] = useState(false);

    const supabase = createBrowserClient();

    const fetchTestimonials = async () => {
        setLoading(true);
        const { data, error } = await supabase.from('testimonials').select('*').order('created_at', { ascending: false });
        if (!error && data) setTestimonials(data);
        setLoading(false);
    };

    useEffect(() => {
        fetchTestimonials();
    }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        try {
            await saveTestimonial(formData, editingTestimonial?.id);
            await fetchTestimonials();
            closeModal();
        } catch (err) {
            alert('Error saving testimonial.');
        } finally {
            setSaving(false);
        }
    };

    const triggerDelete = (id: string) => {
        setDeleteConfirmId(id);
    };

    const confirmDeleteTestimonial = async () => {
        if (!deleteConfirmId) return;
        setDeleting(true);
        try {
            await deleteTestimonial(deleteConfirmId);
            setTestimonials(testimonials.filter(t => t.id !== deleteConfirmId));
            setDeleteConfirmId(null);
            setTimeout(fetchTestimonials, 500);
        } catch (err) {
            alert('Error deleting testimonial');
        } finally {
            setDeleting(false);
        }
    };

    const openModal = (testimonial?: Testimonial) => {
        if (testimonial) {
            setEditingTestimonial(testimonial);
            setFormData({
                client_name: testimonial.client_name,
                video_url: testimonial.video_url,
                testimonial_text: testimonial.testimonial_text
            });
        } else {
            setEditingTestimonial(null);
            setFormData({ client_name: '', video_url: '', testimonial_text: '' });
        }
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setEditingTestimonial(null);
        setFormData({ client_name: '', video_url: '', testimonial_text: '' });
    };

    return (
        <div className="space-y-12">
            <div className="flex justify-between items-center">
                <h1 className="text-2xl font-light text-primary-black uppercase tracking-wider">Manage Testimonials</h1>
                <button
                    onClick={() => openModal()}
                    className="flex items-center space-x-2 px-8 py-3 bg-primary-black text-soft-white uppercase tracking-widest text-[10px] font-bold hover:bg-black transition-all shadow-md rounded-lg"
                >
                    <Plus size={14} />
                    <span>Add Testimonial</span>
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {loading ? (
                    <div className="col-span-full text-center py-20 opacity-30 italic uppercase text-xs">Fetching reviews...</div>
                ) : testimonials.length === 0 ? (
                    <div className="col-span-full text-center py-20 bg-white border border-dashed border-primary-black/10 rounded-2xl opacity-30 italic uppercase text-xs">
                        No testimonials added yet.
                    </div>
                ) : (
                    testimonials.map((t) => (
                        <div key={t.id} className="bg-white rounded-2xl shadow-sm border border-primary-black/5 flex flex-col group">
                            <div className="p-8 flex-1 space-y-6">
                                <div className="flex justify-between items-start">
                                    <div className="w-8 h-8 bg-primary-black/5 rounded-full flex items-center justify-center text-primary-black/20">
                                        <Quote size={16} />
                                    </div>
                                    <div className="flex space-x-3 opacity-0 group-hover:opacity-100 transition-opacity">
                                        <button onClick={() => openModal(t)} className="opacity-30 hover:opacity-100"><Edit2 size={14} /></button>
                                        <button onClick={() => triggerDelete(t.id)} className="opacity-30 hover:text-red-500 transition-colors"><Trash2 size={14} /></button>
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <h3 className="text-sm font-bold uppercase tracking-tight text-primary-black">{t.client_name}</h3>
                                    <p className="text-[9px] uppercase tracking-widest font-bold opacity-20">Verified client review</p>
                                </div>
                                <p className="text-xs opacity-60 italic leading-relaxed line-clamp-4">"{t.testimonial_text}"</p>
                            </div>
                            <div className="px-8 py-5 bg-primary-black/5 flex items-center justify-between rounded-b-2xl">
                                <span className="text-[9px] uppercase font-bold tracking-[0.25em] opacity-30">Video Content Linked</span>
                                <Video size={12} className="opacity-20" />
                            </div>
                        </div>
                    ))
                )}
            </div>

            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-primary-black/60 backdrop-blur-sm p-6">
                    <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
                        <div className="flex justify-between items-center px-8 py-6 border-b border-primary-black/5">
                            <h2 className="text-xl font-light uppercase tracking-widest">{editingTestimonial ? 'Edit Testimonial' : 'Add Testimonial'}</h2>
                            <button onClick={closeModal} className="opacity-30 hover:opacity-100"><X size={24} /></button>
                        </div>
                        <form onSubmit={handleSubmit} className="p-8 space-y-6">
                            <div className="space-y-1">
                                <label className="text-[10px] uppercase tracking-widest font-bold opacity-40">Client Name *</label>
                                <input type="text" required className="w-full border-b border-primary-black/20 py-2 focus:outline-none focus:border-black text-sm" value={formData.client_name} onChange={(e) => setFormData({ ...formData, client_name: e.target.value })} />
                            </div>
                            <div className="space-y-1">
                                <label className="text-[10px] uppercase tracking-widest font-bold opacity-40">Video URL *</label>
                                <input type="url" required className="w-full border-b border-primary-black/20 py-2 focus:outline-none focus:border-black text-sm" value={formData.video_url} onChange={(e) => setFormData({ ...formData, video_url: e.target.value })} />
                            </div>
                            <div className="space-y-1">
                                <label className="text-[10px] uppercase tracking-widest font-bold opacity-40">Testimonial *</label>
                                <textarea required className="w-full border-b border-primary-black/20 py-2 focus:outline-none focus:border-black text-sm resize-none" rows={4} value={formData.testimonial_text} onChange={(e) => setFormData({ ...formData, testimonial_text: e.target.value })} />
                            </div>
                            <div className="pt-4 flex space-x-4">
                                <button type="button" onClick={closeModal} className="flex-1 py-4 border border-primary-black/10 text-[10px] uppercase tracking-widest font-bold hover:bg-soft-white rounded-lg transition-all">Cancel</button>
                                <button type="submit" disabled={saving} className="flex-1 py-4 bg-primary-black text-soft-white text-[10px] uppercase tracking-widest font-bold hover:bg-black rounded-lg transition-all">
                                    {saving ? 'Saving...' : (editingTestimonial ? 'Save Changes' : 'Add Story')}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {deleteConfirmId && (
                <div className="fixed inset-0 z-[60] flex items-center justify-center bg-primary-black/60 backdrop-blur-sm p-6">
                    <div className="bg-white w-full max-w-sm rounded-2xl shadow-2xl p-8 text-center animate-in fade-in zoom-in duration-200">
                        <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-6">
                            <AlertTriangle className="text-red-500" size={32} />
                        </div>
                        <h2 className="text-xl font-light uppercase tracking-widest mb-2">Delete Story?</h2>
                        <p className="text-primary-black/50 text-xs mb-8">This action cannot be undone. This testimonial will be permanently removed.</p>
                        <div className="flex space-x-4">
                            <button onClick={() => setDeleteConfirmId(null)} className="flex-1 py-4 border border-primary-black/10 text-[10px] uppercase tracking-widest font-bold hover:bg-soft-white rounded-lg transition-all">Cancel</button>
                            <button onClick={confirmDeleteTestimonial} disabled={deleting} className="flex-1 py-4 bg-red-500 text-white text-[10px] uppercase tracking-widest font-bold hover:bg-red-600 rounded-lg transition-all">
                                {deleting ? 'Deleting...' : 'Delete Now'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminTestimonialsPage;
