import api from "@/axios/axiosInstance";

const getErrorMessage = (error, fallback) =>
  error?.response?.data?.message || error?.message || fallback;

export const createCategory = async (catData) => {
  try {
    const res = await api.post("/category", catData);
    return res.data;
  } catch (error) {
    throw new Error(getErrorMessage(error, "Failed to create category"));
  }
};

export const updateCategory = async ({ id, data }) => {
  try {
    const res = await api.put(`/category/${id}`, data);
    return res.data;
  } catch (error) {
    throw new Error(getErrorMessage(error, "Failed to update category"));
  }
};

export const deleteCategory = async (id) => {
  try {
    const res = await api.delete(`/category/${id}`);
    return res.data;
  } catch (error) {
    throw new Error(getErrorMessage(error, "Failed to delete category"));
  }
};

export const fetchCategories = async () => {
  const res = await fetch(
    `${process.env.NEXT_PUBLIC_API_BASE}/category/allCategories`,
    {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    },
  );

  if (!res.ok) {
    throw new Error("Failed to get categories");
  }

  return res.json();
};

export const createSubService = async (subServiceData) => {
  const res = await fetch(`${process.env.NEXT_PUBLIC_API_BASE}/subServices`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(subServiceData),
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.message || "Failed to Create Sub Service");
  }
  return data;
};

export const fetchSubServices = async () => {
  const res = await fetch(
    `${process.env.NEXT_PUBLIC_API_BASE}/subServices/allSubServices`,
    {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    },
  );

  if (!res.ok) {
    throw new Error("Failed to Get Sub Services");
  }

  return res.json();
};
