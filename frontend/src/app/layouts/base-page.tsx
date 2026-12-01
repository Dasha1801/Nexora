import { Outlet } from "react-router-dom";

export function BasePage() {
  return (
    <>
      <header>Header</header>

      <main>
        <Outlet />
      </main>

      <footer>Footer</footer>
    </>
  );
}
