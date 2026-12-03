import api from "@/axios/axiosInstance";

export const createOrder = async (data) => {
  const res = await api.post("/orders/createOrder", data);
  return res.data;
};

export const getOrder = async ({ queryKey }) => {
  const [_key, orderId] = queryKey;

  const res = await api.get("/orders/getOrder", {
    params: {
      id: orderId,
    },
  });
  return res.data;
};

export const updateOrder = async ({ orderId, ...data }) => {
  const res = await api.put("/orders/updateOrder", data, {
    params: {
      orderId,
    },
  });
  return res.data;
};

export const assignOrder = async ({ orderId, ...data }) => {
  const { value } = data;

  const res = await api.put("/orders/assignOrderToMember", value, {
    params: {
      id: orderId,
    },
  });
  return res.data;
};

export const updateOrderTasks = async ({
  orderId,
  tasks,
  toggleTask,
  assignedTo,
  assignedMembers,
  rewardPoints,
}) => {
  const payload = {};
  if (tasks !== undefined) payload.tasks = tasks;
  if (toggleTask !== undefined) payload.toggleTask = toggleTask;
  if (assignedTo !== undefined) payload.assignedTo = assignedTo;
  if (assignedMembers !== undefined) payload.assignedMembers = assignedMembers;
  if (rewardPoints !== undefined) payload.rewardPoints = rewardPoints;

  const res = await api.put("/orders/updateTasks", payload, {
    params: {
      id: orderId,
    },
  });
  return res.data;
};

export const updateOrderCosts = async ({ orderId, costs }) => {
  const res = await api.put(
    "/orders/updateCosts",
    { costs },
    {
      params: {
        id: orderId,
      },
    },
  );
  return res.data;
};

export const addOrderNote = async ({ orderId, text }) => {
  const res = await api.post("/orders/addNote", { orderId, text });
  return res.data;
};

export const deleteOrderNote = async ({ orderId, noteId }) => {
  const res = await api.delete("/orders/deleteNote", {
    data: { orderId, noteId },
  });
  return res.data;
};
