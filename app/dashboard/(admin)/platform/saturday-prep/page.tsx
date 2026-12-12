import { Suspense } from 'react'
import SaturdayPrepPage from '@/features/platform/weekly/screens/SaturdayPrepPage'

export default function Page() {
  return (
    <Suspense>
      <SaturdayPrepPage />
    </Suspense>
  )
}
