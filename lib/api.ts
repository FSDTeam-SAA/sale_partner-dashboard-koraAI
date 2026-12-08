import api from "./axios";

export const authApi = {
  login: (data: { email: string; password: string }) => api.post("/auth/login", data),
  forgotPassword: (data: { email: string }) => api.post("/auth/forget-password", data),
  verifyResetOtp: (data: { email: string; otp: string }) => api.post("/auth/verify-reset-otp", data),
  resetPassword: (data: object) => api.post("/auth/reset-password", data),
  logout: () => api.post("/auth/logout"),
  addBusinessOwner: (data: { name: string; email: string; password: string; phoneNumber: string }) =>
    api.post("/auth/add-business-owner", data),
};

export const userApi = {
  getProfile: () => api.get("/user/profile"),
  updateProfile: (data: FormData) =>
    api.put("/user/profile", data, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
  changePassword: (data: {
    currentPassword: string;
    newPassword: string;
    confirmNewPassword: string;
  }) => api.put("/user/change-password", data),
};
export const notificationsApi = {
  getAll: (params?: object) => api.get("/notification", { params }),
  getUnreadCount: () => api.get("/notification/unread-count"),
  markRead: (id: string) => api.put(`/notification/${id}/read`),
  markAllRead: () => api.put("/notification/read-all"),
};
