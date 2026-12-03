"use client";

import { updateOrderTasks } from "@/api/fetchOrder";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import moment from "moment";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { FaCircleCheck, FaStar } from "react-icons/fa6";
import {
  LuAward,
  LuCalendar,
  LuChevronDown,
  LuChevronUp,
  LuCircleCheck,
  LuClock,
  LuExternalLink,
  LuListTodo,
  LuLock,
  LuPartyPopper,
  LuPlus,
  LuReceipt,
  LuSparkles,
  LuTrendingUp,
  LuUser,
} from "react-icons/lu";
import { useAuth } from "@/context/AuthProvider";
import { toast } from "react-toastify";
import ProjectCostModal from "./ProjectCostModal";

const parsePointsValue = (val, fallback = 5) => {
  if (val === "" || val === null || val === undefined) return fallback;
  const num = Number(val);
  return Number.isNaN(num) ? fallback : Math.max(0, num);
};

const ProjectCard = ({
  project,
  isAssignedToMe = false,
  defaultTasksOpen = false,
}) => {
  const { currentUser } = useAuth();
  const queryClient = useQueryClient();

  const isAdmin = currentUser?.user?.role === "admin";
  const currentUserId = currentUser?.user?._id
    ? String(currentUser.user._id)
    : "";
  const currentUserEmail = (currentUser?.user?.email || "").toLowerCase();
  const currentUserName = (
    currentUser?.user?.name ||
    currentUser?.user?.displayName ||
    ""
  ).toLowerCase();

  const normalizedMembers =
    Array.isArray(project?.assignedMembers) &&
    project.assignedMembers.length > 0
      ? project.assignedMembers
      : project?.assignedToId || project?.assignedTo
        ? [
            {
              memberId: String(project.assignedToId || ""),
              memberName: project.assignedTo || "Assigned Member",
              memberEmail: project.assignedMemberEmail || "",
              rateType: "percentage",
              rateValue: 0,
            },
          ]
        : [];

  const isMemberCurrentUser = (m) => {
    if (!m || !currentUser?.user) return false;
    const mId = m.memberId ? String(m.memberId).trim() : "";
    const mEmail = (m.memberEmail || "").toLowerCase().trim();
    const mName = (m.memberName || "").toLowerCase().trim();
    return Boolean(
      (mId && currentUserId && mId === currentUserId) ||
        (mEmail && currentUserEmail && mEmail === currentUserEmail) ||
        (mName && currentUserName && mName === currentUserName),
    );
  };

  const myAssigneeInfo =
    normalizedMembers.find((m) => isMemberCurrentUser(m)) || null;
  const effectivelyAssignedToMe = isAssignedToMe || Boolean(myAssigneeInfo);

  const canViewCosts = isAdmin || effectivelyAssignedToMe;

  const costsModalRef = useRef(null);
  const [tasksOpen, setTasksOpen] = useState(
    defaultTasksOpen || effectivelyAssignedToMe,
  );
  const [newTaskText, setNewTaskText] = useState("");
  const [newTaskPoints, setNewTaskPoints] = useState(5);
  const [newTaskMemberId, setNewTaskMemberId] = useState(
    normalizedMembers[0]?.memberId || "",
  );
  const [isAddingTask, setIsAddingTask] = useState(false);
  const [activeTogglingIndex, setActiveTogglingIndex] = useState(null);

  useEffect(() => {
    if (
      normalizedMembers.length > 0 &&
      !normalizedMembers.some(
        (m) => String(m.memberId) === String(newTaskMemberId),
      )
    ) {
      setNewTaskMemberId(String(normalizedMembers[0].memberId || ""));
    }
  }, [project?._id, project?.assignedMembers?.length]);

  const costs = Array.isArray(project?.costs) ? project.costs : [];
  const totalCost = Number(
    project?.totalCost ??
      costs.reduce((acc, c) => acc + (Number(c.amount) || 0), 0),
  );
  const servicePrice = Number(project?.servicePrice || project?.price || 0);
  const netRevenue = servicePrice - totalCost;

  const tasks = Array.isArray(project?.tasks) ? project.tasks : [];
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
  const isAllCompleted = totalCount > 0 && completedCount === totalCount;
  const hasSomeCompleted = completedCount > 0;
  const isCompleted =
    project?.status?.toLowerCase() === "completed" || isAllCompleted;
  const isCancelled = project?.status?.toLowerCase() === "cancelled";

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

  // Helper: Check if a task belongs to logged-in user (legacy unassigned tasks return true)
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
    isAdmin || (effectivelyAssignedToMe && isTaskOwnedByMe(task));

  const hasMultipleMembers = normalizedMembers.length > 1;

  // Build grouped tasks per member
  const buildMemberGroups = () => {
    const assignedIndices = new Set();
    const groups = normalizedMembers.map((member) => {
      const items = [];
      tasks.forEach((task, globalIndex) => {
        if (assignedIndices.has(globalIndex)) return;
        const matches = doesTaskMatchMember(task, member);
        const isLegacySingle =
          normalizedMembers.length === 1 &&
          !task.assignedTo &&
          !task.assignedToEmail &&
          !task.assignedToName;
        if (matches || isLegacySingle) {
          assignedIndices.add(globalIndex);
          items.push({ task, globalIndex });
        }
      });
      return {
        key: String(member.memberId || member.memberName || Math.random()),
        member,
        isCurrentUser: isMemberCurrentUser(member),
        items,
      };
    });

    const remaining = [];
    tasks.forEach((task, globalIndex) => {
      if (!assignedIndices.has(globalIndex)) {
        remaining.push({ task, globalIndex });
      }
    });
    if (remaining.length > 0) {
      groups.push({
        key: "__general__",
        member: {
          memberId: "",
          memberName: "General / Shared",
          memberEmail: "",
        },
        isGeneral: true,
        isCurrentUser: false,
        items: remaining,
      });
    }

    // Put logged-in member's own tasks first
    if (!isAdmin && effectivelyAssignedToMe) {
      groups.sort((a, b) => {
        if (a.isCurrentUser && !b.isCurrentUser) return -1;
        if (!a.isCurrentUser && b.isCurrentUser) return 1;
        return 0;
      });
    }

    return groups;
  };

  const memberGroups = buildMemberGroups();
  const myTasks =
    !isAdmin && effectivelyAssignedToMe
      ? tasks.filter((t) => isTaskOwnedByMe(t))
      : [];
  const myCompletedCount = myTasks.filter((t) => t.isCompleted).length;
  const myNextTask = myTasks.find((t) => !t.isCompleted);

  const { mutate: updateTasks, isPending } = useMutation({
    mutationFn: updateOrderTasks,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["projects"] });
      queryClient.invalidateQueries({ queryKey: ["order"] });
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      queryClient.invalidateQueries({ queryKey: ["leaderboard"] });
      queryClient.invalidateQueries({ queryKey: ["myPointsSummary"] });
      setActiveTogglingIndex(null);
    },
    onError: (err) => {
      toast.error(err?.response?.data?.message || "Failed to update task");
      setActiveTogglingIndex(null);
    },
  });

  const handleToggleTask = (task, taskIndex) => {
    if (isCancelled) {
      toast.warning("Cannot update tasks on a cancelled project");
      return;
    }
    if (!canToggleSpecificTask(task)) {
      toast.warning("You can only update completion status of your own tasks");
      return;
    }
    setActiveTogglingIndex(taskIndex);
    const willBeCompleted = !task?.isCompleted;
    const taskPts = parsePointsValue(task?.points, 5);
    updateTasks(
      {
        orderId: project._id,
        toggleTask: {
          ...(task.id ? { taskId: task.id } : {}),
          index: taskIndex,
          isCompleted: willBeCompleted,
        },
      },
      {
        onSuccess: () => {
          toast.success(
            willBeCompleted
              ? !isAdmin && taskPts > 0
                ? `Task completed (+${taskPts} pts)`
                : "Task marked completed"
              : "Task marked pending",
          );
        },
      },
    );
  };

  const handleAddTask = (e) => {
    e.preventDefault();
    if (!isAdmin) {
      toast.warning("Only administrators can add tasks to projects");
      return;
    }
    const trimmed = newTaskText.trim();
    if (!trimmed) return;

    const targetMember =
      normalizedMembers.find(
        (m) => String(m.memberId) === String(newTaskMemberId),
      ) || normalizedMembers[0];

    const ptsValue = parsePointsValue(newTaskPoints, 5);

    const updatedTasks = [
      ...tasks,
      {
        task: trimmed,
        points: ptsValue,
        isCompleted: false,
        assignedTo: targetMember?.memberId
          ? String(targetMember.memberId)
          : null,
        assignedToName: targetMember?.memberName || null,
        assignedToEmail: targetMember?.memberEmail || null,
      },
    ];
    updateTasks(
      {
        orderId: project._id,
        tasks: updatedTasks,
      },
      {
        onSuccess: () => {
          setNewTaskText("");
          setNewTaskPoints(5);
          setIsAddingTask(false);
          toast.success(
            targetMember?.memberName
              ? `Task added for ${targetMember.memberName} (+${ptsValue} pts)`
              : `Task added to project (+${ptsValue} pts)`,
          );
        },
      },
    );
  };

  return (
    <div
      className={`card bg-base-100 shadow-sm border transition-all duration-200 ${
        effectivelyAssignedToMe
          ? "border-main shadow-md ring-1 ring-primary/20 bg-linear-to-b from-primary/5 via-base-100 to-base-100"
          : "border-base-content/10"
      }`}
    >
      <div className="card-body p-5">
        {/* Header: Title & Action icons */}
        <div className="flex gap-3 items-start justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-1.5 mb-1.5">
              {effectivelyAssignedToMe && (
                <span className="badge badge-primary badge-sm bg-main border-main font-semibold">
                  <LuSparkles /> Assigned to You
                </span>
              )}
              <span
                className={`badge badge-sm font-semibold gap-1 ${
                  isCompleted
                    ? "badge-success badge-soft"
                    : isCancelled
                      ? "badge-error badge-soft"
                      : "badge-warning badge-soft"
                }`}
              >
                {isCompleted ? (
                  <>
                    <LuCircleCheck className="size-3" /> Completed
                  </>
                ) : isCancelled ? (
                  "Cancelled"
                ) : (
                  <>
                    <LuClock className="size-3" /> Active
                  </>
                )}
              </span>
              {project.orderId && (
                <span className="badge badge-sm badge-ghost font-mono text-[11px] opacity-70">
                  {project.orderId}
                </span>
              )}
              <span
                className={`badge badge-sm font-semibold gap-1 ${
                  isCompleted
                    ? "badge-success badge-soft"
                    : "badge-warning badge-soft"
                }`}
                title={
                  totalCount > 0
                    ? `${earnedTaskPoints} of ${totalTaskPoints} task points earned`
                    : `+${project.rewardPoints ?? 5} Points`
                }
              >
                <LuAward className="size-3" />{" "}
                {totalCount > 0
                  ? `${earnedTaskPoints}/${totalTaskPoints} pts`
                  : `+${project.rewardPoints ?? 5} pts`}
              </span>
              {project.deadline && (
                <span
                  className={`badge badge-sm font-semibold gap-1 ${
                    moment(project.deadline).isBefore(moment(), "day") &&
                    !isCompleted
                      ? "badge-error badge-soft text-error"
                      : "badge-primary badge-soft text-primary"
                  }`}
                  title={`Deadline: ${moment(project.deadline).format("LL")}`}
                >
                  <LuClock className="size-3" />
                  <span>Due {moment(project.deadline).format("MMM DD")}</span>
                </span>
              )}
            </div>
            <h2 className="card-title text-base sm:text-lg font-bold">
              {project.serviceName}
            </h2>
            {project.client && (
              <p className="text-xs opacity-60 mt-0.5">
                Client: <span className="font-medium">{project.client}</span>
              </p>
            )}
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <Link
              href={`/dashboard/orders/${project._id}`}
              className="btn btn-square btn-soft btn-primary btn-sm"
              title="View Order Details"
            >
              <LuExternalLink className="size-3.5" />
            </Link>
            <button
              type="button"
              className="btn btn-square btn-soft btn-warning btn-sm"
              title="Favorite"
            >
              <FaStar className="size-3.5" />
            </button>
          </div>
        </div>

        {/* Plan and Price */}
        <p className="opacity-70 text-xs sm:text-sm font-medium">
          {project.planName} - ৳{project.servicePrice}
        </p>

        {/* Financial Badges & Cost Management */}
        {canViewCosts && (
          <div className="flex items-center justify-between gap-1.5 mt-2 pt-2 border-t border-base-200">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="badge badge-soft badge-error badge-xs py-2 px-2 gap-1 font-semibold text-[11px]">
                <LuReceipt className="size-3" /> Cost: ৳
                {totalCost.toLocaleString()}
              </span>
              <span
                className={`badge badge-soft badge-xs py-2 px-2 gap-1 font-semibold text-[11px] ${
                  netRevenue >= 0 ? "badge-success" : "badge-error"
                }`}
              >
                <LuTrendingUp className="size-3" /> Net: ৳
                {netRevenue.toLocaleString()}
              </span>
            </div>
            <button
              type="button"
              onClick={() => costsModalRef.current?.showModal()}
              className="btn btn-xs btn-ghost text-primary text-[11px] font-semibold px-1.5 h-6 min-h-0"
              title="Manage Project Costs"
            >
              Costs ({costs.length})
            </button>
          </div>
        )}

        {/* Task Status Overview */}
        <div className="mt-1">
          <div className="flex justify-between items-center text-xs font-semibold mb-1 gap-2">
            <span className="opacity-80 flex items-center gap-1 truncate">
              {!isAdmin && effectivelyAssignedToMe && hasMultipleMembers ? (
                myNextTask ? (
                  `Your Next: ${myNextTask.task}`
                ) : myTasks.length > 0 && !isAllCompleted ? (
                  "Your tasks done! Waiting on team..."
                ) : isAllCompleted ? (
                  <>
                    All tasks completed!{" "}
                    <LuPartyPopper className="size-4 text-primary inline-form" />
                  </>
                ) : (
                  "No tasks assigned to you yet"
                )
              ) : tasks.find((task) => !task.isCompleted)?.task ? (
                `Next: ${tasks.find((task) => !task.isCompleted)?.task}`
              ) : totalCount > 0 ? (
                <>
                  All tasks completed!{" "}
                  <LuPartyPopper className="size-4 text-primary inline-form" />
                </>
              ) : (
                "No tasks created"
              )}
            </span>
            <div className="flex items-center gap-1 shrink-0">
              {!isAdmin && effectivelyAssignedToMe && hasMultipleMembers && (
                <span
                  className="badge badge-xs badge-primary badge-soft font-semibold"
                  title="Your tasks completed / total"
                >
                  You: {myCompletedCount}/{myTasks.length}
                </span>
              )}
              <span className="badge badge-sm badge-ghost">
                {completedCount}/{totalCount}
              </span>
            </div>
          </div>

          {/* Progress Bar */}
          <progress
            className={`progress ${
              isAllCompleted
                ? "progress-success"
                : hasSomeCompleted
                  ? "progress-warning"
                  : "progress-error"
            } w-full h-1.5 rounded-full`}
            value={completedCount}
            max={Math.max(totalCount, 1)}
          ></progress>
        </div>

        {/* Task Checklist Accordion / Interactive Section */}
        <div className="mt-2 pt-2 border-t border-base-200">
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => setTasksOpen(!tasksOpen)}
              className="btn btn-xs btn-ghost gap-1.5 px-1 text-xs font-semibold opacity-80 hover:opacity-100"
            >
              <LuListTodo className="size-3.5 text-primary" />
              <span>
                {tasksOpen ? "Hide Tasks" : "View & Update Tasks"} (
                {completedCount}/{totalCount})
              </span>
              {tasksOpen ? (
                <LuChevronUp className="size-3" />
              ) : (
                <LuChevronDown className="size-3" />
              )}
            </button>

            {tasksOpen && !isAddingTask && isAdmin && (
              <button
                type="button"
                onClick={() => setIsAddingTask(true)}
                className="btn btn-xs btn-ghost text-primary gap-1"
                title="Add task"
              >
                <LuPlus className="size-3" /> Add Task
              </button>
            )}
          </div>

          {tasksOpen && (
            <div className="mt-2 space-y-2 bg-base-200/50 p-2.5 rounded-lg">
              {tasks.length === 0 ? (
                <p className="text-xs opacity-50 py-1 text-center">
                  No tasks assigned yet.
                </p>
              ) : (
                <div className="space-y-2.5 max-h-60 overflow-y-auto pr-1">
                  {memberGroups.map((group) => {
                    const groupDone = group.items.filter(
                      (i) => i.task.isCompleted,
                    ).length;
                    const groupTotal = group.items.length;
                    const groupTotalPts = group.items.reduce(
                      (sum, i) => sum + parsePointsValue(i.task.points, 5),
                      0,
                    );
                    const groupEarnedPts = group.items.reduce(
                      (sum, i) =>
                        sum +
                        (i.task.isCompleted
                          ? parsePointsValue(i.task.points, 5)
                          : 0),
                      0,
                    );
                    const showGroupHeader =
                      hasMultipleMembers || Boolean(group.isGeneral);

                    return (
                      <div key={group.key} className="space-y-1">
                        {showGroupHeader && (
                          <div className="flex items-center justify-between px-1 gap-1.5">
                            <span
                              className={`text-[11px] font-bold flex items-center gap-1 truncate ${
                                group.isCurrentUser
                                  ? "text-primary"
                                  : "opacity-70"
                              }`}
                            >
                              <LuUser className="size-3 shrink-0" />
                              <span className="truncate">
                                {group.member.memberName || "Member"}
                                {group.isCurrentUser ? " (You)" : ""}
                              </span>
                            </span>
                            <div className="flex items-center gap-1.5 shrink-0">
                              {groupTotal > 0 && (
                                <span className="text-[10px] font-semibold text-warning-content bg-warning/15 px-1.5 py-0.5 rounded">
                                  {groupEarnedPts}/{groupTotalPts} pts
                                </span>
                              )}
                              <span className="text-[10px] font-semibold opacity-60">
                                {groupDone}/{groupTotal}
                              </span>
                            </div>
                          </div>
                        )}

                        {group.items.length === 0 ? (
                          <p className="text-[11px] opacity-45 italic px-2 py-1">
                            No tasks assigned
                          </p>
                        ) : (
                          <ul className="space-y-1">
                            {group.items.map(({ task, globalIndex }) => {
                              const isTogglingThis =
                                isPending && activeTogglingIndex === globalIndex;
                              const canToggleThis = canToggleSpecificTask(task);

                              return (
                                <li
                                  key={task.id || globalIndex}
                                  onClick={() =>
                                    canToggleThis &&
                                    !isPending &&
                                    handleToggleTask(task, globalIndex)
                                  }
                                  className={`flex items-center gap-2 p-1.5 rounded-md select-none transition-colors ${
                                    canToggleThis
                                      ? "cursor-pointer hover:bg-base-200"
                                      : "cursor-default opacity-70"
                                  } ${
                                    task.isCompleted
                                      ? "bg-base-100/50 opacity-60"
                                      : group.isCurrentUser &&
                                          hasMultipleMembers
                                        ? "bg-base-100 ring-1 ring-primary/15"
                                        : "bg-base-100"
                                  }`}
                                  title={
                                    !canToggleThis
                                      ? `Assigned to ${
                                          task.assignedToName ||
                                          group.member.memberName ||
                                          "another member"
                                        }. Read-only.`
                                      : "Click to toggle"
                                  }
                                >
                                  <button
                                    type="button"
                                    disabled={!canToggleThis || isPending}
                                    className="shrink-0"
                                  >
                                    {isTogglingThis ? (
                                      <span className="loading loading-spinner loading-xs text-primary"></span>
                                    ) : (
                                      <FaCircleCheck
                                        className={`size-4 ${
                                          task.isCompleted
                                            ? "text-success"
                                            : canToggleThis
                                              ? "text-base-content/30 hover:text-base-content/50"
                                              : "text-base-content/20 opacity-40"
                                        }`}
                                      />
                                    )}
                                  </button>
                                  <span
                                    className={`text-xs wrap-break-word leading-tight flex-1 ${
                                      task.isCompleted
                                        ? "line-through"
                                        : "font-medium"
                                    }`}
                                  >
                                    {task.task}
                                  </span>
                                  <span
                                    className={`badge badge-xs font-semibold shrink-0 ${
                                      task.isCompleted
                                        ? "badge-success badge-soft"
                                        : "badge-warning badge-soft"
                                    }`}
                                    title={
                                      task.isCompleted
                                        ? `+${parsePointsValue(task.points, 5)} pts earned`
                                        : `Complete task for +${parsePointsValue(task.points, 5)} pts`
                                    }
                                  >
                                    +{parsePointsValue(task.points, 5)} pts
                                  </span>
                                  {!canToggleThis && !task.isCompleted && (
                                    <LuLock className="size-3 opacity-35 shrink-0" />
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

              {/* Inline Add Task Form (Admin Only) */}
              {isAddingTask && isAdmin && (
                <form
                  onSubmit={handleAddTask}
                  className="pt-2 space-y-1.5 border-t border-base-300"
                >
                  {hasMultipleMembers && (
                    <select
                      value={newTaskMemberId}
                      onChange={(e) => setNewTaskMemberId(e.target.value)}
                      disabled={isPending}
                      className="select select-xs select-bordered w-full bg-base-100"
                    >
                      {normalizedMembers.map((m, idx) => (
                        <option key={m.memberId || idx} value={m.memberId}>
                          Assign to: {m.memberName || "Member"}
                        </option>
                      ))}
                    </select>
                  )}
                  <div className="flex items-center gap-1.5">
                    <input
                      type="text"
                      value={newTaskText}
                      onChange={(e) => setNewTaskText(e.target.value)}
                      placeholder="New task..."
                      autoFocus
                      disabled={isPending}
                      className="input input-xs input-bordered w-full rounded bg-base-100"
                    />
                    <div
                      className="relative w-16 shrink-0"
                      title="Points for this task (default 5)"
                    >
                      <input
                        type="number"
                        min={0}
                        value={newTaskPoints}
                        onChange={(e) => setNewTaskPoints(e.target.value)}
                        disabled={isPending}
                        placeholder="5"
                        className="input input-xs input-bordered w-full pr-6 rounded bg-base-100 font-semibold"
                      />
                      <span className="absolute right-1.5 top-1/2 -translate-y-1/2 text-[9px] font-bold opacity-55 pointer-events-none">
                        pts
                      </span>
                    </div>
                    <button
                      type="submit"
                      disabled={!newTaskText.trim() || isPending}
                      className="btn btn-xs btn-primary shrink-0"
                    >
                      Add
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setIsAddingTask(false);
                        setNewTaskText("");
                        setNewTaskPoints(5);
                      }}
                      className="btn btn-xs btn-ghost shrink-0"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}
        </div>

        <hr className="border-0.5 border-dashed my-1.5 border-base-content/20" />

        {/* Card Footer: Assignee & Date */}
        <div className="card-actions justify-between items-center text-xs">
          <div>
            <h3 className="opacity-60 text-[11px]">Assigned To</h3>
            {Array.isArray(project?.assignedMembers) &&
            project.assignedMembers.length > 0 ? (
              <div className="flex flex-wrap gap-1 mt-0.5 max-w-[240px]">
                {project.assignedMembers.map((m, idx) => (
                  <span
                    key={m.memberId || idx}
                    className={`badge badge-xs font-medium ${
                      isMemberCurrentUser(m)
                        ? "badge-primary"
                        : "badge-soft badge-primary"
                    }`}
                    title={`${m.memberName || "Member"} (${
                      m.rateType === "percentage"
                        ? `${m.rateValue}%`
                        : `৳${m.rateValue}`
                    })`}
                  >
                    {m.memberName || "Member"}
                    {isAdmin &&
                      (m.rateType === "percentage"
                        ? ` (${m.rateValue}%)`
                        : ` (৳${m.rateValue})`)}
                  </span>
                ))}
              </div>
            ) : (
              <span
                className={`font-semibold ${
                  effectivelyAssignedToMe ? "text-primary" : "text-base-content"
                }`}
              >
                {project?.assignedTo || "Unassigned"}
              </span>
            )}
            {!isAdmin && myAssigneeInfo && (
              <div className="mt-1">
                <span className="badge badge-xs badge-success badge-soft font-semibold">
                  My Earning: ৳
                  {(
                    myAssigneeInfo.amount ||
                    (myAssigneeInfo.rateType === "percentage"
                      ? Math.round(
                          (Number(project.price) || 0) *
                            (myAssigneeInfo.rateValue / 100),
                        )
                      : myAssigneeInfo.rateValue) ||
                    0
                  ).toLocaleString()}
                </span>
              </div>
            )}
          </div>
          <div className="flex flex-col items-end gap-0.5">
            {project.deadline ? (
              <div
                className={`flex items-center gap-1 font-semibold ${
                  moment(project.deadline).isBefore(moment(), "day") &&
                  !isCompleted
                    ? "text-error"
                    : "text-primary"
                }`}
                title={`Deadline: ${moment(project.deadline).format("LL")}`}
              >
                <LuClock className="size-3.5" />
                <span>Due {moment(project.deadline).format("MMM DD, YYYY")}</span>
              </div>
            ) : null}
            <div className="flex items-center gap-1 opacity-50 text-[11px]">
              <LuCalendar className="size-3" />
              <span>{moment(project.createdAt).format("LL")}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Modal for Project Cost Management */}
      <ProjectCostModal project={project} ref={costsModalRef} />
    </div>
  );
};

export default ProjectCard;
