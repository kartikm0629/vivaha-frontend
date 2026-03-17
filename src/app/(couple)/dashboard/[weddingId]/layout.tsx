import { WeddingProvider } from '@/context/WeddingContext'
import { DashboardLayout } from '@/components/layout/dashboard-layout'
import { TenantProvider } from '@/core/tenant/TenantProvider'

interface Props {
  children: React.ReactNode
  params: Promise<{ weddingId: string }>
}

export default async function WeddingDashboardLayout({ children, params }: Props) {
  const { weddingId } = await params
  return (
    <TenantProvider weddingId={weddingId}>
      <WeddingProvider weddingId={weddingId}>
        <DashboardLayout weddingId={weddingId}>
          {children}
        </DashboardLayout>
      </WeddingProvider>
    </TenantProvider>
  )
}
