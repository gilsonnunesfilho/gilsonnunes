import { MultiplosInvestimentos } from '@/components/Illustrations/MultiplosInvestimentos'

export default function Page() {
  return (
    <div className="fixed inset-0 grid place-content-center">
      <div className="h-screen max-h-[80dvh] w-screen max-w-[80dvw] outline">
        <MultiplosInvestimentos className="mx-auto h-full" />
      </div>
    </div>
  )
}
