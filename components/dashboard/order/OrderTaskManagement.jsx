"use client";

import { updateOrderTasks } from "@/api/fetchOrder";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import {
  LuAward,
  LuCheck,
  LuLock,
  LuPencil,
  LuPlus,
  LuSettings2,
  LuStickyNote,
  LuTrash2,
  LuUser,
  LuUserCheck,
  LuX,
} from "react-icons/lu";
import { FaCircleCheck } from "react-icons/fa6";
import { toast } from "react-toastify";
import { useAuth } from "@/context/AuthProvider";
import OrderAssign from "./OrderAssign";
import ProjectModal from "./ProjectModal";

const parsePointsValue = (val, fallback = 5) => {
  if (val === "" || val === null || val === undefined) return fallback;
  const num = Number(val);
  return Number.isNaN(num) ? fallback : Math.max(0, num);
};

const OrderTaskManagement = ({ order }) => {
  const { currentUser } = useAuth();
  const queryClient = useQueryClient();

  const isAdmin = currentUser?.user?.role === "admin";
  const isMember = currentUser?.user?.role === "member";
  const currentUserId = currentUser?.user?._id
    ? String(currentUser.user._id)
    : "";
  const currentUserEmail = currentUser?.user?.email?.toLowerCase() || "";
  const currentUserName = (
    currentUser?.user?.name ||
    currentUser?.user?.displayName ||
    ""
  ).toLowerCase();

  const isAssignedToMe = Boolean(
    currentUser?.user &&
      ((order?.assignedTo &&
        (String(order.assignedTo) === currentUserId ||
          String(order.assignedTo).toLowerCase() === currentUserEmail ||
          String(order.assignedTo).toLowerCase() === currentUserName)) ||
        (order?.assignedMemberEmail &&
          order.assignedMemberEmail.toLowerCase() === currentUserEmail) ||
        (Array.isArray(order?.assignedMembers) &&
          order.assignedMembers.some(
            (m) =>
              (m.memberId && String(m.memberId) === currentUserId) ||
              (m.memberEmail &&
                m.memberEmail.toLowerCase() === currentUserEmail) ||
              (m.memberName &&
                m.memberName.toLowerCase() === currentUserName),
          ))),
  );

  const isCreatedByMe = Boolean(
    currentUser?.user &&
      ((order?.createdById && String(order.createdById) === currentUserId) ||
        (order?.createdBy &&
          (order.createdBy.toLowerCase() === currentUserName ||
            order.createdBy.toLowerCase() === currentUserEmail))),
  );

  const canManage = isAdmin || (isMember && isCreatedByMe && isAssignedToMe);
  const canAssign = isAdmin || (isMember && isCreatedByMe);

  // Normalize assigned members list
  const normalizedMembers =
    Array.isArray(order?.assignedMembers) && order.assignedMembers.length > 0
      ? order.assignedMembers
      : order?.assignedTo
        ? [
            {
              memberId: String(order.assignedTo),
              memberName: order.assignedMember || "Assigned Member",
              memberEmail: order.assignedMemberEmail || "",
              rateType: "percentage",
              rateValue: 0,
            },
          ]
        : [];

  // State for quick inline task adding
  const [newTaskText, setNewTaskText] = useState("");
  const [newTaskPoints, setNewTaskPoints] = useState(5);
  const [quickAddMemberId, setQuickAddMemberId] = useState(
    normalizedMembers[0]?.memberId || "",
  );

  useEffect(() => {
    if (
      normalizedMembers.length > 0 &&
      !normalizedMembers.some(
        (m) => String(m.memberId) === String(quickAddMemberId),
      )
    ) {
      setQuickAddMemberId(String(normalizedMembers[0].memberId || ""));
    }
  }, [order?._id, order?.assignedMembers?.length, order?.assignedTo]);

  // State for inline editing a specific task index
  const [editingIndex, setEditingIndex] = useState(null);
  const [editingText, setEditingText] = useState("");
  const [editingPoints, setEditingPoints] = useState(5);
  const [editingAssigneeId, setEditingAssigneeId] = useState("");

  // State for full manage modal
  const modalRef = useRef(null);
  const [modalAssignedTo, setModalAssignedTo] = useState(
    order?.assignedTo || "",
  );
  const [modalAssignedMembers, setModalAssignedMembers] = useState([]);
  const [modalRewardPoints, setModalRewardPoints] = useState(
    order?.rewardPoints ?? 5,
  );
  const [modalTasks, setModalTasks] = useState([]);

  // Mutation for updating tasks
  const { mutate: updateTasks, isPending } = useMutation({
    mutationFn: updateOrderTasks,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["order"] });
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      queryClient.invalidateQueries({ queryKey: ["projects"] });
      queryClient.invalidateQueries({ queryKey: ["leaderboard"] });
      queryClient.invalidateQueries({ queryKey: ["myPointsSummary"] });
      queryClient.invalidateQueries({ queryKey: ["dashboardStats"] });
      if (modalRef.current?.open) {
        modalRef.current.close();
      }
      setEditingIndex(null);
      setEditingText("");
      setEditingPoints(5);
      setEditingAssigneeId("");
      setNewTaskText("");
      setNewTaskPoints(5);
    },
    onError: (err) => {
      toast.error(err?.response?.data?.message || "Failed to update tasks");
    },
  });

  if (!order) return null;

  const hasAssigned =
    Boolean(order?.assignedTo) ||
    (Array.isArray(order?.assignedMembers) && order.assignedMembers.length > 0);

  // If not yet assigned, show the initial assignment component
  if (!hasAssigned) {
    if (!canAssign) {
      return (
        <div className="p-4 text-center text-sm opacity-60 bg-base-200 rounded-xl">
          This order has not been assigned to any team member yet.
        </div>
      );
    }
    return (
      <div>
        <h1 className="font-semibold text-lg flex items-center gap-2">
          <LuUserCheck className="text-primary" />{" "}
          {isMember ? "Self-Assign Order" : "Assign Order"}
        </h1>
        <OrderAssign order={order} />
      </div>
    );
  }

  const tasks = Array.isArray(order.tasks) ? order.tasks : [];
  const completedCount = tasks.filter((t) => t.isCompleted).length;
  const totalCount = tasks.length;
  const totalTaskPoints = tasks.reduce(
    (sum, t) => sum + parsePointsValue(t.points, 5),
    0,
  );
  const earnedTaskPoints = tasks.reduce(
    (sum, t) => sum + (t.isCompleted ? parsePointsValue(t.points, 5) : 0),
    0,
  );
  const progressPercent =
    totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  const isCancelled = order?.status?.toLowerCase() === "cancelled";

  // Helper: Check if a task matches a member entry
  const doesTaskMatchMember = (task, member) => {
    if (!task || !member) return false;
    const tId = task.assignedTo ? String(task.assignedTo).trim() : "";
    const tEmail = (task.assignedToEmail || "").toLowerCase().trim();
    const tName = (task.assignedToName || "").toLowerCase().trim();
    if (!tId && !tEmail && !tName) return false;

    const mId = member.memberId ? String(member.memberId).trim() : "";
    const mEmail = (member.memberEmail || "").toLowerCase().trim();
    const mName = (member.memberName || "").toLowerCase().trim();

    return Boolean(
      (tId && mId && tId === mId) ||
        (tEmail && mEmail && tEmail === mEmail) ||
        (tName && mName && tName === mName),
    );
  };

  // Helper: Check if a member entry is the current logged-in user
  const isMemberCurrentUser = (member) => {
    if (!member || !currentUser?.user) return false;
    const mId = member.memberId ? String(member.memberId).trim() : "";
    const mEmail = (member.memberEmail || "").toLowerCase().trim();
    const mName = (member.memberName || "").toLowerCase().trim();
    return Boolean(
      (mId && currentUserId && mId === currentUserId) ||
        (mEmail && currentUserEmail && mEmail === currentUserEmail) ||
        (mName && currentUserName && mName === currentUserName),
    );
  };

  // Helper: Check if a task belongs to the logged-in user (legacy unassigned tasks return true)
  const isTaskOwnedByMe = (task) => {
    if (!task) return false;
    const tId = task.assignedTo ? String(task.assignedTo).trim() : "";
    const tEmail = (task.assignedToEmail || "").toLowerCase().trim();
    const tName = (task.assignedToName || "").toLowerCase().trim();
    if (!tId && !tEmail && !tName) return true;

    return Boolean(
      (tId && currentUserId && tId === currentUserId) ||
        (tEmail && currentUserEmail && tEmail === currentUserEmail) ||
        (tName && currentUserName && tName === currentUserName),
    );
  };

  const canToggleSpecificTask = (task) =>
    isAdmin || (isMember && isAssignedToMe && isTaskOwnedByMe(task));

  const canManageSpecificTask = (task) =>
    isAdmin ||
    (isMember && isCreatedByMe && isAssignedToMe && isTaskOwnedByMe(task));

  // Build grouped task sections by assigned member
  const buildMemberTaskGroups = () => {
    const assignedIndices = new Set();
    const groups = normalizedMembers.map((member) => {
      const memberTasks = [];
      tasks.forEach((task, globalIndex) => {
        if (assignedIndices.has(globalIndex)) return;
        const matches = doesTaskMatchMember(task, member);
        const isLegacySingleMember =
          normalizedMembers.length === 1 &&
          !task.assignedTo &&
          !task.assignedToEmail &&
          !task.assignedToName;
        if (matches || isLegacySingleMember) {
          assignedIndices.add(globalIndex);
          memberTasks.push({ task, globalIndex });
        }
      });
      return {
        key: String(member.memberId || member.memberName || Math.random()),
        member,
        isCurrentUser: isMemberCurrentUser(member),
        items: memberTasks,
      };
    });

    // Any remaining unassigned/legacy tasks (on multi-member orders)
    const remainingItems = [];
    tasks.forEach((task, globalIndex) => {
      if (!assignedIndices.has(globalIndex)) {
        remainingItems.push({ task, globalIndex });
      }
    });

    if (remainingItems.length > 0) {
      groups.push({
        key: "__general__",
        member: {
          memberId: "",
          memberName: "General / Shared Tasks",
          memberEmail: "",
        },
        isGeneral: true,
        isCurrentUser: false,
        items: remainingItems,
      });
    }

    // For non-admin assigned members, show their own task group at the top
    if (!isAdmin && isAssignedToMe) {
      groups.sort((a, b) => {
        if (a.isCurrentUser && !b.isCurrentUser) return -1;
        if (!a.isCurrentUser && b.isCurrentUser) return 1;
        return 0;
      });
    }

    return groups;
  };

  const memberGroups = buildMemberTaskGroups();
  const hasMultipleMembers = normalizedMembers.length > 1;

  // Toggle single task completion (atomic per-task toggle!)
  const handleToggleTask = (task, globalIndex) => {
    if (isCancelled) {
      toast.warning("Cannot update tasks on a cancelled order");
      return;
    }
    if (!canToggleSpecificTask(task)) {
      toast.warning("You can only toggle tasks assigned to you");
      return;
    }
    updateTasks({
      orderId: order._id,
      toggleTask: {
        ...(task.id ? { taskId: task.id } : {}),
        index: globalIndex,
        isCompleted: !task.isCompleted,
      },
    });
  };

  // Start inline editing of a task
  const handleStartEdit = (globalIndex, task) => {
    if (!canManageSpecificTask(task)) return;
    setEditingIndex(globalIndex);
    setEditingText(task.task || "");
    setEditingPoints(parsePointsValue(task.points, 5));
    setEditingAssigneeId(task.assignedTo ? String(task.assignedTo) : "");
  };

  // Save inline edit
  const handleSaveInlineEdit = (globalIndex) => {
    const trimmed = editingText.trim();
    if (!trimmed) {
      toast.warning("Task description cannot be empty");
      return;
    }

    const chosenMember =
      isAdmin && editingAssigneeId
        ? normalizedMembers.find(
            (m) => String(m.memberId) === String(editingAssigneeId),
          )
        : null;

    const updatedTasks = tasks.map((t, i) => {
      if (i !== globalIndex) return t;
      return {
        ...t,
        task: trimmed,
        ...(isAdmin ? { points: parsePointsValue(editingPoints, 5) } : {}),
        ...(isAdmin && chosenMember
          ? {
              assignedTo: String(chosenMember.memberId),
              assignedToName: chosenMember.memberName || "",
              assignedToEmail: chosenMember.memberEmail || "",
            }
          : {}),
      };
    });

    updateTasks(
      {
        orderId: order._id,
        tasks: updatedTasks,
      },
      {
        onSuccess: () => {
          toast.success("Task updated");
        },
      },
    );
  };

  // Delete single task
  const handleDeleteTask = (globalIndex, task) => {
    if (!canManageSpecificTask(task)) return;
    const updatedTasks = tasks.filter((_, i) => i !== globalIndex);
    updateTasks(
      {
        orderId: order._id,
        tasks: updatedTasks,
      },
      {
        onSuccess: () => {
          toast.success("Task deleted");
        },
      },
    );
  };

  // Quick add new task assigned to a specific member
  const handleQuickAddTask = (e) => {
    if (e) e.preventDefault();
    if (!canManage) return;
    const trimmed = newTaskText.trim();
    if (!trimmed) return;

    let targetMember = null;
    if (isAdmin) {
      targetMember =
        normalizedMembers.find(
          (m) => String(m.memberId) === String(quickAddMemberId),
        ) || normalizedMembers[0];
    } else {
      targetMember =
        normalizedMembers.find((m) => isMemberCurrentUser(m)) || {
          memberId: currentUserId,
          memberName:
            currentUser?.user?.name ||
            currentUser?.user?.displayName ||
            currentUser?.user?.email ||
            "Member",
          memberEmail: currentUserEmail,
        };
    }

    const newTaskObj = {
      task: trimmed,
      points: isAdmin ? parsePointsValue(newTaskPoints, 5) : 5,
      isCompleted: false,
      assignedTo: targetMember?.memberId ? String(targetMember.memberId) : null,
      assignedToName: targetMember?.memberName || null,
      assignedToEmail: targetMember?.memberEmail || null,
    };

    const updatedTasks = [...tasks, newTaskObj];
    updateTasks(
      {
        orderId: order._id,
        tasks: updatedTasks,
      },
      {
        onSuccess: () => {
          toast.success(
            targetMember?.memberName
              ? `Task added for ${targetMember.memberName} (+${newTaskObj.points} pts)`
              : `New task added (+${newTaskObj.points} pts)`,
          );
        },
      },
    );
    setNewTaskText("");
    setNewTaskPoints(5);
  };

  // Open manage modal
  const handleOpenManageModal = () => {
    if (!canManage) return;
    setModalAssignedTo(order.assignedTo || "");
    setModalRewardPoints(totalTaskPoints || order.rewardPoints || 5);

    if (isAdmin) {
      const assignedIndices = new Set();
      const baseMembers =
        normalizedMembers.length > 0
          ? normalizedMembers
          : [{ memberId: "", rateType: "percentage", rateValue: 0 }];

      const initialMembers = baseMembers.map((m) => {
        const mTasks = [];
        tasks.forEach((t, idx) => {
          if (assignedIndices.has(idx)) return;
          const matches = doesTaskMatchMember(t, m);
          const isLegacySingle =
            baseMembers.length === 1 &&
            !t.assignedTo &&
            !t.assignedToEmail &&
            !t.assignedToName;
          if (matches || isLegacySingle) {
            assignedIndices.add(idx);
            mTasks.push({ ...t, points: parsePointsValue(t.points, 5) });
          }
        });

        return {
          ...m,
          tasks:
            mTasks.length > 0
              ? mTasks
              : [{ task: "", points: 5, isCompleted: false }],
        };
      });

      const unassignedLegacy = [];
      tasks.forEach((t, idx) => {
        if (!assignedIndices.has(idx)) {
          unassignedLegacy.push({
            ...t,
            points: parsePointsValue(t.points, 5),
          });
        }
      });

      setModalAssignedMembers(initialMembers);
      setModalTasks(unassignedLegacy);
    } else {
      // Creator member only manages their own tasks
      const myTasks = tasks.filter((t) => isTaskOwnedByMe(t));
      setModalAssignedMembers(normalizedMembers.map((m) => ({ ...m })));
      setModalTasks(
        myTasks.length > 0
          ? myTasks.map((t) => ({ ...t, points: parsePointsValue(t.points, 5) }))
          : [{ task: "", points: 5, isCompleted: false }],
      );
    }

    modalRef.current?.showModal();
  };

  // Personal task counts for logged-in non-admin member
  const myTasks =
    !isAdmin && isAssignedToMe ? tasks.filter((t) => isTaskOwnedByMe(t)) : [];
  const myCompletedCount = myTasks.filter((t) => t.isCompleted).length;

  return (
    <div>
      {/* Header & Assigned Member(s) */}
      <div className="flex items-center justify-between gap-3 pb-3 border-b border-base-200">
        <div>
          <span className="text-xs uppercase tracking-wider opacity-60 block">
            Assigned Member{normalizedMembers.length > 1 ? "s" : ""}
          </span>
          <div className="flex flex-wrap items-center gap-2 mt-1">
            {normalizedMembers.length > 0 ? (
              normalizedMembers.map((m, idx) => (
                <div
                  key={m.memberId || idx}
                  className={`badge badge-sm py-2 px-2.5 gap-1.5 font-semibold ${
                    isMemberCurrentUser(m)
                      ? "badge-primary"
                      : "badge-primary badge-soft"
                  }`}
                >
                  <span>
                    {m.memberName || "Member"}
                    {isMemberCurrentUser(m) ? " (You)" : ""}
                  </span>
                  {isAdmin && (
                    <span className="opacity-75 text-[10px]">
                      (
                      {m.rateType === "percentage"
                        ? `${m.rateValue}%`
                        : `৳${m.rateValue}`}
                      )
                    </span>
                  )}
                </div>
              ))
            ) : (
              <h2 className="font-bold text-base text-base-content">
                {order.assignedMember || "Assigned"}
              </h2>
            )}
            <span className="badge badge-success badge-sm">Active</span>
            <span
              className={`badge badge-sm font-semibold gap-1 ${
                totalCount > 0 && earnedTaskPoints === totalTaskPoints
                  ? "badge-success badge-soft"
                  : "badge-warning badge-soft"
              }`}
              title={`Earned ${earnedTaskPoints} of ${totalTaskPoints} total task points`}
            >
              <LuAward className="size-3" />{" "}
              {totalCount > 0
                ? `${earnedTaskPoints}/${totalTaskPoints} pts`
                : `+${order.rewardPoints ?? 5} pts`}
            </span>
          </div>

          {/* If member is assigned, show their personal share */}
          {!isAdmin && isAssignedToMe && (
            <div className="mt-1.5 text-xs text-success font-semibold flex items-center gap-1.5">
              <span>Your Share:</span>
              <span>
                {(() => {
                  const myMatch = normalizedMembers.find((m) =>
                    isMemberCurrentUser(m),
                  );
                  if (!myMatch) return "Assigned";
                  const price =
                    Number(order.price) || Number(order.servicePrice) || 0;
                  const amt =
                    myMatch.amount ||
                    (myMatch.rateType === "percentage"
                      ? Math.round(price * (myMatch.rateValue / 100))
                      : myMatch.rateValue) ||
                    0;
                  return `৳${amt.toLocaleString()} (${
                    myMatch.rateType === "percentage"
                      ? `${myMatch.rateValue}%`
                      : "Flat Rate"
                  })`;
                })()}
              </span>
            </div>
          )}
        </div>
        {canManage && (
          <button
            type="button"
            onClick={handleOpenManageModal}
            className="btn btn-sm btn-ghost btn-outline gap-1.5 shrink-0"
            title="Manage members and per-member tasks"
          >
            <LuSettings2 className="size-4" />
            <span className="hidden sm:inline text-xs">Manage</span>
          </button>
        )}
      </div>

      {/* Client Scope / Order Instructions Note */}
      {order?.orderNote && (
        <div className="mt-3 p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-xs">
          <div className="flex items-center gap-1.5 font-bold text-amber-600 dark:text-amber-400 mb-1">
            <LuStickyNote className="size-3.5" />
            <span>Order Instructions / Scope:</span>
          </div>
          <p className="text-base-content/90 whitespace-pre-wrap leading-relaxed">
            {order.orderNote}
          </p>
        </div>
      )}

      {/* Overall Progress Bar Section */}
      <div className="mt-4 bg-base-200/60 p-3 rounded-xl space-y-2">
        <div className="flex justify-between items-center text-xs font-semibold">
          <span className="flex items-center gap-1.5 text-base-content/80">
            <FaCircleCheck className="text-success text-sm" />
            {hasMultipleMembers ? "Overall Order Progress" : "Task Progress"}
          </span>
          <span className="badge badge-sm badge-neutral">
            {completedCount} / {totalCount} Done ({progressPercent}%)
          </span>
        </div>
        <progress
          className="progress progress-success w-full h-2 rounded-full"
          value={completedCount}
          max={Math.max(totalCount, 1)}
        ></progress>
        {!isAdmin && isAssignedToMe && hasMultipleMembers && (
          <div className="flex justify-between items-center text-[11px] pt-1 border-t border-base-300/60">
            <span className="opacity-70 font-medium">Your Personal Tasks</span>
            <span className="font-bold text-primary">
              {myCompletedCount} / {myTasks.length} Done
            </span>
          </div>
        )}
      </div>

      {/* Grouped Interactive Task Lists (Per Assigned Member) */}
      <div className="mt-4">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-xs uppercase tracking-wider font-bold opacity-70">
            Tasks ({totalCount})
          </h3>
          <span className="text-[11px] opacity-50">
            {isAdmin
              ? "Click check to toggle"
              : isAssignedToMe
                ? "Click your tasks to toggle"
                : "Read-only"}
          </span>
        </div>

        {tasks.length === 0 ? (
          <div className="p-4 text-center text-sm opacity-50 bg-base-200 rounded-lg">
            No tasks found.
          </div>
        ) : (
          <div className="space-y-3">
            {memberGroups.map((group) => {
              const groupDone = group.items.filter(
                (item) => item.task.isCompleted,
              ).length;
              const groupTotal = group.items.length;
              const groupTotalPoints = group.items.reduce(
                (sum, item) => sum + parsePointsValue(item.task.points, 5),
                0,
              );
              const groupEarnedPoints = group.items.reduce(
                (sum, item) =>
                  sum +
                  (item.task.isCompleted
                    ? parsePointsValue(item.task.points, 5)
                    : 0),
                0,
              );
              const showGroupHeader =
                hasMultipleMembers || Boolean(group.isGeneral);

              return (
                <div
                  key={group.key}
                  className={
                    showGroupHeader
                      ? `rounded-xl p-2.5 border ${
                          group.isCurrentUser
                            ? "bg-primary/5 border-primary/25"
                            : group.isGeneral
                              ? "bg-warning/5 border-warning/25"
                              : "bg-base-200/40 border-base-300/70"
                        }`
                      : ""
                  }
                >
                  {showGroupHeader && (
                    <div className="flex items-center justify-between gap-2 mb-2 pb-1.5 border-b border-base-300/60">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <LuUser
                          className={`size-3.5 shrink-0 ${
                            group.isCurrentUser
                              ? "text-primary"
                              : "opacity-60"
                          }`}
                        />
                        <span className="text-xs font-bold truncate">
                          {group.member.memberName || "Member"}
                        </span>
                        {group.isCurrentUser && (
                          <span className="badge badge-primary badge-xs font-semibold">
                            Your Tasks
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        {groupTotal > 0 && (
                          <span
                            className={`badge badge-xs font-semibold gap-0.5 ${
                              groupEarnedPoints === groupTotalPoints
                                ? "badge-success badge-soft"
                                : "badge-warning badge-soft"
                            }`}
                            title="Points earned / total for this member"
                          >
                            <LuAward className="size-2.5" />
                            {groupEarnedPoints}/{groupTotalPoints} pts
                          </span>
                        )}
                        <span
                          className={`badge badge-xs font-semibold ${
                            groupTotal > 0 && groupDone === groupTotal
                              ? "badge-success badge-soft"
                              : "badge-ghost"
                          }`}
                        >
                          {groupDone}/{groupTotal}
                        </span>
                      </div>
                    </div>
                  )}

                  {group.items.length === 0 ? (
                    <p className="text-xs opacity-50 italic py-1.5 text-center">
                      No tasks assigned to {group.member.memberName} yet.
                    </p>
                  ) : (
                    <ul className="space-y-2">
                      {group.items.map(({ task, globalIndex }) => {
                        const isItemEditing = editingIndex === globalIndex;
                        const canToggleThis = canToggleSpecificTask(task);
                        const canManageThis = canManageSpecificTask(task);

                        return (
                          <li
                            key={task.id || globalIndex}
                            className={`group flex items-center justify-between gap-2 p-2.5 rounded-lg border transition-colors ${
                              task.isCompleted
                                ? "bg-base-200/40 border-base-200"
                                : "bg-base-100 border-base-content/10 shadow-xs"
                            }`}
                          >
                            {isItemEditing && canManageThis ? (
                              // Inline Edit Form
                              <div className="flex flex-col gap-2 w-full">
                                <div className="flex items-center gap-1.5 w-full">
                                  <input
                                    type="text"
                                    value={editingText}
                                    onChange={(e) =>
                                      setEditingText(e.target.value)
                                    }
                                    onKeyDown={(e) => {
                                      if (e.key === "Enter")
                                        handleSaveInlineEdit(globalIndex);
                                      if (e.key === "Escape")
                                        setEditingIndex(null);
                                    }}
                                    autoFocus
                                    className="input input-sm input-bordered w-full"
                                  />
                                  {isAdmin && (
                                    <div
                                      className="relative w-20 shrink-0"
                                      title="Task points"
                                    >
                                      <input
                                        type="number"
                                        min={0}
                                        value={editingPoints}
                                        onChange={(e) =>
                                          setEditingPoints(e.target.value)
                                        }
                                        onKeyDown={(e) => {
                                          if (e.key === "Enter")
                                            handleSaveInlineEdit(globalIndex);
                                          if (e.key === "Escape")
                                            setEditingIndex(null);
                                        }}
                                        placeholder="5"
                                        className="input input-sm input-bordered w-full pr-7 font-semibold"
                                      />
                                      <span className="absolute right-2 top-1/2 -translate-y-1/2 text-[10px] font-bold opacity-55 pointer-events-none">
                                        pts
                                      </span>
                                    </div>
                                  )}
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleSaveInlineEdit(globalIndex)
                                    }
                                    disabled={isPending}
                                    className="btn btn-sm btn-square btn-success"
                                    title="Save task"
                                  >
                                    <LuCheck className="size-4" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setEditingIndex(null)}
                                    className="btn btn-sm btn-square btn-ghost"
                                    title="Cancel"
                                  >
                                    <LuX className="size-4" />
                                  </button>
                                </div>
                                {isAdmin && hasMultipleMembers && (
                                  <select
                                    value={editingAssigneeId}
                                    onChange={(e) =>
                                      setEditingAssigneeId(e.target.value)
                                    }
                                    className="select select-xs select-bordered w-full"
                                  >
                                    <option value="">Keep current assignee</option>
                                    {normalizedMembers.map((m, mIdx) => (
                                      <option
                                        key={m.memberId || mIdx}
                                        value={m.memberId}
                                      >
                                        Assign to: {m.memberName}
                                      </option>
                                    ))}
                                  </select>
                                )}
                              </div>
                            ) : (
                              // Regular Task Row
                              <>
                                <div
                                  onClick={() =>
                                    canToggleThis &&
                                    !isPending &&
                                    handleToggleTask(task, globalIndex)
                                  }
                                  className={`flex items-center gap-2.5 flex-1 select-none ${
                                    canToggleThis
                                      ? "cursor-pointer"
                                      : "cursor-default opacity-80"
                                  }`}
                                  title={
                                    !canToggleThis
                                      ? `Assigned to ${
                                          task.assignedToName ||
                                          group.member.memberName ||
                                          "another member"
                                        } (Read-only)`
                                      : "Click to toggle completion"
                                  }
                                >
                                  <button
                                    type="button"
                                    disabled={!canToggleThis || isPending}
                                    className="shrink-0 transition-transform active:scale-90"
                                  >
                                    <FaCircleCheck
                                      className={`size-4.5 ${
                                        task.isCompleted
                                          ? "text-success"
                                          : canToggleThis
                                            ? "text-base-content/30 hover:text-base-content/50"
                                            : "text-base-content/20 opacity-50"
                                      }`}
                                    />
                                  </button>
                                  <span
                                    className={`text-sm wrap-break-word leading-snug flex-1 ${
                                      task.isCompleted
                                        ? "line-through opacity-50"
                                        : "text-base-content"
                                    }`}
                                  >
                                    {task.task}
                                  </span>
                                  <span
                                    className={`badge badge-xs font-semibold shrink-0 gap-0.5 ${
                                      task.isCompleted
                                        ? "badge-success badge-soft"
                                        : "badge-warning badge-soft"
                                    }`}
                                    title={
                                      task.isCompleted
                                        ? `+${parsePointsValue(task.points, 5)} pts earned`
                                        : `Complete this task to earn +${parsePointsValue(task.points, 5)} pts`
                                    }
                                  >
                                    +{parsePointsValue(task.points, 5)} pts
                                  </span>
                                  {!canToggleThis && !task.isCompleted && (
                                    <LuLock
                                      className="size-3 opacity-40 shrink-0"
                                      title="Assigned to another member"
                                    />
                                  )}
                                </div>

                                {/* Action buttons */}
                                {canManageThis && (
                                  <div className="flex items-center gap-1 shrink-0 opacity-80 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                                    <button
                                      type="button"
                                      onClick={() =>
                                        handleStartEdit(globalIndex, task)
                                      }
                                      disabled={isPending}
                                      className="btn btn-ghost btn-square btn-xs hover:bg-base-300"
                                      title="Edit task"
                                    >
                                      <LuPencil className="size-3.5 text-info" />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        handleDeleteTask(globalIndex, task)
                                      }
                                      disabled={isPending}
                                      className="btn btn-ghost btn-square btn-xs hover:bg-error/20"
                                      title="Delete task"
                                    >
                                      <LuTrash2 className="size-3.5 text-error" />
                                    </button>
                                  </div>
                                )}
                              </>
                            )}
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* Quick Add Task Input (Admin or Creator Member) */}
        {canManage && (
          <form onSubmit={handleQuickAddTask} className="mt-3 space-y-2">
            {isAdmin && hasMultipleMembers && (
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-semibold opacity-65 shrink-0">
                  Add task for:
                </span>
                <select
                  value={quickAddMemberId}
                  onChange={(e) => setQuickAddMemberId(e.target.value)}
                  disabled={isPending}
                  className="select select-xs select-bordered flex-1"
                >
                  {normalizedMembers.map((m, idx) => (
                    <option key={m.memberId || idx} value={m.memberId}>
                      {m.memberName || "Member"}
                    </option>
                  ))}
                </select>
              </div>
            )}
            <div className="flex gap-2 items-center">
              <input
                type="text"
                placeholder={
                  isAdmin && hasMultipleMembers
                    ? `Add task for ${
                        normalizedMembers.find(
                          (m) => String(m.memberId) === String(quickAddMemberId),
                        )?.memberName || "member"
                      }...`
                    : "Add new task..."
                }
                value={newTaskText}
                onChange={(e) => setNewTaskText(e.target.value)}
                disabled={isPending}
                className="input input-bordered input-sm sm:input-md w-full"
              />
              {isAdmin ? (
                <div
                  className="relative w-20 sm:w-24 shrink-0"
                  title="Points for this task (default 5)"
                >
                  <input
                    type="number"
                    min={0}
                    value={newTaskPoints}
                    onChange={(e) => setNewTaskPoints(e.target.value)}
                    disabled={isPending}
                    placeholder="5"
                    className="input input-bordered input-sm sm:input-md w-full pr-7 font-semibold"
                  />
                  <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[10px] font-bold opacity-55 pointer-events-none">
                    pts
                  </span>
                </div>
              ) : (
                <span
                  className="badge badge-warning badge-soft badge-sm font-semibold shrink-0"
                  title="Default task points"
                >
                  +5 pts
                </span>
              )}
              <button
                type="submit"
                disabled={!newTaskText.trim() || isPending}
                className="btn btn-primary btn-sm sm:btn-md shrink-0"
              >
                <LuPlus />
                <span className="max-sm:hidden">Add</span>
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Manage Tasks & Member Modal */}
      {canManage && (
        <ProjectModal
          ref={modalRef}
          order={order}
          modalAssignedTo={modalAssignedTo}
          setModalAssignedTo={setModalAssignedTo}
          modalAssignedMembers={modalAssignedMembers}
          setModalAssignedMembers={setModalAssignedMembers}
          modalRewardPoints={modalRewardPoints}
          setModalRewardPoints={setModalRewardPoints}
          modalTasks={modalTasks}
          setModalTasks={setModalTasks}
          isPending={isPending}
          updateTasks={updateTasks}
        />
      )}
    </div>
  );
};

export default OrderTaskManagement;
