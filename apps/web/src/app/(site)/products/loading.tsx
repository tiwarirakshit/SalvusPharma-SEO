export default function Loading() {
  return (
    <div className="container-x py-24" aria-busy="true" aria-label="Loading products">
      <div className="skeleton h-14 w-full rounded-[1.4rem]" />
      <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} className="card overflow-hidden"><div className="skeleton !rounded-none" style={{ aspectRatio: '16 / 10' }} /><div className="space-y-3 p-5"><div className="skeleton h-3 w-1/3" /><div className="skeleton h-6 w-2/3" /><div className="skeleton h-4 w-full" /></div></div>
        ))}
      </div>
    </div>
  );
}
