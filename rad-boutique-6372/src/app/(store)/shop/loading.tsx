export default function Loading() {
  return (
    <div
      className="mx-auto max-w-7xl px-4 pt-10 sm:px-6 lg:px-8"
      role="status"
      aria-busy="true"
      aria-label="در حال بارگذاری"
    >
      <div className="skeleton h-10 w-56" />
      <div className="skeleton mt-3 h-4 w-80 max-w-full" />
      <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-9 sm:gap-x-6 lg:grid-cols-4">
        {Array.from({ length: 8 }, (_, i) => (
          <div key={i}>
            <div className="skeleton aspect-[3/4] w-full" />
            <div className="skeleton mt-3.5 h-3 w-16" />
            <div className="skeleton mt-2 h-4 w-40 max-w-full" />
            <div className="skeleton mt-2 h-4 w-24" />
          </div>
        ))}
      </div>
    </div>
  );
}
