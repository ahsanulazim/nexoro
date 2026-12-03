"use client";

import { assignOrder } from "@/api/fetchOrder";
import { useAuth } from "@/context/AuthProvider";
import { MyContext } from "@/context/MyProvider";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useContext, useState } from "react";
import {
  LuAward,
  LuBanknote,
  LuListTodo,
  LuPercent,
  LuPlus,
  LuTrash2,
  LuUserCheck,
  LuUsers,
} from "react-icons/lu";
import { toast } from "react-toastify";

const createEmptyTask = () => ({ task: "", points: 5, isCompleted: false });

const parsePointsValue = (val, fallback = 5) => {
  if (val === "" || val === null || val === undefined) return fallback;
  const num = Number(val);
  return Number.isNaN(num) ? fallback : Math.max(0, num);
};

const OrderAssign = ({ order }) => {
  const { currentUser } = useAuth();
  const isAdmin = currentUser?.user?.role === "admin";
  const isMember = currentUser?.user?.role === "member";
  const currentUserId = currentUser?.user?._id
    ? String(currentUser.user._id)
    : "";
  const currentUserName =
    currentUser?.user?.name ||
    currentUser?.user?.displayName ||
    currentUser?.user?.email ||
    "Member";
  const currentUserEmail = currentUser?.user?.email || "";

  const { assignableUsers, assignableUsersLoading, assignableUsersError } =
    useContext(MyContext);

  const orderPrice =
    Number(order?.price) ||
    Number(order?.servicePrice) ||
    Number(order?.amount) ||
    0;

  // State for multiple assigned members, each with their own payout rate AND dedicated tasks
  const [assignedMembers, setAssignedMembers] = useState(
    isMember
      ? [
          {
            memberId: currentUserId,
            rateType: "percentage",
            rateValue: 100,
            tasks: [createEmptyTask()],
          },
        ]
      : [
          {
            memberId: "",
            rateType: "percentage",
            rateValue: 0,
            tasks: [createEmptyTask()],
          },
        ],
  );

  const queryClient = useQueryClient();

  const { mutate, isPending } = useMutation({
    mutationFn: assignOrder,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["order"] });
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      queryClient.invalidateQueries({ queryKey: ["projects"] });
      queryClient.invalidateQueries({ queryKey: ["leaderboard"] });
      queryClient.invalidateQueries({ queryKey: ["myPointsSummary"] });
      queryClient.invalidateQueries({ queryKey: ["dashboardStats"] });
      toast.success(
        isMember
          ? "Order assigned to yourself successfully"
          : "Order assigned with individual member tasks!",
      );
    },
    onError: (err) => {
      toast.error(err?.response?.data?.message || "Failed to assign order");
    },
  });

  // Helper to resolve selected member display info
  const getMemberInfo = (memberId) => {
    if (!memberId) return null;
    if (isMember && String(memberId) === currentUserId) {
      return {
        _id: currentUserId,
        name: currentUserName,
        email: currentUserEmail,
      };
    }
    return (
      assignableUsers?.find((u) => String(u._id) === String(memberId)) || null
    );
  };

  // Member row actions
  const handleAddMemberRow = () => {
    setAssignedMembers((prev) => [
      ...prev,
      {
        memberId: "",
        rateType: "percentage",
        rateValue: 0,
        tasks: [createEmptyTask()],
      },
    ]);
  };

  const handleRemoveMemberRow = (index) => {
    if (assignedMembers.length <= 1) return;
    setAssignedMembers((prev) => prev.filter((_, i) => i !== index));
  };

  const handleMemberChange = (index, field, value) => {
    setAssignedMembers((prev) => {
      const copy = [...prev];
      copy[index] = { ...copy[index], [field]: value };
      return copy;
    });
  };

  // Per-member Task actions
  const handleAddMemberTask = (memberIndex) => {
    setAssignedMembers((prev) =>
      prev.map((m, i) =>
        i === memberIndex
          ? { ...m, tasks: [...(m.tasks || []), createEmptyTask()] }
          : m,
      ),
    );
  };

  const handleRemoveMemberTask = (memberIndex, taskIndex) => {
    setAssignedMembers((prev) =>
      prev.map((m, i) => {
        if (i !== memberIndex) return m;
        const currentTasks = m.tasks || [];
        if (currentTasks.length <= 1) return m;
        return {
          ...m,
          tasks: currentTasks.filter((_, tIdx) => tIdx !== taskIndex),
        };
      }),
    );
  };

  const handleMemberTaskChange = (memberIndex, taskIndex, field, value) => {
    setAssignedMembers((prev) =>
      prev.map((m, i) => {
        if (i !== memberIndex) return m;
        const updatedTasks = (m.tasks || []).map((t, tIdx) =>
          tIdx === taskIndex ? { ...t, [field]: value } : t,
        );
        return { ...m, tasks: updatedTasks };
      }),
    );
  };

  // Calculate total allocated payout across all assigned members
  const totalAllocatedPayout = assignedMembers.reduce((acc, m) => {
    if (!m.memberId) return acc;
    const val = Math.max(0, Number(m.rateValue) || 0);
    const amount =
      m.rateType === "percentage" ? Math.round(orderPrice * (val / 100)) : val;
    return acc + amount;
  }, 0);

  const selectedMemberIds = assignedMembers
    .map((m) => String(m.memberId || "").trim())
    .filter(Boolean);

  const totalValidTaskCount = assignedMembers.reduce((sum, m) => {
    if (!isMember && !m.memberId) return sum;
    return (
      sum + (m.tasks || []).filter((t) => t?.task && String(t.task).trim()).length
    );
  }, 0);

  const totalAllocatedPoints = assignedMembers.reduce((sum, m) => {
    if (!isMember && !m.memberId) return sum;
    return (
      sum +
      (m.tasks || [])
        .filter((t) => t?.task && String(t.task).trim())
        .reduce(
          (tSum, t) => tSum + (isAdmin ? parsePointsValue(t.points, 5) : 5),
          0,
        )
    );
  }, 0);

  const handleSubmit = (e) => {
    e.preventDefault();

    const validMembers = isMember
      ? [
          {
            memberId: currentUserId,
            rateType: "percentage",
            rateValue: 100,
            tasks: assignedMembers[0]?.tasks || [],
          },
        ]
      : assignedMembers.filter((m) => m.memberId && String(m.memberId).trim());

    if (validMembers.length === 0) {
      toast.error("Please select at least one member to assign");
      return;
    }

    // Check for duplicate member selections
    const seenIds = new Set();
    for (const m of validMembers) {
      const idStr = String(m.memberId).trim();
      if (seenIds.has(idStr)) {
        const info = getMemberInfo(idStr);
        toast.error(
          `${info?.name || info?.email || "A member"} is selected more than once. Please combine their tasks under one entry.`,
        );
        return;
      }
      seenIds.add(idStr);
    }

    // Validate that every selected member has at least one task
    const flattenedTasks = [];
    for (let idx = 0; idx < validMembers.length; idx++) {
      const m = validMembers[idx];
      const info = getMemberInfo(m.memberId);
      const memberLabel =
        info?.name || info?.email || `Member #${idx + 1}`;
      const memberTasks = (m.tasks || [])
        .filter((t) => t?.task && String(t.task).trim() !== "")
        .map((t) => ({
          task: String(t.task).trim(),
          points: isAdmin ? parsePointsValue(t.points, 5) : 5,
          isCompleted: Boolean(t.isCompleted),
          assignedTo: String(m.memberId).trim(),
          assignedToName: info?.name || info?.email || "",
          assignedToEmail: info?.email || "",
        }));

      if (memberTasks.length === 0) {
        toast.error(`Please add at least one task for ${memberLabel}`);
        return;
      }

      flattenedTasks.push(...memberTasks);
    }

    const totalTaskPoints = flattenedTasks.reduce(
      (sum, t) => sum + (Number(t.points) || 0),
      0,
    );

    const payload = {
      assignedTo: validMembers[0].memberId,
      assignedMembers: validMembers.map((m) => ({
        memberId: m.memberId,
        rateType: m.rateType || "percentage",
        rateValue: Math.max(0, Number(m.rateValue) || 0),
      })),
      rewardPoints: totalTaskPoints,
      tasks: flattenedTasks,
    };

    mutate({ orderId: order._id, value: payload });
  };

  const validMemberRows = isMember
    ? assignedMembers
    : assignedMembers.filter((m) => m.memberId && String(m.memberId).trim());

  const everyMemberHasTask =
    validMemberRows.length > 0 &&
    validMemberRows.every((m) =>
      (m.tasks || []).some((t) => t?.task && String(t.task).trim()),
    );

  return (
    <form className="fieldset mt-5 space-y-4" onSubmit={handleSubmit}>
      {/* Order Value Header */}
      <div className="p-3.5 rounded-xl bg-base-200/70 border border-base-300 flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="text-[10px] uppercase font-bold tracking-wider opacity-60 block">
            Order Value
          </span>
          <span className="text-base font-bold text-primary">
            ৳{orderPrice.toLocaleString()}
          </span>
        </div>
        {isAdmin && totalAllocatedPayout > 0 && (
          <div className="text-right">
            <span className="text-[10px] uppercase font-bold tracking-wider opacity-60 block">
              Total Assigned Payout
            </span>
            <span
              className={`text-sm font-bold ${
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

      {/* Member Assignment & Per-Member Tasks Section */}
      {isMember ? (
        <div className="space-y-3">
          <div className="p-3 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-lg bg-primary/20 text-primary">
                <LuUserCheck className="size-4" />
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold tracking-wider opacity-60 block">
                  Assignee (Self-Assign)
                </span>
                <span className="text-xs font-semibold text-base-content">
                  {currentUserName} (You)
                </span>
              </div>
            </div>
            <span className="badge badge-primary badge-sm font-semibold">
              Creator
            </span>
          </div>

          {/* Self-Assign Tasks */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <h2 className="font-bold text-xs uppercase tracking-wider opacity-70 flex items-center gap-1.5">
                <LuListTodo className="size-3.5 text-primary" /> Your Tasks
              </h2>
              <button
                type="button"
                onClick={() => handleAddMemberTask(0)}
                className="btn btn-xs btn-ghost text-primary gap-1"
              >
                <LuPlus className="size-3" /> Add Task
              </button>
            </div>

            <div className="space-y-2">
              {(assignedMembers[0]?.tasks || []).map((taskRow, tIdx) => (
                <div key={tIdx} className="flex gap-2 items-center">
                  <input
                    type="text"
                    value={taskRow.task}
                    onChange={(e) =>
                      handleMemberTaskChange(0, tIdx, "task", e.target.value)
                    }
                    placeholder="e.g. Design hero section, API integration..."
                    className="input input-bordered input-sm w-full"
                  />
                  <span
                    className="badge badge-warning badge-soft badge-sm font-semibold shrink-0 gap-0.5"
                    title="Default points per task"
                  >
                    <LuAward className="size-3" /> 5 pts
                  </span>
                  <button
                    className="btn btn-error btn-square btn-sm shrink-0"
                    type="button"
                    disabled={(assignedMembers[0]?.tasks?.length || 0) <= 1}
                    onClick={() => handleRemoveMemberTask(0, tIdx)}
                    title="Remove task"
                  >
                    <LuTrash2 className="size-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <label className="text-xs font-bold uppercase tracking-wider opacity-70 flex items-center gap-1.5">
              <LuUsers className="size-4 text-primary" /> Members, Rates &
              Individual Tasks
            </label>
            <button
              type="button"
              onClick={handleAddMemberRow}
              className="btn btn-xs btn-primary btn-soft gap-1 shrink-0"
            >
              <LuPlus className="size-3" /> Add Member
            </button>
          </div>

          <div className="space-y-3">
            {assignedMembers.map((memberRow, index) => {
              const rateVal = Math.max(0, Number(memberRow.rateValue) || 0);
              const previewEarning =
                memberRow.rateType === "percentage"
                  ? Math.round(orderPrice * (rateVal / 100))
                  : rateVal;
              const selectedInfo = getMemberInfo(memberRow.memberId);
              const memberLabel =
                selectedInfo?.name ||
                selectedInfo?.email ||
                `Member #${index + 1}`;
              const memberTasks = memberRow.tasks || [createEmptyTask()];

              return (
                <div
                  key={index}
                  className="p-3 rounded-xl bg-base-200/50 border border-base-300 space-y-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold text-primary flex items-center gap-1.5">
                      <span className="badge badge-xs badge-primary">
                        #{index + 1}
                      </span>
                      <span>{memberLabel}</span>
                    </span>
                    {assignedMembers.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleRemoveMemberRow(index)}
                        className="btn btn-xs btn-ghost text-error btn-circle"
                        title="Remove member"
                      >
                        <LuTrash2 className="size-3.5" />
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                    {/* Member Select */}
                    <div className="sm:col-span-6">
                      <select
                        className="select select-bordered select-sm w-full"
                        value={memberRow.memberId}
                        onChange={(e) =>
                          handleMemberChange(index, "memberId", e.target.value)
                        }
                      >
                        <option value="">Select Member / Admin</option>
                        {assignableUsersLoading ? (
                          <option value="" disabled>
                            Loading users...
                          </option>
                        ) : assignableUsersError || !assignableUsers?.length ? (
                          <option value="" disabled>
                            No members available
                          </option>
                        ) : (
                          assignableUsers.map((u) => {
                            const isSelectedElsewhere =
                              String(u._id) !== String(memberRow.memberId) &&
                              selectedMemberIds.includes(String(u._id));
                            return (
                              <option
                                key={u._id}
                                value={u._id}
                                disabled={isSelectedElsewhere}
                              >
                                {u.name || u.email} ({u.role})
                                {isSelectedElsewhere ? " - Already added" : ""}
                              </option>
                            );
                          })
                        )}
                      </select>
                    </div>

                    {/* Rate Type (Percentage vs Flat) */}
                    <div className="sm:col-span-3">
                      <select
                        className="select select-bordered select-sm w-full"
                        value={memberRow.rateType}
                        onChange={(e) =>
                          handleMemberChange(index, "rateType", e.target.value)
                        }
                      >
                        <option value="percentage">% Percent</option>
                        <option value="flat">৳ Flat</option>
                      </select>
                    </div>

                    {/* Rate Value Input */}
                    <div className="sm:col-span-3">
                      <div className="relative">
                        <input
                          type="number"
                          min={0}
                          placeholder={
                            memberRow.rateType === "percentage" ? "20" : "2000"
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
                          {memberRow.rateType === "percentage" ? "%" : "৳"}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Calculated Payout Preview */}
                  {memberRow.memberId && (
                    <div className="flex items-center justify-between text-[11px] pt-1 border-t border-base-300/60">
                      <span className="opacity-60 flex items-center gap-1">
                        {memberRow.rateType === "percentage" ? (
                          <LuPercent className="size-3 text-info" />
                        ) : (
                          <LuBanknote className="size-3 text-success" />
                        )}
                        Calculated Earning:
                      </span>
                      <span className="font-bold text-success">
                        ৳{previewEarning.toLocaleString()}
                        {memberRow.rateType === "percentage" && (
                          <span className="text-[10px] opacity-70 font-normal ml-1">
                            ({rateVal}% of ৳{orderPrice.toLocaleString()})
                          </span>
                        )}
                      </span>
                    </div>
                  )}

                  {/* Dedicated Tasks for THIS Member */}
                  <div className="pt-2 border-t border-base-300/70 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold opacity-75 flex items-center gap-1.5 flex-wrap">
                        <LuListTodo className="size-3.5 text-primary" />
                        <span>
                          Tasks for{" "}
                          {selectedInfo?.name || `Member #${index + 1}`}
                        </span>
                        <span className="badge badge-warning badge-soft badge-xs font-bold gap-0.5">
                          <LuAward className="size-2.5" />
                          {memberTasks
                            .filter((t) => t?.task && String(t.task).trim())
                            .reduce(
                              (acc, t) => acc + parsePointsValue(t.points, 5),
                              0,
                            )}{" "}
                          pts
                        </span>
                      </span>
                      <button
                        type="button"
                        onClick={() => handleAddMemberTask(index)}
                        className="btn btn-xs btn-ghost text-primary gap-1 h-6 min-h-0 px-1.5 shrink-0"
                      >
                        <LuPlus className="size-3" /> Add Task
                      </button>
                    </div>

                    <div className="space-y-1.5">
                      {memberTasks.map((taskRow, tIdx) => (
                        <div key={tIdx} className="flex gap-1.5 items-center">
                          <input
                            type="text"
                            value={taskRow.task}
                            onChange={(e) =>
                              handleMemberTaskChange(
                                index,
                                tIdx,
                                "task",
                                e.target.value,
                              )
                            }
                            placeholder={`Task #${tIdx + 1} for ${selectedInfo?.name || `Member #${index + 1}`}...`}
                            className="input input-bordered input-xs sm:input-sm w-full bg-base-100"
                          />
                          <div
                            className="relative w-20 sm:w-24 shrink-0"
                            title="Points for this task (default 5)"
                          >
                            <input
                              type="number"
                              min={0}
                              value={taskRow.points ?? 5}
                              onChange={(e) =>
                                handleMemberTaskChange(
                                  index,
                                  tIdx,
                                  "points",
                                  e.target.value,
                                )
                              }
                              placeholder="5"
                              className="input input-bordered input-xs sm:input-sm w-full pr-7 bg-base-100 font-semibold text-warning-content"
                            />
                            <span className="absolute right-2 top-1/2 -translate-y-1/2 text-[10px] font-bold opacity-55 pointer-events-none">
                              pts
                            </span>
                          </div>
                          <button
                            className="btn btn-ghost text-error hover:bg-error/15 btn-square btn-xs sm:btn-sm shrink-0"
                            type="button"
                            disabled={memberTasks.length <= 1}
                            onClick={() => handleRemoveMemberTask(index, tIdx)}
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
      )}

      {/* Auto-Calculated Total Task Points Summary */}
      <div className="p-3 rounded-xl bg-warning/10 border border-warning/25 space-y-1">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-bold flex items-center gap-1.5">
            <LuAward className="text-warning size-4" /> Total Task Points
          </span>
          <span className="badge badge-warning badge-sm font-bold">
            +{totalAllocatedPoints} pts
          </span>
        </div>
        <p className="text-[11px] opacity-65">
          {isAdmin
            ? "Auto-calculated from individual tasks (default 5 pts/task). Awarded to each member as soon as they complete a task."
            : "Each task awards 5 points automatically upon completion."}
        </p>
      </div>

      {/* Submit Button */}
      <button
        disabled={!everyMemberHasTask || isPending}
        type="submit"
        className="btn btn-success w-full mt-2"
      >
        {isPending ? (
          <>
            <div className="loading loading-spinner loading-sm"></div>{" "}
            Assigning...
          </>
        ) : isMember ? (
          "Assign to Myself"
        ) : (
          `Assign (${validMemberRows.length} Member${
            validMemberRows.length > 1 ? "s" : ""
          } • ${totalValidTaskCount} Task${totalValidTaskCount !== 1 ? "s" : ""})`
        )}
      </button>
    </form>
  );
};

export default OrderAssign;
