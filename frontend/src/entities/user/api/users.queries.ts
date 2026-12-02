import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import {
  createUser,
  deleteUser,
  getUserById,
  getUsers,
  updateUser,
} from "./users.api";

import type { paths } from "../../../shared/api/schema";

type CreateUserBody = NonNullable<
  paths["/users"]["post"]["requestBody"]
>["content"]["application/json"];

type UpdateUserBody = NonNullable<
  paths["/users/{userId}"]["put"]["requestBody"]
>["content"]["application/json"];

export const useUsersQuery = () =>
  useQuery({
    queryKey: ["users"],
    queryFn: getUsers,
  });

export const useUserQuery = (id: string) =>
  useQuery({
    queryKey: ["users", id],
    queryFn: () => getUserById(id),
    enabled: Boolean(id),
  });

export const useCreateUserMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateUserBody) => createUser(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["users"] });
    },
  });
};

export const useUpdateUserMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ userId, data }: { userId: string; data: UpdateUserBody }) =>
      updateUser(userId, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["users"] });
      queryClient.invalidateQueries({
        queryKey: ["users", variables.userId],
      });
    },
  });
};

export const useDeleteUserMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteUser,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["users"] });
    },
  });
};
