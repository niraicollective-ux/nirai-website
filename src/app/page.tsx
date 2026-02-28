import Navbar from '@/components/Navbar';
import Hero from '@/components/Hero';
import WorksSection from '@/components/WorksSection';
import TestimonialsSection from '@/components/TestimonialsSection';
import ContactForm from '@/components/ContactForm';
import Footer from '@/components/Footer';
import { createServerClient } from '@/utils/supabase/server';

export const revalidate = 0;

export default async function Home() {
  const supabase = await createServerClient();

  // Fetch Hero Banner
  const { data: settings } = await supabase
    .from('settings')
    .select('value')
    .eq('key', 'hero_banner_url')
    .single();

  // Fetch initial works and testimonials
  const { data: works } = await supabase
    .from('works')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(3);

  const { data: testimonials } = await supabase
    .from('testimonials')
    .select('*')
    .order('created_at', { ascending: false });

  return (
    <main className="min-h-screen bg-soft-white selection:bg-primary-black selection:text-soft-white">
      <Navbar />
      <Hero bannerUrl={settings?.value} />
      <WorksSection works={works || []} />
      <TestimonialsSection testimonials={testimonials || []} />
      <ContactForm />
      <Footer />
    </main>
  );
}
