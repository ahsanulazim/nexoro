const PortfolioSkeleton = () => {
  return (
    <div className="card bg-base-300 border border-base-content/10 overflow-hidden h-full flex flex-col">
      <div className="skeleton aspect-video w-full rounded-none" />
      <div className="card-body p-5 flex flex-col justify-between gap-3 flex-1">
        <div className="space-y-2.5">
          <div className="skeleton h-5 w-4/5" />
          <div className="skeleton h-5 w-3/5" />
          <div className="flex gap-3 pt-1">
            <div className="skeleton h-3.5 w-24" />
            <div className="skeleton h-3.5 w-20" />
          </div>
          <div className="space-y-1.5 pt-1">
            <div className="skeleton h-3.5 w-full" />
            <div className="skeleton h-3.5 w-5/6" />
          </div>
        </div>
        <div className="pt-3 border-t border-base-content/10">
          <div className="skeleton h-4 w-28" />
        </div>
      </div>
    </div>
  );
};

export default PortfolioSkeleton;
