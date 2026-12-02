import { useMutation, useQuery } from "@tanstack/react-query";

import { getMe, login, logout, refreshTokens } from "./auth.api";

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

export const useLoginMutation = () =>
  useMutation({
    mutationFn: (data: LoginBody) => login(data),
  });

export const useMeQuery = (accessToken: string | null) =>
  useQuery({
    queryKey: ["auth", "me"],
    queryFn: () => getMe(accessToken!),
    enabled: Boolean(accessToken),
  });

export const useRefreshTokensMutation = () =>
  useMutation({
    mutationFn: (data: RefreshBody) => refreshTokens(data),
  });

export const useLogoutMutation = () =>
  useMutation({
    mutationFn: (data: LogoutBody) => logout(data),
  });
