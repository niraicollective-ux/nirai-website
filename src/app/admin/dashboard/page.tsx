'use client';

import React, { useState, useEffect } from 'react';
import { createBrowserClient } from '@/utils/supabase/client';
import { Filter, Calendar, Plus, Edit2, Trash2, X, Upload, Image as ImageIcon, AlertTriangle } from 'lucide-react';
import { updateSetting, saveSocialLink, deleteSocialLink, updateInquiryStatus, getInquiries, uploadImage } from '../actions';

interface Inquiry {
    id: string;
    name: string;
    email: string;
    phone: string;
    event_date: string;
    description: string;
    status: string;
    created_at: string;
}

interface SocialLink {
    id: string;
    name: string;
    url: string;
    icon: string;
}

const DashboardPage = () => {
    const [inquiries, setInquiries] = useState<Inquiry[]>([]);
    const [loading, setLoading] = useState(true);
    const [statusFilter, setStatusFilter] = useState('All');
    const [dateFilter, setDateFilter] = useState('All');

    const [heroImage, setHeroImage] = useState('');
    const [aboutImage, setAboutImage] = useState('');
    const [uploadingHero, setUploadingHero] = useState(false);
    const [uploadingAbout, setUploadingAbout] = useState(false);

    const [socialLinks, setSocialLinks] = useState<SocialLink[]>([]);
    const [isSocialModalOpen, setIsSocialModalOpen] = useState(false);
    const [editingSocial, setEditingSocial] = useState<SocialLink | null>(null);
    const [socialFormData, setSocialFormData] = useState({ name: '', url: '', icon: 'Instagram' });
    const [savingSocial, setSavingSocial] = useState(false);

    // Custom Delete Confirmation
    const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
    const [deleting, setDeleting] = useState(false);

    const supabase = createBrowserClient();

    const fetchData = async () => {
        setLoading(true);
        try {
            const days = dateFilter === 'Last 7 Days' ? 7 : dateFilter === 'Last 30 Days' ? 30 : undefined;
            const inquiryData = await getInquiries(statusFilter, days);
            if (inquiryData) setInquiries(inquiryData);

            const { data: settingsData } = await supabase.from('settings').select('*');
            if (settingsData) {
                const hero = settingsData.find(s => s.key === 'hero_banner_url');
                const about = settingsData.find(s => s.key === 'about_image_url');
                if (hero) setHeroImage(hero.value);
                if (about) setAboutImage(about.value);
            }

            const { data: socialData } = await supabase.from('social_links').select('*').order('created_at', { ascending: true });
            if (socialData) setSocialLinks(socialData);
        } catch (err) {
            console.error('Error:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, [statusFilter, dateFilter]);

    const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>, type: 'hero' | 'about') => {
        const file = e.target.files?.[0];
        if (!file) return;
        if (file.size > 10 * 1024 * 1024) return alert('File size exceeds 10MB.');

        const isHero = type === 'hero';
        isHero ? setUploadingHero(true) : setUploadingAbout(true);

        try {
            const base64 = await new Promise<string>((resolve, reject) => {
                const reader = new FileReader();
                reader.readAsDataURL(file);
                reader.onload = () => resolve((reader.result as string).split(',')[1]);
                reader.onerror = (e) => reject(e);
            });

            const publicUrl = await uploadImage({ name: file.name, type: file.type, base64 }, 'media');
            await updateSetting(isHero ? 'hero_banner_url' : 'about_image_url', publicUrl);

            isHero ? setHeroImage(publicUrl) : setAboutImage(publicUrl);
            alert('Update successful');
        } catch (err: any) {
            console.error('Upload error:', err);
            alert(`Error: ${err.message || 'Upload failed'}`);
        } finally {
            isHero ? setUploadingHero(false) : setUploadingAbout(false);
        }
    };

    const handleStatusChangeAction = async (id: string, newStatus: string) => {
        try {
            await updateInquiryStatus(id, newStatus);
            setInquiries(inquiries.map(inv => inv.id === id ? { ...inv, status: newStatus } : inv));
        } catch (err) {
            alert('Error updating status');
        }
    };

    const handleSocialSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSavingSocial(true);
        try {
            await saveSocialLink(socialFormData, editingSocial?.id);
            await fetchData();
            closeSocialModal();
        } catch (err) {
            alert('Error saving social link.');
        } finally {
            setSavingSocial(false);
        }
    };

    const triggerDelete = (id: string) => {
        setDeleteConfirmId(id);
    };

    const confirmDeleteSocial = async () => {
        if (!deleteConfirmId) return;
        setDeleting(true);
        try {
            await deleteSocialLink(deleteConfirmId);
            setSocialLinks(socialLinks.filter(s => s.id !== deleteConfirmId));
            setDeleteConfirmId(null);
        } catch (err) {
            alert('Error deleting link');
        } finally {
            setDeleting(false);
        }
    };

    const openSocialModal = (social?: SocialLink) => {
        if (social) {
            setEditingSocial(social);
            setSocialFormData({ name: social.name, url: social.url, icon: social.icon });
        } else {
            setEditingSocial(null);
            setSocialFormData({ name: '', url: '', icon: 'Instagram' });
        }
        setIsSocialModalOpen(true);
    };

    const closeSocialModal = () => {
        setIsSocialModalOpen(false);
        setEditingSocial(null);
    };

    return (
        <div className="space-y-12 pb-20">
            {/* Image Management Section */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="bg-white p-8 rounded-2xl shadow-sm border border-primary-black/5">
                    <h2 className="text-xl font-light uppercase tracking-widest text-primary-black mb-6">Hero Image Management</h2>
                    <div className="space-y-6">
                        {heroImage ? (
                            <div className="aspect-video relative rounded-lg overflow-hidden border border-primary-black/10">
                                <img src={heroImage} alt="Hero" className="w-full h-full object-cover" />
                                <div className="absolute inset-0 bg-black/40 opacity-0 hover:opacity-100 transition-opacity flex items-center justify-center">
                                    <label className="cursor-pointer p-3 bg-white rounded-full text-primary-black">
                                        <Upload size={20} />
                                        <input type="file" className="hidden" accept="image/*" onChange={(e) => handleImageUpload(e, 'hero')} />
                                    </label>
                                </div>
                            </div>
                        ) : (
                            <label className="aspect-video flex flex-col items-center justify-center border-2 border-dashed border-primary-black/10 rounded-lg cursor-pointer hover:bg-soft-white transition-colors">
                                <Upload size={32} className="text-primary-black/20 mb-2" />
                                <span className="text-xs uppercase tracking-widest text-primary-black/40">Upload Hero Image</span>
                                <input type="file" className="hidden" accept="image/*" onChange={(e) => handleImageUpload(e, 'hero')} />
                            </label>
                        )}
                        {uploadingHero && <p className="text-[10px] uppercase tracking-widest text-primary-black/60 animate-pulse">Uploading...</p>}
                    </div>
                </div>

                <div className="bg-white p-8 rounded-2xl shadow-sm border border-primary-black/5">
                    <h2 className="text-xl font-light uppercase tracking-widest text-primary-black mb-6">About Us Image Management</h2>
                    <div className="space-y-6">
                        {aboutImage ? (
                            <div className="aspect-[4/5] max-h-48 relative rounded-lg overflow-hidden border border-primary-black/10">
                                <img src={aboutImage} alt="About" className="w-full h-full object-cover" />
                                <div className="absolute inset-0 bg-black/40 opacity-0 hover:opacity-100 transition-opacity flex items-center justify-center">
                                    <label className="cursor-pointer p-3 bg-white rounded-full text-primary-black">
                                        <Upload size={20} />
                                        <input type="file" className="hidden" accept="image/*" onChange={(e) => handleImageUpload(e, 'about')} />
                                    </label>
                                </div>
                            </div>
                        ) : (
                            <label className="aspect-[4/5] max-h-48 flex flex-col items-center justify-center border-2 border-dashed border-primary-black/10 rounded-lg cursor-pointer hover:bg-soft-white transition-colors">
                                <Upload size={32} className="text-primary-black/20 mb-2" />
                                <span className="text-xs uppercase tracking-widest text-primary-black/40">Upload About Image</span>
                                <input type="file" className="hidden" accept="image/*" onChange={(e) => handleImageUpload(e, 'about')} />
                            </label>
                        )}
                        {uploadingAbout && <p className="text-[10px] uppercase tracking-widest text-primary-black/60 animate-pulse">Uploading...</p>}
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-1 bg-white p-8 rounded-2xl shadow-sm border border-primary-black/5">
                    <div className="flex justify-between items-center mb-6">
                        <h2 className="text-xl font-light uppercase tracking-widest text-primary-black">Social Links</h2>
                        <button onClick={() => openSocialModal()} className="p-2 bg-primary-black text-soft-white rounded hover:bg-black transition-all">
                            <Plus size={14} />
                        </button>
                    </div>
                    <div className="space-y-3">
                        {socialLinks.map(link => (
                            <div key={link.id} className="flex items-center justify-between p-4 bg-soft-white rounded-xl border border-primary-black/5 group">
                                <span className="text-xs font-bold uppercase tracking-tighter">{link.name}</span>
                                <div className="flex space-x-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <button onClick={() => openSocialModal(link)} className="p-1 text-primary-black/30 hover:text-black transition-colors">
                                        <Edit2 size={14} />
                                    </button>
                                    <button onClick={() => triggerDelete(link.id)} className="p-1 text-primary-black/30 hover:text-red-500 transition-colors">
                                        <Trash2 size={14} />
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="lg:col-span-2 space-y-6">
                    <div className="flex justify-between items-center">
                        <h1 className="text-2xl font-light text-primary-black uppercase tracking-wider">Contact Inquiries</h1>
                        <div className="flex space-x-4">
                            <select className="bg-white border border-primary-black/10 px-4 py-2 rounded-md text-[10px] font-bold uppercase tracking-widest focus:outline-none" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                                <option value="All">All Statuses</option>
                                <option value="Enquiry">Enquiry</option>
                                <option value="Contacted">Contacted</option>
                                <option value="Confirmed">Confirmed</option>
                                <option value="Lost">Lost</option>
                            </select>
                        </div>
                    </div>

                    <div className="bg-white rounded-2xl shadow-sm overflow-hidden border border-primary-black/5">
                        <table className="w-full text-left">
                            <thead className="bg-primary-black text-soft-white uppercase text-[10px] tracking-[0.2em]">
                                <tr>
                                    <th className="px-6 py-5 font-bold">Name</th>
                                    <th className="px-6 py-5 font-bold">Event Date</th>
                                    <th className="px-6 py-5 font-bold">Status</th>
                                    <th className="px-6 py-5 font-bold">Received</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-primary-black/5 text-sm">
                                {loading ? (
                                    <tr><td colSpan={4} className="px-6 py-12 text-center italic opacity-30">Loading...</td></tr>
                                ) : inquiries.length === 0 ? (
                                    <tr><td colSpan={4} className="px-6 py-12 text-center italic opacity-30">No inquiries found</td></tr>
                                ) : (
                                    inquiries.map((inquiry) => (
                                        <tr key={inquiry.id} className="hover:bg-primary-beige/5 transition-colors">
                                            <td className="px-6 py-4">
                                                <div className="font-medium">{inquiry.name}</div>
                                                <div className="text-[10px] opacity-40">{inquiry.email}</div>
                                            </td>
                                            <td className="px-6 py-4">
                                                {inquiry.event_date ? new Date(inquiry.event_date).toLocaleDateString() : 'N/A'}
                                            </td>
                                            <td className="px-6 py-4">
                                                <select
                                                    className="text-[10px] font-bold uppercase tracking-widest px-3 py-1 rounded bg-soft-white border border-primary-black/10"
                                                    value={inquiry.status}
                                                    onChange={(e) => handleStatusChangeAction(inquiry.id, e.target.value)}
                                                >
                                                    <option value="Enquiry">Enquiry</option>
                                                    <option value="Contacted">Contacted</option>
                                                    <option value="Confirmed">Confirmed</option>
                                                    <option value="Lost">Lost</option>
                                                </select>
                                            </td>
                                            <td className="px-6 py-4 text-[10px] opacity-40">
                                                {new Date(inquiry.created_at).toLocaleDateString()}
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            {/* Social Link Modal */}
            {isSocialModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-primary-black/60 backdrop-blur-sm p-6">
                    <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
                        <div className="flex justify-between items-center px-8 py-6 border-b border-primary-black/5">
                            <h2 className="text-xl font-light uppercase tracking-widest">{editingSocial ? 'Edit Link' : 'Add Social Link'}</h2>
                            <button onClick={closeSocialModal} className="text-primary-black/30 hover:text-black"><X size={24} /></button>
                        </div>
                        <form onSubmit={handleSocialSubmit} className="p-8 space-y-6">
                            <div className="space-y-1">
                                <label className="text-[10px] uppercase tracking-widest font-bold text-primary-black/40">Name</label>
                                <input type="text" required className="w-full border-b border-primary-black/20 py-2 focus:outline-none focus:border-black text-sm" value={socialFormData.name} onChange={(e) => setSocialFormData({ ...socialFormData, name: e.target.value })} />
                            </div>
                            <div className="space-y-1">
                                <label className="text-[10px] uppercase tracking-widest font-bold text-primary-black/40">URL</label>
                                <input type="url" required className="w-full border-b border-primary-black/20 py-2 focus:outline-none focus:border-black text-sm" value={socialFormData.url} onChange={(e) => setSocialFormData({ ...socialFormData, url: e.target.value })} />
                            </div>
                            <div className="space-y-1">
                                <label className="text-[10px] uppercase tracking-widest font-bold text-primary-black/40">Icon</label>
                                <select className="w-full border-b border-primary-black/20 py-2 focus:outline-none focus:border-black text-sm" value={socialFormData.icon} onChange={(e) => setSocialFormData({ ...socialFormData, icon: e.target.value })}>
                                    <option value="Instagram">Instagram</option>
                                    <option value="Youtube">Youtube</option>
                                    <option value="Facebook">Facebook</option>
                                    <option value="Music">Spotify</option>
                                    <option value="Link">External Link</option>
                                </select>
                            </div>
                            <button type="submit" disabled={savingSocial} className="w-full py-4 bg-primary-black text-soft-white uppercase tracking-widest text-xs font-bold hover:bg-black transition-all">
                                {savingSocial ? 'Saving...' : (editingSocial ? 'Save Changes' : 'Add Connection')}
                            </button>
                        </form>
                    </div>
                </div>
            )}

            {/* Delete Confirmation Modal */}
            {deleteConfirmId && (
                <div className="fixed inset-0 z-[60] flex items-center justify-center bg-primary-black/60 backdrop-blur-sm p-6">
                    <div className="bg-white w-full max-w-sm rounded-2xl shadow-2xl p-8 text-center animate-in fade-in zoom-in duration-200">
                        <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-6">
                            <AlertTriangle className="text-red-500" size={32} />
                        </div>
                        <h2 className="text-xl font-light uppercase tracking-widest mb-2">Are you sure?</h2>
                        <p className="text-primary-black/50 text-xs mb-8">This action cannot be undone. This link will be permanently removed.</p>
                        <div className="flex space-x-4">
                            <button onClick={() => setDeleteConfirmId(null)} className="flex-1 py-4 border border-primary-black/10 text-[10px] uppercase tracking-widest font-bold hover:bg-soft-white transition-all rounded-lg">Cancel</button>
                            <button onClick={confirmDeleteSocial} disabled={deleting} className="flex-1 py-4 bg-red-500 text-white text-[10px] uppercase tracking-widest font-bold hover:bg-red-600 transition-all rounded-lg">
                                {deleting ? 'Deleting...' : 'Delete Now'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default DashboardPage;
