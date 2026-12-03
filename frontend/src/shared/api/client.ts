import createClient, { type Middleware } from "openapi-fetch";
import type { paths } from "./schema";

// import.meta.env is a Vite-only global. In the Jest/Node ESM runtime it is
// undefined, so guard against that and fall back to a sane relative default.
const API_BASE_URL = import.meta.env?.VITE_API_BASE_URL ?? "/api";

let refreshPromise: Promise<boolean> | null = null;

async function refreshSession(): Promise<boolean> {
  if (!refreshPromise) {
    refreshPromise = fetch(`${API_BASE_URL}/auth/refresh`, {
      method: "POST",
      credentials: "include",
    })
      .then((response) => response.ok)
      .catch(() => false)
      .finally(() => {
        refreshPromise = null;
      });
  }

  return refreshPromise;
}

const requestCopies = new WeakMap<Request, Request>();

const authMiddleware: Middleware = {
  onRequest({ request }) {
    requestCopies.set(request, request.clone());
  },

  async onResponse({ request, response }) {
    if (response.status !== 401) {
      return;
    }

    const pathname = new URL(request.url).pathname;

    const excludedPaths = ["/auth/login", "/auth/refresh", "/auth/logout"];

    if (excludedPaths.some((path) => pathname.endsWith(path))) {
      return;
    }

    const retryRequest = requestCopies.get(request);

    if (!retryRequest) {
      return;
    }

    const isRefreshed = await refreshSession();

    if (!isRefreshed) {
      return;
    }

    return fetch(retryRequest);
  },
};

export const apiClient = createClient<paths>({
  baseUrl: API_BASE_URL,
  credentials: "include",
});

apiClient.use(authMiddleware);
