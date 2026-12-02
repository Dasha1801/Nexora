import { apiClient } from "@/shared/api/client";
import type { paths } from "@/shared/api/schema";

type CreateUserBody = NonNullable<
  paths["/users"]["post"]["requestBody"]
>["content"]["application/json"];

type UpdateUserBody = NonNullable<
  paths["/users/{userId}"]["put"]["requestBody"]
>["content"]["application/json"];

export const createUser = async (data: CreateUserBody) => {
  const { data: response, error } = await apiClient.POST("/users", {
    body: data,
  });

  if (error) throw error;
  return response;
};

export const getUsers = async () => {
  const { data, error } = await apiClient.GET("/users");

  if (error) throw error;
  return data;
};

export const getUserById = async (id: string) => {
  const { data, error } = await apiClient.GET("/users/{id}", {
    params: {
      path: { id },
    },
  });

  if (error) throw error;
  return data;
};

export const updateUser = async (userId: string, data: UpdateUserBody) => {
  const { data: response, error } = await apiClient.PUT("/users/{userId}", {
    params: {
      path: { userId },
    },
    body: data,
  });

  if (error) throw error;
  return response;
};

export const deleteUser = async (userId: string) => {
  const { error } = await apiClient.DELETE("/users/{userId}", {
    params: {
      path: { userId },
    },
  });

  if (error) throw error;
};
