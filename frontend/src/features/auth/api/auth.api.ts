import { apiClient } from "@/shared/api/client";
import type { paths } from "@/shared/api/schema";

type LoginBody = NonNullable<
  paths["/auth/login"]["post"]["requestBody"]
>["content"]["application/json"];

export const login = async (data: LoginBody) => {
  const { data: response, error } = await apiClient.POST("/auth/login", {
    body: data,
  });

  if (error) throw error;
  return response;
};

export const getMe = async () => {
  const { data: response, error } = await apiClient.GET("/auth/me");

  if (error) throw error;
  return response;
};

export const logout = async () => {
  const { error } = await apiClient.POST("/auth/logout");

  if (error) throw error;
};
