"use client";

import dynamic from "next/dynamic";

const QuillEditorInner = dynamic(() => import("./QuillEditorInner"), {
  ssr: false,
  loading: () => (
    <div className="border border-gray-600 rounded-md p-4 space-y-3 bg-base-100/40">
      <div className="skeleton h-8 w-full" />
      <div className="skeleton h-44 w-full" />
    </div>
  ),
});

const BlogRichEditor = (props) => {
  return <QuillEditorInner {...props} />;
};

export default BlogRichEditor;
