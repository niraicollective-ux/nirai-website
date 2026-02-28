'use server';

import { createServerClient } from '@/utils/supabase/server';
import { revalidatePath } from 'next/cache';

// Works
export async function saveWork(formData: any, id?: string) {
    const supabase = await createServerClient();
    if (id) {
        const { error } = await supabase.from('works').update(formData).eq('id', id);
        if (error) throw error;
    } else {
        const { error } = await supabase.from('works').insert([formData]);
        if (error) throw error;
    }
    revalidatePath('/');
    revalidatePath('/works');
    revalidatePath('/admin/works');
}

export async function deleteWork(id: string) {
    const supabase = await createServerClient();
    const { error } = await supabase.from('works').delete().eq('id', id);
    if (error) throw error;
    revalidatePath('/');
    revalidatePath('/works');
    revalidatePath('/admin/works');
}

// Testimonials
export async function saveTestimonial(formData: any, id?: string) {
    const supabase = await createServerClient();
    if (id) {
        const { error } = await supabase.from('testimonials').update(formData).eq('id', id);
        if (error) throw error;
    } else {
        const { error } = await supabase.from('testimonials').insert([formData]);
        if (error) throw error;
    }
    revalidatePath('/');
    revalidatePath('/admin/testimonials');
}

export async function deleteTestimonial(id: string) {
    const supabase = await createServerClient();
    const { error } = await supabase.from('testimonials').delete().eq('id', id);
    if (error) throw error;
    revalidatePath('/');
    revalidatePath('/admin/testimonials');
}

// Settings
export async function updateSetting(key: string, value: string) {
    const supabase = await createServerClient();
    const { error } = await supabase.from('settings').upsert({ key, value });
    if (error) throw error;
    revalidatePath('/');
}

// Social Links
export async function saveSocialLink(formData: any, id?: string) {
    const supabase = await createServerClient();
    if (id) {
        const { error } = await supabase.from('social_links').update(formData).eq('id', id);
        if (error) throw error;
    } else {
        const { error } = await supabase.from('social_links').insert([formData]);
        if (error) throw error;
    }
    revalidatePath('/about');
}

export async function deleteSocialLink(id: string) {
    const supabase = await createServerClient();
    const { error } = await supabase.from('social_links').delete().eq('id', id);
    if (error) throw error;
    revalidatePath('/about');
    revalidatePath('/admin/dashboard');
}

// Inquiries
export async function getInquiries(status?: string, days?: number) {
    const supabase = await createServerClient();
    let query = supabase.from('contacts').select('*').order('created_at', { ascending: false });

    if (status && status !== 'All') {
        query = query.eq('status', status);
    }

    if (days) {
        const date = new Date();
        date.setDate(date.getDate() - days);
        query = query.gte('created_at', date.toISOString());
    }

    const { data, error } = await query;
    if (error) throw error;
    return data;
}

// Inquiry Status
export async function updateInquiryStatus(id: string, status: string) {
    const supabase = await createServerClient();
    const { error } = await supabase.from('contacts').update({ status }).eq('id', id);
    if (error) throw error;
    revalidatePath('/admin/dashboard');
}

// Media / Image Upload
export async function uploadImage(file: { name: string; type: string; base64: string }, bucket: string = 'media') {
    const supabase = await createServerClient();

    try {
        // Ensure bucket exists (using service role permissions)
        const { data: buckets, error: listError } = await supabase.storage.listBuckets();
        if (listError) {
            console.error('Error listing buckets:', listError);
        } else if (!buckets?.find(b => b.id === bucket)) {
            const { error: createError } = await supabase.storage.createBucket(bucket, {
                public: true,
                allowedMimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/gif'],
                fileSizeLimit: 10485760 // 10MB
            });
            if (createError) console.error('Error creating bucket:', createError);
        }

        // Decode base64 to buffer
        const buffer = Buffer.from(file.base64, 'base64');
        const fileName = `${Date.now()}-${file.name.replace(/\s+/g, '-')}`;

        const { data, error } = await supabase.storage
            .from(bucket)
            .upload(fileName, buffer, {
                contentType: file.type,
                upsert: true
            });

        if (error) {
            console.error('Upload error detail:', error);
            throw new Error(`Upload failed: ${error.message}`);
        }

        const { data: { publicUrl } } = supabase.storage
            .from(bucket)
            .getPublicUrl(data.path);

        return publicUrl;
    } catch (err: any) {
        console.error('uploadImage unexpected error:', err);
        throw new Error(err.message || 'An unexpected error occurred during upload');
    }
}
