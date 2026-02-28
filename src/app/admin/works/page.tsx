'use client';

import React, { useState, useEffect } from 'react';
import { createBrowserClient } from '@/utils/supabase/client';
import { Plus, Edit2, Trash2, X, Link as LinkIcon, Video, AlertTriangle } from 'lucide-react';
import { saveWork, deleteWork } from '../actions';

interface Work {
    id: string;
    title: string;
    video_url: string;
    description: string;
}

const AdminWorksPage = () => {
    const [works, setWorks] = useState<Work[]>([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingWork, setEditingWork] = useState<Work | null>(null);
    const [formData, setFormData] = useState({ title: '', video_url: '', description: '' });
    const [saving, setSaving] = useState(false);

    // Custom Delete Confirmation
    const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
    const [deleting, setDeleting] = useState(false);

    const supabase = createBrowserClient();

    const fetchWorks = async () => {
        setLoading(true);
        const { data, error } = await supabase.from('works').select('*').order('created_at', { ascending: false });
        if (!error && data) setWorks(data);
        setLoading(false);
    };

    useEffect(() => {
        fetchWorks();
    }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        try {
            await saveWork(formData, editingWork?.id);
            await fetchWorks();
            closeModal();
        } catch (err) {
            alert('Error saving work.');
        } finally {
            setSaving(false);
        }
    };

    const triggerDelete = (id: string) => {
        setDeleteConfirmId(id);
    };

    const confirmDeleteWork = async () => {
        if (!deleteConfirmId) return;
        setDeleting(true);
        try {
            await deleteWork(deleteConfirmId);
            setWorks(works.filter(w => w.id !== deleteConfirmId));
            setDeleteConfirmId(null);
            setTimeout(fetchWorks, 500);
        } catch (err) {
            alert('Error deleting work');
        } finally {
            setDeleting(false);
        }
    };

    const openModal = (work?: Work) => {
        if (work) {
            setEditingWork(work);
            setFormData({ title: work.title, video_url: work.video_url, description: work.description });
        } else {
            setEditingWork(null);
            setFormData({ title: '', video_url: '', description: '' });
        }
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setEditingWork(null);
        setFormData({ title: '', video_url: '', description: '' });
    };

    return (
        <div className="space-y-12">
            <div className="flex justify-between items-center">
                <h1 className="text-2xl font-light text-primary-black uppercase tracking-wider">Manage Works</h1>
                <button
                    onClick={() => openModal()}
                    className="flex items-center space-x-2 px-8 py-3 bg-primary-black text-soft-white uppercase tracking-widest text-[10px] font-bold hover:bg-black transition-all shadow-md rounded-lg"
                >
                    <Plus size={14} />
                    <span>Add New Work</span>
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {loading ? (
                    <div className="col-span-full text-center py-20 opacity-30 italic uppercase text-xs">Curating works...</div>
                ) : works.length === 0 ? (
                    <div className="col-span-full text-center py-20 bg-white border border-dashed border-primary-black/10 rounded-2xl opacity-30 italic uppercase text-xs">
                        No works added yet.
                    </div>
                ) : (
                    works.map((work) => (
                        <div key={work.id} className="bg-white rounded-2xl shadow-sm border border-primary-black/5 overflow-hidden group">
                            <div className="aspect-video bg-primary-black/5 relative flex items-center justify-center">
                                <Video size={40} className="opacity-10" />
                            </div>
                            <div className="p-6">
                                <h3 className="text-sm font-bold uppercase tracking-tight text-primary-black mb-2">{work.title}</h3>
                                <p className="text-xs opacity-50 line-clamp-2 h-8">{work.description || 'No description provided.'}</p>
                                <div className="flex justify-between items-center pt-6 mt-4 border-t border-primary-black/5">
                                    <a href={work.video_url} target="_blank" rel="noopener noreferrer" className="opacity-30 hover:opacity-100 transition-opacity">
                                        <LinkIcon size={16} />
                                    </a>
                                    <div className="flex space-x-4">
                                        <button onClick={() => openModal(work)} className="opacity-30 hover:opacity-100 transition-opacity">
                                            <Edit2 size={16} />
                                        </button>
                                        <button onClick={() => triggerDelete(work.id)} className="opacity-30 hover:text-red-500 transition-colors">
                                            <Trash2 size={16} />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))
                )}
            </div>

            {/* Modal & Confirmation */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-primary-black/60 backdrop-blur-sm p-6">
                    <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
                        <div className="flex justify-between items-center px-8 py-6 border-b border-primary-black/5">
                            <h2 className="text-xl font-light uppercase tracking-widest">{editingWork ? 'Edit Work' : 'Add New Work'}</h2>
                            <button onClick={closeModal} className="opacity-30 hover:opacity-100"><X size={24} /></button>
                        </div>
                        <form onSubmit={handleSubmit} className="p-8 space-y-6">
                            <div className="space-y-1">
                                <label className="text-[10px] uppercase tracking-widest font-bold opacity-40">Title *</label>
                                <input type="text" required className="w-full border-b border-primary-black/20 py-2 focus:outline-none focus:border-black text-sm" value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })} />
                            </div>
                            <div className="space-y-1">
                                <label className="text-[10px] uppercase tracking-widest font-bold opacity-40">YouTube URL *</label>
                                <input type="url" required className="w-full border-b border-primary-black/20 py-2 focus:outline-none focus:border-black text-sm" value={formData.video_url} onChange={(e) => setFormData({ ...formData, video_url: e.target.value })} />
                            </div>
                            <div className="space-y-1">
                                <label className="text-[10px] uppercase tracking-widest font-bold opacity-40">Description</label>
                                <textarea className="w-full border-b border-primary-black/20 py-2 focus:outline-none focus:border-black text-sm resize-none" rows={3} value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} />
                            </div>
                            <div className="pt-4 flex space-x-4">
                                <button type="button" onClick={closeModal} className="flex-1 py-4 border border-primary-black/10 text-[10px] uppercase tracking-widest font-bold hover:bg-soft-white rounded-lg transition-all">Cancel</button>
                                <button type="submit" disabled={saving} className="flex-1 py-4 bg-primary-black text-soft-white text-[10px] uppercase tracking-widest font-bold hover:bg-black rounded-lg transition-all">
                                    {saving ? 'Saving...' : (editingWork ? 'Save Changes' : 'Add Work')}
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
                        <h2 className="text-xl font-light uppercase tracking-widest mb-2">Delete Work?</h2>
                        <p className="text-primary-black/50 text-xs mb-8">This action cannot be undone. This work item will be permanently removed.</p>
                        <div className="flex space-x-4">
                            <button onClick={() => setDeleteConfirmId(null)} className="flex-1 py-4 border border-primary-black/10 text-[10px] uppercase tracking-widest font-bold hover:bg-soft-white rounded-lg transition-all">Cancel</button>
                            <button onClick={confirmDeleteWork} disabled={deleting} className="flex-1 py-4 bg-red-500 text-white text-[10px] uppercase tracking-widest font-bold hover:bg-red-600 rounded-lg transition-all">
                                {deleting ? 'Deleting...' : 'Delete Now'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminWorksPage;
