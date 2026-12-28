import type {
  RegisterRequest,
  RegisterResponse,
  LoginRequest,
  AuthResponse,
  VerifyOtpRequest,
  PublicVerifyOtpRequest,
  RefreshRequest,
  ForgotPasswordRequest,
  ResetPasswordRequest,
  UpdateContactRequest,
  UpdatePasswordRequest,
  AuthSuccessResponse,
  MessageResponse,
  RefreshResponse,
} from "@/types";
import { apiClient } from "@/lib/axios";

export const authApi = {
  getWorkspaces: () =>
    apiClient
      .get<{
        data: { workspaces: unknown[]; activeWorkspaceId: string | null };
      }>("/auth/workspaces", {
        headers: { "Cache-Control": "no-cache" },
      })
      .then((r) => r.data.data),

  register: (data: RegisterRequest) =>
    apiClient
      .post<RegisterResponse>("/auth/register", data)
      .then((r) => r.data),

  login: (data: LoginRequest) =>
    apiClient
      .post<AuthResponse>("/auth/login", data)
      .then((r) => r.data),

  verifyOtp: (data: VerifyOtpRequest) =>
    apiClient
      .post<AuthSuccessResponse>("/auth/private-otp-verify", data)
      .then((r) => r.data),

  verifyPublicOtp: (data: PublicVerifyOtpRequest) =>
    apiClient
      .post<MessageResponse>("/auth/public-otp-verify", data)
      .then((r) => r.data),

  refresh: (data: RefreshRequest) =>
    apiClient
      .post<RefreshResponse>("/auth/refresh", data)
      .then((r) => r.data),

  forgotPassword: (data: ForgotPasswordRequest) =>
    apiClient
      .post<MessageResponse>("/auth/forgot-password", data)
      .then((r) => r.data),

  resetPassword: (data: ResetPasswordRequest) =>
    apiClient
      .post<MessageResponse>("/auth/reset-password", data)
      .then((r) => r.data),

  updateContact: (data: UpdateContactRequest) =>
    apiClient
      .patch<MessageResponse>("/auth/me/contact", data)
      .then((r) => r.data),

  updatePassword: (data: UpdatePasswordRequest) =>
    apiClient
      .patch<MessageResponse>("/auth/me/password", data)
      .then((r) => r.data),

  logout: () =>
    apiClient
      .post<MessageResponse>("/auth/logout")
      .then((r) => r.data),
};
