import { QuickAccess } from '@/components/quick-access'

/** Quick access pinned to the bottom of the viewport */
export function FloatingQuickAccess() {
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-6 z-[16] flex justify-center">
      <QuickAccess />
    </div>
  )
}
