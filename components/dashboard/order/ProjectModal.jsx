"use client";

import { useAuth } from "@/context/AuthProvider";
import { MyContext } from "@/context/MyProvider";
import { useContext } from "react";
import {
  LuAward,
  LuBanknote,
  LuCheck,
  LuListTodo,
  LuPercent,
  LuPlus,
  LuSquarePen,
  LuTrash2,
  LuUserCheck,
  LuUsers,
  LuX,
} from "react-icons/lu";
import { toast } from "react-toastify";

const createEmptyTask = () => ({ task: "", points: 5, isCompleted: false });

const parsePointsValue = (val, fallback = 5) => {
  if (val === "" || val === null || val === undefined) return fallback;
  const num = Number(val);
  return Number.isNaN(num) ? fallback : Math.max(0, num);
};

const ProjectModal = ({
  ref,
  modalAssignedTo,
  setModalAssignedTo,
  modalAssignedMembers = [],
  setModalAssignedMembers,
  modalRewardPoints,
  setModalRewardPoints,
  modalTasks = [],
  setModalTasks,
  isPending,
  updateTasks,
  order,
}) => {
  const { currentUser } = useAuth();
  const isAdmin = currentUser?.user?.role === "admin";
  const currentUserId = currentUser?.user?._id
    ? String(currentUser.user._id)
    : "";
  const currentUserName =
    currentUser?.user?.name ||
    currentUser?.user?.displayName ||
    currentUser?.user?.email ||
    "Member";
  const currentUserEmail = currentUser?.user?.email || "";

  const { assignableUsers, assignableUsersLoading } = useContext(MyContext);

  const orderPrice =
    Number(order?.price) ||
    Number(order?.servicePrice) ||
    Number(order?.amount) ||
    0;

  const getMemberInfo = (memberId, fallbackObj = null) => {
    const found = assignableUsers?.find(
      (u) => String(u._id) === String(memberId),
    );
    if (found) return found;
    if (fallbackObj?.memberName || fallbackObj?.memberEmail) {
      return {
        _id: memberId,
        name: fallbackObj.memberName,
        email: fallbackObj.memberEmail,
      };
    }
    return null;
  };

  const selectedMemberIds = (modalAssignedMembers || [])
    .map((m) => String(m.memberId || "").trim())
    .filter(Boolean);

  // Member row handlers for Admin
  const handleAddMemberRow = () => {
    if (!setModalAssignedMembers) return;
    setModalAssignedMembers((prev) => [
      ...(prev || []),
      {
        memberId: "",
        rateType: "percentage",
        rateValue: 0,
        tasks: [createEmptyTask()],
      },
    ]);
  };

  const handleRemoveMemberRow = (index) => {
    if (!setModalAssignedMembers || (modalAssignedMembers?.length || 0) <= 1)
      return;
    setModalAssignedMembers((prev) => prev.filter((_, i) => i !== index));
  };

  const handleMemberChange = (index, field, value) => {
    if (!setModalAssignedMembers) return;
    setModalAssignedMembers((prev) => {
      const copy = [...(prev || [])];
      const existing = copy[index] || {};
      const next = { ...existing, [field]: value };
      if (field === "memberId") {
        const info = assignableUsers?.find(
          (u) => String(u._id) === String(value),
        );
        if (info) {
          next.memberName = info.name || info.email;
          next.memberEmail = info.email || "";
        }
      }
      copy[index] = next;
      return copy;
    });
  };

  // Per-member Task handlers for Admin
  const handleAddMemberTask = (memberIdx) => {
    if (!setModalAssignedMembers) return;
    setModalAssignedMembers((prev) =>
      (prev || []).map((m, idx) =>
        idx === memberIdx
          ? { ...m, tasks: [...(m.tasks || []), createEmptyTask()] }
          : m,
      ),
    );
  };

  const handleMemberTaskChange = (memberIdx, taskIdx, field, value) => {
    if (!setModalAssignedMembers) return;
    setModalAssignedMembers((prev) =>
      (prev || []).map((m, idx) => {
        if (idx !== memberIdx) return m;
        const updatedTasks = (m.tasks || []).map((t, ti) =>
          ti === taskIdx ? { ...t, [field]: value } : t,
        );
        return { ...m, tasks: updatedTasks };
      }),
    );
  };

  const handleRemoveMemberTask = (memberIdx, taskIdx) => {
    if (!setModalAssignedMembers) return;
    setModalAssignedMembers((prev) =>
      (prev || []).map((m, idx) => {
        if (idx !== memberIdx) return m;
        const list = m.tasks || [];
        if (list.length <= 1) return m;
        return { ...m, tasks: list.filter((_, ti) => ti !== taskIdx) };
      }),
    );
  };

  // Reassign an unassigned/legacy task into one of the member cards
  const handleMoveLegacyTaskToMember = (legacyIdx, targetMemberIdx) => {
    if (targetMemberIdx === "" || targetMemberIdx === null) return;
    const taskToMove = modalTasks[legacyIdx];
    if (!taskToMove) return;

    setModalAssignedMembers((prev) =>
      (prev || []).map((m, idx) => {
        if (idx !== Number(targetMemberIdx)) return m;
        const existingTasks = (m.tasks || []).filter(
          (t) => t?.task && String(t.task).trim() !== "",
        );
        return {
          ...m,
          tasks: [...existingTasks, { ...taskToMove }],
        };
      }),
    );
    setModalTasks((prev) => prev.filter((_, i) => i !== legacyIdx));
  };

  // Creator-member task list helpers (when !isAdmin)
  const handleModalTaskChange = (index, value) => {
    const updated = [...modalTasks];
    updated[index] = { ...updated[index], task: value };
    setModalTasks(updated);
  };

  const handleModalRemoveRow = (index) => {
    if (isAdmin) {
      setModalTasks(modalTasks.filter((_, i) => i !== index));
      return;
    }
    if (modalTasks.length <= 1) return;
    setModalTasks(modalTasks.filter((_, i) => i !== index));
  };

  const handleModalAddRow = () => {
    setModalTasks([...modalTasks, createEmptyTask()]);
  };

  // Total allocated payout across members
  const totalAllocatedPayout = (modalAssignedMembers || []).reduce((acc, m) => {
    if (!m.memberId) return acc;
    const val = Math.max(0, Number(m.rateValue) || 0);
    const amount =
      m.rateType === "percentage" ? Math.round(orderPrice * (val / 100)) : val;
    return acc + amount;
  }, 0);

  // Auto-calculated total points across all valid tasks
  const totalAllocatedPoints = isAdmin
    ? (modalAssignedMembers || []).reduce((sum, m) => {
        if (!m.memberId) return sum;
        return (
          sum +
          (m.tasks || [])
            .filter((t) => t?.task && String(t.task).trim())
            .reduce((tSum, t) => tSum + parsePointsValue(t.points, 5), 0)
        );
      }, 0) +
      (modalTasks || [])
        .filter((t) => t?.task && String(t.task).trim())
        .reduce((tSum, t) => tSum + parsePointsValue(t.points, 5), 0)
    : (modalTasks || [])
        .filter((t) => t?.task && String(t.task).trim())
        .reduce((tSum, t) => tSum + parsePointsValue(t.points, 5), 0);

  const handleSaveModal = (e) => {
    e.preventDefault();

    if (isAdmin) {
      const validMembers = (modalAssignedMembers || []).filter(
        (m) => m.memberId && String(m.memberId).trim() !== "",
      );

      if (validMembers.length === 0) {
        toast.error("Please select at least one member");
        return;
      }

      // Prevent duplicate members
      const seenIds = new Set();
      for (const m of validMembers) {
        const idStr = String(m.memberId).trim();
        if (seenIds.has(idStr)) {
          const info = getMemberInfo(idStr, m);
          toast.error(
            `${info?.name || info?.email || "A member"} is selected more than once.`,
          );
          return;
        }
        seenIds.add(idStr);
      }

      const flattenedTasks = [];
      for (let idx = 0; idx < validMembers.length; idx++) {
        const m = validMembers[idx];
        const info = getMemberInfo(m.memberId, m);
        const memberLabel = info?.name || info?.email || `Assignee #${idx + 1}`;
        const memberTasks = (m.tasks || [])
          .filter((t) => t?.task && String(t.task).trim() !== "")
          .map((t) => ({
            ...(t.id ? { id: t.id } : {}),
            task: String(t.task).trim(),
            points: parsePointsValue(t.points, 5),
            isCompleted: Boolean(t.isCompleted),
            assignedTo: String(m.memberId).trim(),
            assignedToName: info?.name || m.memberName || info?.email || "",
            assignedToEmail: info?.email || m.memberEmail || "",
          }));

        if (memberTasks.length === 0) {
          toast.error(`Please add at least one task for ${memberLabel}`);
          return;
        }
        flattenedTasks.push(...memberTasks);
      }

      // Preserve any remaining unassigned legacy tasks if admin kept them
      const remainingLegacyTasks = (modalTasks || [])
        .filter((t) => t?.task && String(t.task).trim() !== "")
        .map((t) => ({
          ...(t.id ? { id: t.id } : {}),
          task: String(t.task).trim(),
          points: parsePointsValue(t.points, 5),
          isCompleted: Boolean(t.isCompleted),
          assignedTo: null,
          assignedToName: null,
          assignedToEmail: null,
        }));

      const allTasks = [...flattenedTasks, ...remainingLegacyTasks];
      if (allTasks.length === 0) {
        toast.error("Please provide at least one valid task");
        return;
      }

      const cleanedMembers = validMembers.map((m) => ({
        memberId: String(m.memberId).trim(),
        rateType: m.rateType || "percentage",
        rateValue: Math.max(0, Number(m.rateValue) || 0),
        ...(m.assignedAt ? { assignedAt: m.assignedAt } : {}),
      }));

      const totalTaskPoints = allTasks.reduce(
        (sum, t) => sum + (Number(t.points) || 0),
        0,
      );

      updateTasks(
        {
          orderId: order._id,
          assignedTo: cleanedMembers[0].memberId,
          assignedMembers: cleanedMembers,
          rewardPoints: totalTaskPoints,
          tasks: allTasks,
        },
        {
          onSuccess: () => {
            toast.success("Members and per-member tasks updated successfully");
          },
        },
      );
      return;
    }

    // Creator-member updating their own tasks
    const cleanedOwnTasks = (modalTasks || [])
      .filter((t) => t?.task && String(t.task).trim() !== "")
      .map((t) => ({
        ...(t.id ? { id: t.id } : {}),
        task: String(t.task).trim(),
        points: parsePointsValue(t.points, 5),
        isCompleted: Boolean(t.isCompleted),
        assignedTo: currentUserId,
        assignedToName: currentUserName,
        assignedToEmail: currentUserEmail,
      }));

    if (cleanedOwnTasks.length === 0) {
      toast.error("Please provide at least one valid task");
      return;
    }

    updateTasks(
      {
        orderId: order._id,
        tasks: cleanedOwnTasks,
      },
      {
        onSuccess: () => {
          toast.success("Tasks updated successfully");
        },
      },
    );
  };

  return (
    <dialog ref={ref} className="modal modal-bottom sm:modal-middle">
      <div className="modal-box max-w-2xl max-h-[90vh] flex flex-col p-0 overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-base-200 shrink-0">
          <h3 className="font-bold text-lg flex items-center gap-2">
            <LuSquarePen className="text-primary" /> Manage Members & Tasks
          </h3>
          <button
            type="button"
            onClick={() => ref.current?.close()}
            className="btn btn-sm btn-circle btn-ghost"
          >
            <LuX />
          </button>
        </div>

        <form
          onSubmit={handleSaveModal}
          className="flex-1 overflow-y-auto p-5 space-y-4"
        >
          {/* Order Value & Payout Overview */}
          <div className="p-3 rounded-xl bg-base-200/60 border border-base-300 flex items-center justify-between text-xs">
            <div>
              <span className="opacity-60 block text-[10px] uppercase font-bold">
                Order Value
              </span>
              <span className="font-bold text-sm text-primary">
                ৳{orderPrice.toLocaleString()}
              </span>
            </div>
            {isAdmin && totalAllocatedPayout > 0 && (
              <div className="text-right">
                <span className="opacity-60 block text-[10px] uppercase font-bold">
                  Total Member Payout
                </span>
                <span
                  className={`font-bold ${
                    totalAllocatedPayout > orderPrice
                      ? "text-error"
                      : "text-success"
                  }`}
                >
                  ৳{totalAllocatedPayout.toLocaleString()} (
                  {orderPrice > 0
                    ? `${Math.round((totalAllocatedPayout / orderPrice) * 100)}%`
                    : "0%"}
                  )
                </span>
              </div>
            )}
          </div>

          {isAdmin ? (
            <>
              {/* Assigned Members + Individual Tasks Section */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <label className="label text-xs font-semibold uppercase opacity-70 p-0 flex items-center gap-1.5">
                    <LuUsers className="size-4 text-primary" /> Assigned Members
                    & Their Tasks
                  </label>
                  <button
                    type="button"
                    onClick={handleAddMemberRow}
                    className="btn btn-xs btn-primary btn-soft gap-1"
                  >
                    <LuPlus className="size-3" /> Add Member
                  </button>
                </div>

                <div className="space-y-3">
                  {(modalAssignedMembers || []).map((memberRow, index) => {
                    const rateVal = Math.max(
                      0,
                      Number(memberRow.rateValue) || 0,
                    );
                    const previewEarning =
                      memberRow.rateType === "percentage"
                        ? Math.round(orderPrice * (rateVal / 100))
                        : rateVal;
                    const memberInfo = getMemberInfo(
                      memberRow.memberId,
                      memberRow,
                    );
                    const memberLabel =
                      memberInfo?.name ||
                      memberInfo?.email ||
                      `Assignee #${index + 1}`;
                    const memberTasks =
                      Array.isArray(memberRow.tasks) &&
                      memberRow.tasks.length > 0
                        ? memberRow.tasks
                        : [createEmptyTask()];

                    return (
                      <div
                        key={index}
                        className="p-3 rounded-xl bg-base-200/50 border border-base-300 space-y-2.5"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-primary flex items-center gap-1.5">
                            <span className="badge badge-xs badge-primary">
                              #{index + 1}
                            </span>
                            <span>{memberLabel}</span>
                          </span>
                          {(modalAssignedMembers?.length || 0) > 1 && (
                            <button
                              type="button"
                              onClick={() => handleRemoveMemberRow(index)}
                              className="btn btn-xs btn-ghost text-error btn-circle"
                              title="Remove member and their tasks"
                            >
                              <LuTrash2 className="size-3.5" />
                            </button>
                          )}
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                          <div className="sm:col-span-6">
                            <select
                              className="select select-bordered select-sm w-full"
                              value={memberRow.memberId || ""}
                              onChange={(e) =>
                                handleMemberChange(
                                  index,
                                  "memberId",
                                  e.target.value,
                                )
                              }
                            >
                              <option value="">Select Member</option>
                              {assignableUsersLoading ? (
                                <option value="" disabled>
                                  Loading users...
                                </option>
                              ) : (
                                assignableUsers?.map((member) => {
                                  const isSelectedElsewhere =
                                    String(member._id) !==
                                      String(memberRow.memberId) &&
                                    selectedMemberIds.includes(
                                      String(member._id),
                                    );
                                  return (
                                    <option
                                      key={member._id}
                                      value={member._id}
                                      disabled={isSelectedElsewhere}
                                    >
                                      {member.name || member.email} (
                                      {member.role})
                                      {isSelectedElsewhere
                                        ? " - Already added"
                                        : ""}
                                    </option>
                                  );
                                })
                              )}
                            </select>
                          </div>

                          <div className="sm:col-span-3">
                            <select
                              className="select select-bordered select-sm w-full"
                              value={memberRow.rateType || "percentage"}
                              onChange={(e) =>
                                handleMemberChange(
                                  index,
                                  "rateType",
                                  e.target.value,
                                )
                              }
                            >
                              <option value="percentage">% Percent</option>
                              <option value="flat">৳ Flat</option>
                            </select>
                          </div>

                          <div className="sm:col-span-3">
                            <div className="relative">
                              <input
                                type="number"
                                min={0}
                                placeholder={
                                  memberRow.rateType === "percentage"
                                    ? "20"
                                    : "2000"
                                }
                                value={memberRow.rateValue || ""}
                                onChange={(e) =>
                                  handleMemberChange(
                                    index,
                                    "rateValue",
                                    e.target.value,
                                  )
                                }
                                className="input input-bordered input-sm w-full pr-6"
                              />
                              <span className="absolute right-2 top-1.5 text-xs opacity-50 font-bold">
                                {memberRow.rateType === "percentage"
                                  ? "%"
                                  : "৳"}
                              </span>
                            </div>
                          </div>
                        </div>

                        {memberRow.memberId && (
                          <div className="flex items-center justify-between text-[11px] pt-1 border-t border-base-300/60">
                            <span className="opacity-60 flex items-center gap-1">
                              {memberRow.rateType === "percentage" ? (
                                <LuPercent className="size-3 text-info" />
                              ) : (
                                <LuBanknote className="size-3 text-success" />
                              )}
                              Earning:
                            </span>
                            <span className="font-bold text-success">
                              ৳{previewEarning.toLocaleString()}
                            </span>
                          </div>
                        )}

                        {/* Dedicated Tasks for this Member */}
                        <div className="pt-2 border-t border-base-300/70 space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[11px] font-semibold opacity-75 flex items-center gap-1.5 flex-wrap">
                              <LuListTodo className="size-3.5 text-primary" />
                              <span>Tasks for {memberLabel}</span>
                              <span className="badge badge-warning badge-soft badge-xs font-bold gap-0.5">
                                <LuAward className="size-2.5" />
                                {memberTasks
                                  .filter((t) => t?.task && String(t.task).trim())
                                  .reduce(
                                    (acc, t) =>
                                      acc + parsePointsValue(t.points, 5),
                                    0,
                                  )}{" "}
                                pts
                              </span>
                            </span>
                            <button
                              type="button"
                              onClick={() => handleAddMemberTask(index)}
                              className="btn btn-xs btn-primary btn-soft gap-1 h-6 min-h-0 px-2 shrink-0"
                            >
                              <LuPlus className="size-3" /> Add Task
                            </button>
                          </div>

                          <div className="space-y-1.5">
                            {memberTasks.map((t, tIdx) => (
                              <div
                                key={t.id || tIdx}
                                className="flex items-center gap-1.5 sm:gap-2"
                              >
                                <input
                                  type="checkbox"
                                  checked={Boolean(t.isCompleted)}
                                  onChange={(e) =>
                                    handleMemberTaskChange(
                                      index,
                                      tIdx,
                                      "isCompleted",
                                      e.target.checked,
                                    )
                                  }
                                  className="checkbox checkbox-xs sm:checkbox-sm checkbox-success shrink-0"
                                  title="Completed?"
                                />
                                <input
                                  type="text"
                                  value={t.task || ""}
                                  onChange={(e) =>
                                    handleMemberTaskChange(
                                      index,
                                      tIdx,
                                      "task",
                                      e.target.value,
                                    )
                                  }
                                  placeholder={`Task for ${memberLabel}...`}
                                  className="input input-sm input-bordered w-full bg-base-100"
                                />
                                <div
                                  className="relative w-20 sm:w-24 shrink-0"
                                  title="Points for this task (default 5)"
                                >
                                  <input
                                    type="number"
                                    min={0}
                                    value={t.points ?? 5}
                                    onChange={(e) =>
                                      handleMemberTaskChange(
                                        index,
                                        tIdx,
                                        "points",
                                        e.target.value,
                                      )
                                    }
                                    placeholder="5"
                                    className="input input-sm input-bordered w-full pr-7 bg-base-100 font-semibold"
                                  />
                                  <span className="absolute right-2 top-1/2 -translate-y-1/2 text-[10px] font-bold opacity-55 pointer-events-none">
                                    pts
                                  </span>
                                </div>
                                <button
                                  type="button"
                                  disabled={memberTasks.length <= 1}
                                  onClick={() =>
                                    handleRemoveMemberTask(index, tIdx)
                                  }
                                  className="btn btn-sm btn-square btn-ghost text-error hover:bg-error/15 shrink-0"
                                  title="Remove task"
                                >
                                  <LuTrash2 className="size-3.5" />
                                </button>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Legacy Unassigned Tasks (only shown if any exist on older multi-member orders) */}
              {Array.isArray(modalTasks) && modalTasks.length > 0 && (
                <div className="p-3 rounded-xl bg-warning/10 border border-warning/30 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-warning-content uppercase tracking-wider">
                      Unassigned / General Tasks ({modalTasks.length})
                    </span>
                    <span className="text-[11px] opacity-70">
                      Assign each to a member
                    </span>
                  </div>
                  <div className="space-y-2">
                    {modalTasks.map((t, idx) => (
                      <div
                        key={t.id || idx}
                        className="flex flex-wrap sm:flex-nowrap items-center gap-2"
                      >
                        <input
                          type="checkbox"
                          checked={Boolean(t.isCompleted)}
                          onChange={(e) => {
                            const updated = [...modalTasks];
                            updated[idx] = {
                              ...updated[idx],
                              isCompleted: e.target.checked,
                            };
                            setModalTasks(updated);
                          }}
                          className="checkbox checkbox-xs checkbox-success"
                        />
                        <input
                          type="text"
                          value={t.task || ""}
                          onChange={(e) =>
                            handleModalTaskChange(idx, e.target.value)
                          }
                          className="input input-xs sm:input-sm input-bordered flex-1 bg-base-100"
                        />
                        <div className="relative w-20 shrink-0">
                          <input
                            type="number"
                            min={0}
                            value={t.points ?? 5}
                            onChange={(e) => {
                              const updated = [...modalTasks];
                              updated[idx] = {
                                ...updated[idx],
                                points: e.target.value,
                              };
                              setModalTasks(updated);
                            }}
                            placeholder="5"
                            className="input input-xs sm:input-sm input-bordered w-full pr-7 bg-base-100 font-semibold"
                          />
                          <span className="absolute right-2 top-1/2 -translate-y-1/2 text-[10px] font-bold opacity-55 pointer-events-none">
                            pts
                          </span>
                        </div>
                        <select
                          className="select select-xs sm:select-sm select-bordered w-36 bg-base-100"
                          defaultValue=""
                          onChange={(e) =>
                            handleMoveLegacyTaskToMember(idx, e.target.value)
                          }
                        >
                          <option value="">Move to...</option>
                          {(modalAssignedMembers || []).map((m, mIdx) => {
                            if (!m.memberId) return null;
                            const info = getMemberInfo(m.memberId, m);
                            return (
                              <option key={mIdx} value={mIdx}>
                                {info?.name ||
                                  info?.email ||
                                  `Assignee #${mIdx + 1}`}
                              </option>
                            );
                          })}
                        </select>
                        <button
                          type="button"
                          onClick={() => handleModalRemoveRow(idx)}
                          className="btn btn-xs sm:btn-sm btn-square btn-ghost text-error"
                          title="Remove task"
                        >
                          <LuTrash2 className="size-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Auto-Calculated Total Task Points Summary */}
              <div className="p-3 rounded-xl bg-warning/10 border border-warning/25 space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold uppercase opacity-80 flex items-center gap-1.5">
                    <LuAward className="text-warning size-4" /> Total Task Points
                  </span>
                  <span className="badge badge-warning badge-sm font-bold">
                    +{totalAllocatedPoints} pts
                  </span>
                </div>
                <p className="text-[11px] opacity-65">
                  Auto-calculated from all tasks (default 5 pts/task). Each task
                  awards points immediately on completion.
                </p>
              </div>
            </>
          ) : (
            <>
              {/* Creator-Member View */}
              <div className="p-3 rounded-xl bg-base-200/70 border border-base-content/10 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <LuUserCheck className="size-4 text-primary" />
                  <span className="text-sm font-semibold">
                    {currentUserName} (Your Tasks)
                  </span>
                </div>
                <span className="badge badge-primary badge-sm font-semibold">
                  Assigned
                </span>
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="label text-xs font-semibold uppercase opacity-70 p-0">
                    Your Tasks List
                  </label>
                  <button
                    type="button"
                    onClick={handleModalAddRow}
                    className="btn btn-xs btn-primary btn-soft gap-1"
                  >
                    <LuPlus className="size-3" /> Add Row
                  </button>
                </div>

                <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                  {modalTasks.map((t, idx) => (
                    <div key={t.id || idx} className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={Boolean(t.isCompleted)}
                        onChange={(e) => {
                          const updated = [...modalTasks];
                          updated[idx] = {
                            ...updated[idx],
                            isCompleted: e.target.checked,
                          };
                          setModalTasks(updated);
                        }}
                        className="checkbox checkbox-sm checkbox-success"
                        title="Completed?"
                      />
                      <input
                        type="text"
                        value={t.task}
                        onChange={(e) =>
                          handleModalTaskChange(idx, e.target.value)
                        }
                        placeholder="Task description..."
                        className="input input-sm input-bordered w-full"
                      />
                      <span
                        className="badge badge-warning badge-soft badge-sm font-semibold shrink-0 gap-0.5"
                        title="Task points (set by Admin, default 5 pts)"
                      >
                        <LuAward className="size-3" />{" "}
                        {parsePointsValue(t.points, 5)} pts
                      </span>
                      <button
                        type="button"
                        disabled={modalTasks.length <= 1}
                        onClick={() => handleModalRemoveRow(idx)}
                        className="btn btn-sm btn-square btn-error shrink-0"
                      >
                        <LuTrash2 />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}

          {/* Modal Actions */}
          <div className="modal-action pt-3 border-t border-base-200">
            <button
              type="button"
              onClick={() => ref.current?.close()}
              className="btn btn-ghost"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isPending}
              className="btn btn-success"
            >
              {isPending ? (
                <>
                  <span className="loading loading-spinner loading-xs"></span>
                  Saving...
                </>
              ) : (
                <>
                  <LuCheck /> Save Changes
                </>
              )}
            </button>
          </div>
        </form>
      </div>
      <form method="dialog" className="modal-backdrop">
        <button>close</button>
      </form>
    </dialog>
  );
};

export default ProjectModal;
