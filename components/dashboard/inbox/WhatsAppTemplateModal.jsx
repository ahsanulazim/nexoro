"use client";

import { useState, useMemo, forwardRef, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/axios/axiosInstance";
import { auth } from "@/firebase/firebase.config";
import { toast } from "react-toastify";
import { FaWhatsapp } from "react-icons/fa6";
import {
  LuCheck,
  LuCircleAlert,
  LuExternalLink,
  LuLayoutTemplate,
  LuRefreshCw,
  LuSearch,
  LuSend,
  LuSparkles,
  LuX,
} from "react-icons/lu";

/**
 * WhatsAppTemplateModal
 *
 * Allows agents/admins to browse approved Meta WhatsApp message templates,
 * fill in dynamic parameters ({{1}}, {{2}}), see a live WhatsApp chat preview,
 * and send template messages to customers (crucial for re-opening the 24-hr customer care window).
 */
const WhatsAppTemplateModal = forwardRef(
  ({ roomId, recipientId, customerName, onTemplateSent }, ref) => {
    const [searchTerm, setSearchTerm] = useState("");
    const [selectedCategory, setSelectedCategory] = useState("All");
    const [selectedTemplate, setSelectedTemplate] = useState(null);
    const [paramValues, setParamValues] = useState({});

    const queryClient = useQueryClient();

    // 1. Fetch available WhatsApp message templates from Meta Cloud API
    const {
      data: templatesRes,
      isLoading,
      isFetching,
      refetch,
    } = useQuery({
      queryKey: ["whatsappTemplates"],
      queryFn: async () => {
        const token = await auth.currentUser?.getIdToken();
        const res = await api.get("/whatsapp/templates", {
          headers: { Authorization: `Bearer ${token}` },
        });
        return res.data;
      },
      staleTime: 5 * 60 * 1000,
    });

    const templates = useMemo(() => {
      const list = templatesRes?.data || [];
      // Prioritize APPROVED templates
      return list.filter((t) => t.status === "APPROVED" || !t.status);
    }, [templatesRes]);

    const categories = useMemo(() => {
      const cats = new Set(templates.map((t) => t.category).filter(Boolean));
      return ["All", ...Array.from(cats)];
    }, [templates]);

    const filteredTemplates = useMemo(() => {
      return templates.filter((t) => {
        const matchCategory =
          selectedCategory === "All" ||
          t.category?.toUpperCase() === selectedCategory.toUpperCase();
        const matchSearch =
          !searchTerm ||
          t.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          t.components?.some((c) =>
            c.text?.toLowerCase().includes(searchTerm.toLowerCase()),
          );
        return matchCategory && matchSearch;
      });
    }, [templates, selectedCategory, searchTerm]);

    // Select first template by default if none selected or if selection invalid
    useEffect(() => {
      if (filteredTemplates.length > 0 && !selectedTemplate) {
        // prefer hello_world or first one
        const hw = filteredTemplates.find((t) => t.name === "hello_world");
        setSelectedTemplate(hw || filteredTemplates[0]);
      }
    }, [filteredTemplates, selectedTemplate]);

    // Extract body and header components from selected template
    const bodyComp = useMemo(() => {
      return (
        selectedTemplate?.components?.find((c) => c.type === "BODY") || null
      );
    }, [selectedTemplate]);

    const headerComp = useMemo(() => {
      return (
        selectedTemplate?.components?.find((c) => c.type === "HEADER") || null
      );
    }, [selectedTemplate]);

    const footerComp = useMemo(() => {
      return (
        selectedTemplate?.components?.find((c) => c.type === "FOOTER") || null
      );
    }, [selectedTemplate]);

    const buttonsComp = useMemo(() => {
      return (
        selectedTemplate?.components?.find((c) => c.type === "BUTTONS") || null
      );
    }, [selectedTemplate]);

    // Detect positional parameters like {{1}}, {{2}} in BODY
    const bodyParams = useMemo(() => {
      if (!bodyComp?.text) return [];
      const matches = bodyComp.text.match(/\{\{(\d+)\}\}/g) || [];
      const uniqueIndexes = Array.from(
        new Set(matches.map((m) => parseInt(m.replace(/[\{\}]/g, ""), 10))),
      ).sort((a, b) => a - b);
      return uniqueIndexes;
    }, [bodyComp]);

    // Auto-prefill first parameter with customer name if applicable
    useEffect(() => {
      if (selectedTemplate) {
        const initial = {};
        bodyParams.forEach((num) => {
          if (num === 1 && customerName && customerName !== "WhatsApp User") {
            initial[num] = customerName;
          } else {
            initial[num] = "";
          }
        });
        setParamValues(initial);
      }
    }, [selectedTemplate, bodyParams, customerName]);

    // Compute rendered preview text
    const renderedBodyText = useMemo(() => {
      if (!bodyComp?.text) return "";
      let txt = bodyComp.text;
      bodyParams.forEach((num) => {
        const val = paramValues[num]?.trim();
        const placeholder = val || `[Variable {{${num}}}]`;
        txt = txt.replaceAll(`{{${num}}}`, placeholder);
      });
      return txt;
    }, [bodyComp, bodyParams, paramValues]);

    // Mutation to send the template
    const sendMutation = useMutation({
      mutationFn: async () => {
        if (!selectedTemplate) throw new Error("Please select a template");
        const token = await auth.currentUser?.getIdToken();

        // Build Meta Cloud API components structure
        const componentsPayload = [];
        if (bodyParams.length > 0) {
          const params = bodyParams.map((num) => ({
            type: "text",
            text: paramValues[num]?.trim() || `Param ${num}`,
          }));
          componentsPayload.push({
            type: "body",
            parameters: params,
          });
        }

        const payload = {
          roomId,
          recipientId,
          templateName: selectedTemplate.name,
          languageCode: selectedTemplate.language || "en_US",
          components: componentsPayload,
          previewText: renderedBodyText,
        };

        const res = await api.post("/whatsapp/sendTemplate", payload, {
          headers: { Authorization: `Bearer ${token}` },
        });
        return res.data;
      },
      onSuccess: (data) => {
        toast.success("WhatsApp template message sent successfully!");
        if (onTemplateSent) onTemplateSent(data?.data);
        if (ref?.current) ref.current.close();
      },
      onError: (err) => {
        const errCode = err.response?.data?.error?.code;
        if (
          errCode === 131058 ||
          String(err.response?.data?.message || "").includes("131058") ||
          String(err.message || "").includes("131058")
        ) {
          toast.error(
            "Meta Policy (#131058): 'hello_world' টেমপ্লেটটি শুধুমাত্র Meta-র টেস্ট নম্বরের জন্য প্রযোজ্য। আপনার লাইভ ফোন নম্বরের জন্য Meta Business Suite-এ তৈরি করা অনুমোদিত কাস্টম টেমপ্লেট ব্যবহার করুন।",
            { autoClose: 9000 }
          );
          return;
        }
        const msg =
          err.response?.data?.message ||
          err.response?.data?.error?.message ||
          err.message ||
          "Failed to send template message";
        toast.error(`Error: ${msg}`);
      },
    });

    const handleSend = () => {
      // Check if required params are empty
      const emptyParams = bodyParams.filter((num) => !paramValues[num]?.trim());
      if (emptyParams.length > 0) {
        toast.warning(
          `Please fill in all template variables (Missing: {{${emptyParams.join(
            "}}, {{",
          )}}})`,
        );
        return;
      }
      sendMutation.mutate();
    };

    return (
      <dialog ref={ref} className="modal modal-bottom sm:modal-middle">
        <div className="modal-box max-w-4xl p-0 overflow-hidden bg-base-100 border border-base-300 shadow-2xl flex flex-col max-h-[92vh]">
          {/* Header */}
          <div className="px-5 py-4 border-b border-base-200 flex items-center justify-between bg-base-200/50">
            <div className="flex items-center gap-3">
              <div className="size-10 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-500">
                <FaWhatsapp className="size-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-bold text-base text-base-content">
                    Send WhatsApp Template
                  </h3>
                  <span className="badge badge-sm badge-success text-[10px] font-semibold gap-1 text-white">
                    <LuCheck className="size-3" /> Meta Approved
                  </span>
                </div>
                <p className="text-xs text-base-content/60">
                  Send pre-approved templates to restart the 24-hr customer care
                  window or deliver official alerts.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => ref?.current?.close()}
              className="btn btn-sm btn-circle btn-ghost btn-error"
            >
              <LuX className="size-4" />
            </button>
          </div>

          {/* Modal Body: Two Column Layout */}
          <div className="flex-1 overflow-y-auto grid grid-cols-1 md:grid-cols-12 divide-y md:divide-y-0 md:divide-x divide-base-200">
            {/* Left Column: Template List (5 Cols) */}
            <div className="md:col-span-5 p-4 flex flex-col space-y-3 bg-base-100">
              {/* Search & Refresh */}
              <div className="flex items-center gap-2">
                <div className="relative flex-1">
                  <LuSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-base-content/40 size-3.5" />
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Search templates..."
                    className="input input-sm input-bordered w-full pl-8 text-xs rounded-lg"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => refetch()}
                  disabled={isFetching}
                  className="btn btn-sm btn-square btn-ghost text-base-content/60"
                  title="Refresh templates from Meta"
                >
                  <LuRefreshCw
                    className={`size-3.5 ${isFetching ? "animate-spin" : ""}`}
                  />
                </button>
              </div>

              {/* Categories */}
              {categories.length > 1 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {categories.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setSelectedCategory(cat)}
                      className={`btn btn-xs rounded-full capitalize text-[11px] ${
                        selectedCategory === cat
                          ? "btn-neutral font-semibold"
                          : "btn-ghost text-base-content/70"
                      }`}
                    >
                      {cat.toLowerCase()}
                    </button>
                  ))}
                </div>
              )}

              {/* Template Items List */}
              <div className="flex-1 overflow-y-auto space-y-2 pr-1 min-h-[220px] max-h-[460px]">
                {isLoading ? (
                  <div className="p-8 text-center text-xs text-base-content/50 space-y-2">
                    <span className="loading loading-spinner loading-sm text-emerald-500"></span>
                    <p>Fetching templates from Meta Cloud API...</p>
                  </div>
                ) : filteredTemplates.length === 0 ? (
                  <div className="p-8 text-center text-xs text-base-content/50">
                    No approved templates found matching your filter.
                  </div>
                ) : (
                  filteredTemplates.map((t) => {
                    const isSelected = selectedTemplate?.name === t.name;
                    return (
                      <div
                        key={t.id || t.name}
                        onClick={() => setSelectedTemplate(t)}
                        className={`p-3 rounded-xl border text-left cursor-pointer transition-all ${
                          isSelected
                            ? "bg-emerald-500/10 border-emerald-500/50 shadow-sm"
                            : "bg-base-200/50 hover:bg-base-200 border-base-300"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1 mb-1">
                          <span className="font-semibold text-xs text-base-content truncate">
                            {t.name}
                          </span>
                          <span
                            className={`badge badge-xs text-[10px] ${
                              t.category === "MARKETING"
                                ? "badge-secondary badge-outline"
                                : "badge-info badge-outline"
                            }`}
                          >
                            {t.category || "UTILITY"}
                          </span>
                        </div>
                        <p className="text-[11px] text-base-content/70 line-clamp-2 leading-relaxed">
                          {t.components?.find((c) => c.type === "BODY")?.text ||
                            "Template message"}
                        </p>
                        <div className="flex items-center justify-between mt-2 text-[10px] text-base-content/50">
                          <span>Lang: {t.language}</span>
                          {isSelected && (
                            <span className="text-emerald-500 font-semibold flex items-center gap-1">
                              <LuCheck className="size-3" /> Selected
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              {/* Meta Business Manager Link */}
              <div className="pt-2 border-t border-base-200 flex items-center justify-between text-[11px] text-base-content/60">
                <span>Need a new template?</span>
                <a
                  href={`https://business.facebook.com/wa/manage/message-templates/?waba_id=${templatesRes?.wabaId || "2055925791772592"}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary hover:underline flex items-center gap-1 font-medium"
                >
                  Meta Suite <LuExternalLink className="size-3" />
                </a>
              </div>
            </div>

            {/* Right Column: Parameters & Live Preview (7 Cols) */}
            <div className="md:col-span-7 p-4 md:p-5 flex flex-col justify-between space-y-4 bg-base-200/30">
              {selectedTemplate ? (
                <>
                  <div className="space-y-4">
                    {/* Template Meta Info */}
                    <div className="flex items-center justify-between flex-wrap gap-2 pb-3 border-b border-base-200">
                      <div>
                        <span className="text-[11px] uppercase tracking-wider text-base-content/50 font-bold block">
                          Template Name
                        </span>
                        <h4 className="font-bold text-sm text-base-content flex items-center gap-2">
                          <LuLayoutTemplate className="size-4 text-emerald-500" />
                          {selectedTemplate.name}
                        </h4>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="badge badge-sm badge-neutral text-xs">
                          {selectedTemplate.language}
                        </span>
                        <span className="badge badge-sm badge-success text-white text-xs">
                          {selectedTemplate.category || "UTILITY"}
                        </span>
                      </div>
                    </div>

                    {/* Notice for hello_world test-only template */}
                    {selectedTemplate.name === "hello_world" && (
                      <div className="flex items-start gap-2.5 p-3 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-800 dark:text-amber-200 text-xs shadow-sm">
                        <LuCircleAlert className="size-4 shrink-0 text-amber-500 mt-0.5" />
                        <div className="space-y-1">
                          <strong className="block font-bold">
                            Meta Policy Warning (#131058):
                          </strong>
                          <span className="leading-relaxed block">
                            &apos;hello_world&apos; টেমপ্লেটটি শুধুমাত্র Meta-র স্যান্ডবক্স / টেস্ট নম্বরের জন্য প্রযোজ্য। আপনার লাইভ বিজনেস নম্বর (<strong>+880 1408-431173</strong>) থেকে কাস্টমারকে মেসেজ পাঠাতে Meta Business Suite থেকে তৈরি করা অনুমোদিত কাস্টম টেমপ্লেট ব্যবহার করতে হবে।
                          </span>
                        </div>
                      </div>
                    )}

                    {/* Parameters Input Section (if {{1}}, {{2}} exist) */}
                    {bodyParams.length > 0 && (
                      <div className="space-y-2.5 bg-base-100 p-3.5 rounded-xl border border-base-200 shadow-sm">
                        <label className="text-xs font-bold text-base-content flex items-center gap-1.5">
                          <LuSparkles className="size-3.5 text-amber-500" />
                          Template Variables ({bodyParams.length})
                        </label>
                        <p className="text-[11px] text-base-content/60">
                          Fill in dynamic values for placeholders in this
                          template:
                        </p>
                        <div className="space-y-2">
                          {bodyParams.map((num) => (
                            <div key={num} className="flex items-center gap-2">
                              <span className="badge badge-sm badge-neutral font-mono text-[10px] shrink-0">
                                {`{{${num}}}`}
                              </span>
                              <input
                                type="text"
                                value={paramValues[num] || ""}
                                onChange={(e) =>
                                  setParamValues((prev) => ({
                                    ...prev,
                                    [num]: e.target.value,
                                  }))
                                }
                                placeholder={
                                  num === 1
                                    ? "Customer name / greeting"
                                    : `Value for {{${num}}}`
                                }
                                className="input input-xs input-bordered w-full text-xs rounded-lg"
                              />
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* WhatsApp Live Preview Box */}
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs font-semibold text-base-content/70">
                        <span>WhatsApp Customer Live Preview</span>
                        <span className="text-[10px] text-emerald-600 dark:text-emerald-400 flex items-center gap-1 font-normal">
                          <FaWhatsapp className="size-3" /> As seen by user
                        </span>
                      </div>

                      {/* Phone screen simulation container */}
                      <div className="p-4 rounded-2xl bg-[#0b141a]/95 text-slate-100 border border-emerald-900/40 shadow-inner relative overflow-hidden">
                        {/* Background pattern tint */}
                        <div className="absolute inset-0 bg-[radial-gradient(#1f2c34_1px,transparent_1px)] bg-size-[16px_16px] opacity-30 pointer-events-none"></div>

                        {/* WhatsApp Bubble */}
                        <div className="relative max-w-[88%] bg-[#005c4b] text-[#e9edef] p-3 rounded-2xl rounded-tl-sm shadow-md space-y-2 text-xs leading-relaxed">
                          {/* Header */}
                          {headerComp && (
                            <div className="font-bold text-[13px] text-white border-b border-white/10 pb-1">
                              {headerComp.text || "Header Preview"}
                            </div>
                          )}

                          {/* Body */}
                          <div className="whitespace-pre-line text-xs font-normal">
                            {bodyComp?.text
                              ? bodyParams.length > 0
                                ? renderedBodyText
                                : bodyComp.text
                              : "No body text available"}
                          </div>

                          {/* Footer */}
                          {footerComp?.text && (
                            <div className="text-[10px] text-[#8696a0] pt-1">
                              {footerComp.text}
                            </div>
                          )}

                          {/* Buttons */}
                          {buttonsComp?.buttons?.length > 0 && (
                            <div className="pt-2 border-t border-[#004739] space-y-1.5">
                              {buttonsComp.buttons.map((btn, i) => (
                                <div
                                  key={i}
                                  className="w-full py-1 text-center font-medium text-[11px] text-[#53bdeb] hover:underline bg-[#004739]/50 rounded cursor-pointer"
                                >
                                  {btn.text}
                                </div>
                              ))}
                            </div>
                          )}

                          {/* Timestamp & double check */}
                          <div className="flex items-center justify-end gap-1 text-[9px] text-[#8696a0] pt-0.5">
                            <span>Now</span>
                            <span className="text-[#53bdeb]">✓✓</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Actions Bar */}
                  <div className="pt-3 border-t border-base-200 flex items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => ref?.current?.close()}
                      className="btn btn-sm btn-ghost btn-error text-xs"
                    >
                      Cancel
                    </button>

                    <button
                      type="button"
                      onClick={handleSend}
                      disabled={sendMutation.isPending}
                      className="btn btn-sm btn-success text-white text-xs gap-2 shadow-sm font-semibold hover:shadow-md transition-all"
                    >
                      {sendMutation.isPending ? (
                        <>
                          <span className="loading loading-spinner loading-xs"></span>
                          Sending Template...
                        </>
                      ) : (
                        <>
                          <LuSend className="size-3.5" />
                          Send Template Message
                        </>
                      )}
                    </button>
                  </div>
                </>
              ) : (
                <div className="h-full flex items-center justify-center text-xs text-base-content/40">
                  Select a template on the left to preview and customize.
                </div>
              )}
            </div>
          </div>
        </div>

        <form method="dialog" className="modal-backdrop">
          <button>close</button>
        </form>
      </dialog>
    );
  },
);

WhatsAppTemplateModal.displayName = "WhatsAppTemplateModal";

export default WhatsAppTemplateModal;
