import { useMeQuery } from "@/features/auth/api/auth.hooks";
import { Header } from "@/widgets/header";
import { Outlet } from "react-router-dom";

export function BasePage() {
  const { data: user, isPending } = useMeQuery();

  return (
    <>
      <Header user={user?.data ?? null} isAuthLoading={isPending} />

      <main>
        <Outlet context={{ user: user?.data ?? null }} />
      </main>
    </>
  );
}
