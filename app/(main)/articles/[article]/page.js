import TitleBanner from "@/components/ui/TitleBanner";
import { LuCalendar } from "react-icons/lu";
import parse from "html-react-parser";
import DOMPurify from "isomorphic-dompurify";
import moment from "moment";
import LatestBlogs from "@/components/blog/LatestBlogs";
import { notFound } from "next/navigation";

const ArticlePage = async ({ params }) => {
  const { article } = await params;

  const res = await fetch(
    `${process.env.NEXT_PUBLIC_API_BASE}/blogs/getBlog/${encodeURIComponent(article)}`,
    { cache: "no-store" },
  );

  if (!res.ok) {
    notFound();
  }

  const blogData = await res.json();

  if (!blogData || !blogData._id) {
    notFound();
  }

  const safeContent = DOMPurify.sanitize(
    (blogData.content || "").replace(/\u00A0/g, " "),
  );

  return (
    <main>
      <TitleBanner subtitle="Articles">{blogData.title}</TitleBanner>
      <div className="max-w-[1426px] mx-auto px-5 py-10 sm:py-20">
        <div className="grid lg:grid-cols-4 md:mb-10 gap-5 items-start">
          <div className="lg:col-span-3 bg-base-300 rounded-xl overflow-hidden">
            <div className="p-6">
              <h1 className="text-3xl font-semibold">{blogData.title}</h1>
              <p className="text-gray-500">
                By{" "}
                <span className="link link-hover link-info">
                  {blogData.author || "Nexoro Team"}
                </span>{" "}
                | Category:{" "}
                <span className="text-main">
                  {blogData.category || "Uncategorized"}
                </span>
              </p>
              <p className="flex gap-2 items-center opacity-50 text-sm">
                <LuCalendar />
                {moment(blogData.added).format("lll")}
              </p>
              <div className="divider"></div>
              <p className="p-6 bg-base-100 rounded-box mb-6">
                <span className="font-semibold">Summary:</span>{" "}
                {blogData.description}
              </p>
              <div className="blog-content">{parse(safeContent)}</div>
            </div>
          </div>
          <div className="lg:col-span-1 lg:sticky lg:top-28">
            <LatestBlogs />
          </div>
        </div>
      </div>
    </main>
  );
};

export default ArticlePage;
