import { PlannerLayout } from '@/components/planner/PlannerLayout'
import { WeddingProvider } from '@/context/WeddingContext'
import { TenantProvider } from '@/core/tenant/TenantProvider'
import { ModalProvider } from '@/context/ModalContext'

interface Props {
  children: React.ReactNode
  params: Promise<{ weddingId: string }>
}

export default async function PlannerWeddingLayout({ children, params }: Props) {
  const { weddingId } = await params
  return (
    <TenantProvider weddingId={weddingId}>
      <WeddingProvider weddingId={weddingId}>
        <ModalProvider>
          <PlannerLayout weddingId={weddingId}>
            {children}
          </PlannerLayout>
        </ModalProvider>
      </WeddingProvider>
    </TenantProvider>
  )
}
