import { AdminDashboard } from '@/components/admin/AdminDashboard';
import { isAdminAuthenticated } from '@/lib/auth';
import { fetchPublicSettings } from '@/lib/data';
import { isSupabaseConfigured } from '@/lib/supabase';

export const dynamic = 'force-dynamic';

export default async function AdminPage() {
  const [authenticated, publicSettings] = await Promise.all([
    isAdminAuthenticated(),
    fetchPublicSettings(),
  ]);

  return (
    <AdminDashboard
      initialAuthenticated={authenticated}
      initialBrandLogoUrl={publicSettings.brand_logo_url}
      supabaseConfigured={isSupabaseConfigured()}
    />
  );
}
