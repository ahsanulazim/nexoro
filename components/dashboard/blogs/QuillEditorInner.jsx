"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import ReactQuill from "react-quill-new";
import "react-quill-new/dist/quill.snow.css";
import { toast } from "react-toastify";
import { uploadBlogInlineImage } from "@/api/fetchBlogs";
import {
  ALLOWED_IMAGE_TYPES,
  MAX_INLINE_IMAGE_SIZE_BYTES,
} from "./blogUtils";

const FORMATS = [
  "header",
  "bold",
  "italic",
  "underline",
  "strike",
  "list",
  "align",
  "blockquote",
  "code-block",
  "link",
  "image",
];

const QuillEditorInner = ({ value, onChange, onBlur, placeholder }) => {
  const quillRef = useRef(null);
  const [isUploadingImage, setIsUploadingImage] = useState(false);

  const handleInlineImageUpload = useCallback(() => {
    const input = document.createElement("input");
    input.setAttribute("type", "file");
    input.setAttribute("accept", ALLOWED_IMAGE_TYPES.join(","));
    input.click();

    input.onchange = async () => {
      const file = input.files?.[0];
      if (!file) return;

      if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
        toast.error("Only JPG, PNG, WEBP, AVIF, or GIF images are allowed.");
        return;
      }

      if (file.size > MAX_INLINE_IMAGE_SIZE_BYTES) {
        toast.error("Inline image must be 5MB or less.");
        return;
      }

      setIsUploadingImage(true);
      try {
        const res = await uploadBlogInlineImage(file);
        const imageUrl = res?.url || res?.rawUrl;
        if (!imageUrl) {
          throw new Error("No image URL returned from server.");
        }

        const editor = quillRef.current?.getEditor?.();
        if (editor) {
          const range = editor.getSelection(true);
          const insertIndex = range ? range.index : editor.getLength();
          editor.insertEmbed(insertIndex, "image", imageUrl, "user");
          editor.setSelection(insertIndex + 1);
        }
        toast.success("Image uploaded and inserted");
      } catch (error) {
        toast.error(error.message || "Failed to upload inline image");
      } finally {
        setIsUploadingImage(false);
      }
    };
  }, []);

  const modules = useMemo(
    () => ({
      toolbar: {
        container: [
          [{ header: [1, 2, 3, false] }],
          ["bold", "italic", "underline", "strike"],
          [{ list: "ordered" }, { list: "bullet" }],
          [{ align: [] }],
          ["blockquote", "code-block"],
          ["link", "image"],
          ["clean"],
        ],
        handlers: {
          image: handleInlineImageUpload,
        },
      },
    }),
    [handleInlineImageUpload],
  );

  return (
    <div className="relative">
      {isUploadingImage && (
        <div className="flex items-center gap-2 text-xs text-info bg-base-300 px-3 py-1.5 rounded-t-md border border-b-0 border-gray-600">
          <span className="loading loading-spinner loading-xs" />
          Uploading image to Cloudinary...
        </div>
      )}
      <ReactQuill
        ref={quillRef}
        theme="snow"
        value={value || ""}
        onChange={onChange}
        onBlur={onBlur}
        modules={modules}
        formats={FORMATS}
        placeholder={placeholder || "Write your blog content here..."}
        className={`border border-gray-600 ${
          isUploadingImage ? "rounded-b-md" : "rounded-md"
        }`}
      />
    </div>
  );
};

export default QuillEditorInner;
