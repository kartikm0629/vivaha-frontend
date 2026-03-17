'use client'
import { PlannerLayout } from '@/components/planner/PlannerLayout'

export default function PlannerRootLayout({ children }: { children: React.ReactNode }) {
  return (
    <PlannerLayout>{children}</PlannerLayout>
  )
}
