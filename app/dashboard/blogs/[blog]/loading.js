export default function Loading() {
  return (
    <main className="flex flex-col gap-4">
      <div className="space-y-2">
        <div className="skeleton h-4 w-48" />
        <div className="skeleton h-10 w-56" />
      </div>
      <div className="grid lg:grid-cols-4 gap-5 items-start">
        <div className="lg:col-span-3 bg-base-200 border border-base-300 rounded-box p-5 space-y-4">
          <div className="skeleton h-10 w-full" />
          <div className="skeleton h-10 w-full" />
          <div className="skeleton h-24 w-full" />
          <div className="skeleton h-64 w-full" />
        </div>
        <div className="space-y-4">
          <div className="skeleton h-28 w-full rounded-box" />
          <div className="skeleton h-36 w-full rounded-box" />
          <div className="skeleton h-52 w-full rounded-box" />
        </div>
      </div>
    </main>
  );
}
