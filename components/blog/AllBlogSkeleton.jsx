const AllBlogSkeleton = () => {
  return (
    <div className="flex bg-base-200 p-5 rounded-box flex-col gap-4">
      <div className="skeleton aspect-video w-full"></div>
      <div className="skeleton h-6 w-full"></div>
      <div className="skeleton h-6 w-full max-w-44"></div>
      <div className="skeleton h-4 w-full"></div>
      <div className="skeleton h-4 w-full max-w-40"></div>

      <div className="skeleton h-10 w-full"></div>
    </div>
  );
};

export default AllBlogSkeleton;
