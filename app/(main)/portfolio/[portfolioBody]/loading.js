const PortfolioDetailLoading = () => {
  return (
    <main>
      {/* Banner Skeleton */}
      <div className="min-h-64 xs:min-h-72 lg:min-h-88 pt-24 pb-10 flex flex-col justify-center items-center bg-base-200 px-5 gap-3">
        <div className="skeleton h-10 w-56 sm:w-96" />
        <div className="skeleton h-4 w-48 sm:w-64" />
      </div>

      {/* Case Study Content Skeleton */}
      <div className="max-w-[1426px] mx-auto px-5 py-10 sm:py-16 space-y-8">
        <div className="skeleton h-5 w-48" />

        <div className="bg-base-300 border border-base-content/10 rounded-2xl overflow-hidden">
          <div className="skeleton aspect-video w-full rounded-none" />
          <div className="p-6 sm:p-10 lg:p-12 max-w-5xl mx-auto space-y-5">
            <div className="flex gap-3">
              <div className="skeleton h-6 w-28 rounded-full" />
              <div className="skeleton h-6 w-24 rounded-full" />
            </div>
            <div className="space-y-2.5">
              <div className="skeleton h-10 w-full" />
              <div className="skeleton h-10 w-2/3" />
            </div>
            <div className="flex gap-4">
              <div className="skeleton h-4 w-28" />
              <div className="skeleton h-4 w-32" />
            </div>
            <div className="skeleton h-24 w-full rounded-xl" />
            <div className="divider my-4" />
            <div className="space-y-3">
              <div className="skeleton h-4 w-full" />
              <div className="skeleton h-4 w-full" />
              <div className="skeleton h-4 w-5/6" />
              <div className="skeleton h-4 w-full" />
              <div className="skeleton h-4 w-3/4" />
            </div>
          </div>
        </div>
      </div>
    </main>
  );
};

export default PortfolioDetailLoading;
