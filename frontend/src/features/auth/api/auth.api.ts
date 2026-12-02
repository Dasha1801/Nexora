import { apiClient } from "@/shared/api/client";
import type { paths } from "../../../shared/api/schema";

type LoginBody = NonNullable<
  paths["/auth/login"]["post"]["requestBody"]
>["content"]["application/json"];

type RefreshBody = NonNullable<
  paths["/auth/refresh"]["post"]["requestBody"]
>["content"]["application/json"];

type LogoutBody = NonNullable<
  paths["/auth/logout"]["post"]["requestBody"]
>["content"]["application/json"];

export const login = async (data: LoginBody) => {
  const { data: response, error } = await apiClient.POST("/auth/login", {
    body: data,
  });

  if (error) throw error;
  return response;
};

export const getMe = async (accessToken: string) => {
  const { data, error } = await apiClient.GET("/auth/me", {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  if (error) throw error;
  return data;
};

export const refreshTokens = async (data: RefreshBody) => {
  const { data: response, error } = await apiClient.POST("/auth/refresh", {
    body: data,
  });

  if (error) throw error;
  return response;
};

export const logout = async (data: LogoutBody) => {
  const { error } = await apiClient.POST("/auth/logout", {
    body: data,
  });

  if (error) throw error;
};
