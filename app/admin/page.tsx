import type { Metadata } from 'next';
import AdminApp from '@/components/AdminApp';

export const metadata: Metadata = { title: 'Панель организатора', robots: { index: false, follow: false } };

// Страница — только оболочка. Все данные приходят из /api/admin/*, где права проверяет сервер.
export default function AdminPage() {
  return <AdminApp />;
}
