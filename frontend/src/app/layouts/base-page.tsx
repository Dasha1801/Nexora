import { Header } from "@/widgets/header";
import { Outlet } from "react-router-dom";

export function BasePage() {
  const user = { firstName: "Ann", lastName: "Ued" };
  return (
    <>
      <Header user={user} />

      <main>
        <Outlet context={{ user }} />
      </main>
    </>
  );
}
