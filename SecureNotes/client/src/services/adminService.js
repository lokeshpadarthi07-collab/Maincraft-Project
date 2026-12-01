import api from "./api";

export const adminService = {
  getStats: async () => {
    const { data } = await api.get("/admin/stats");
    return data;
  },
  getAllNotes: async (params = {}) => {
    const { data } = await api.get("/admin/notes", { params });
    return data;
  },
  deleteNote: async (id) => {
    const { data } = await api.delete(`/admin/notes/${id}`);
    return data;
  },
};
