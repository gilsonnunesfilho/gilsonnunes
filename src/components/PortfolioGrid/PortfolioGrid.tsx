export function PortfolioGrid() {
  return (
    <div className="mx-auto grid max-w-screen-2xl grid-flow-dense auto-rows-[20rem] grid-cols-12 gap-4 p-5">
      <div className="col-span-6 row-span-2 rounded-lg bg-neutral-600"></div>
      <div className="col-span-3 rounded-lg bg-neutral-600"></div>
      <div className="col-span-3 row-span-3 rounded-lg bg-neutral-600"></div>
      <div className="col-span-6 rounded-lg bg-neutral-600"></div>
      <div className="col-span-3 rounded-lg bg-neutral-600"></div>
      <div className="col-span-3 rounded-lg bg-neutral-600"></div>
    </div>
  )
}
