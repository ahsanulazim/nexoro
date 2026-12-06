const ArticleLoading = () => {
  return (
    <main>
      {/* Banner Skeleton */}
      <div className="min-h-64 xs:min-h-72 lg:min-h-88 pt-24 pb-10 flex flex-col justify-center items-center bg-base-200 px-5 gap-3">
        <div className="skeleton h-10 w-56 sm:w-80" />
        <div className="skeleton h-4 w-48 sm:w-64" />
      </div>

      {/* Main Content + Sidebar Skeleton */}
      <div className="max-w-[1426px] mx-auto px-5 py-10 sm:py-16">
        <div className="grid lg:grid-cols-4 gap-6 lg:gap-8 items-start">
          <div className="lg:col-span-3 bg-base-300 border border-base-content/10 rounded-2xl p-5 sm:p-8 lg:p-10 space-y-5">
            <div className="flex gap-3">
              <div className="skeleton h-6 w-24 rounded-full" />
              <div className="skeleton h-6 w-20" />
            </div>
            <div className="space-y-2.5">
              <div className="skeleton h-9 w-full" />
              <div className="skeleton h-9 w-3/4" />
            </div>
            <div className="flex gap-4">
              <div className="skeleton h-4 w-28" />
              <div className="skeleton h-4 w-28" />
            </div>
            <div className="divider my-4" />
            <div className="skeleton aspect-video w-full rounded-xl" />
            <div className="skeleton h-24 w-full rounded-xl" />
            <div className="space-y-3 pt-2">
              <div className="skeleton h-4 w-full" />
              <div className="skeleton h-4 w-full" />
              <div className="skeleton h-4 w-5/6" />
              <div className="skeleton h-4 w-full" />
              <div className="skeleton h-4 w-2/3" />
            </div>
          </div>

          <div className="lg:col-span-1 bg-base-300 border border-base-content/10 rounded-2xl p-5 sm:p-6 space-y-4">
            <div className="skeleton h-6 w-36" />
            <div className="divider my-2" />
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="flex gap-3 items-start">
                <div className="skeleton w-20 aspect-video rounded-lg shrink-0" />
                <div className="flex-1 space-y-2">
                  <div className="skeleton h-3.5 w-16" />
                  <div className="skeleton h-4 w-full" />
                  <div className="skeleton h-3 w-20" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </main>
  );
};

export default ArticleLoading;
