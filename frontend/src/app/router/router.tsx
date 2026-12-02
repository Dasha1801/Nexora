import { createBrowserRouter } from "react-router-dom";
import { BasePage } from "../layouts/base-page";
import { HomePage } from "@/pages/home-page";
export const router = createBrowserRouter([
  {
    path: "/",
    element: <BasePage />,
    children: [
      {
        index: true,
        element: <HomePage />,
      },
      {
        path: "boards",
        element: <div>Boards Page</div>,
      },
      {
        path: "boards/:boardId",
        element: <div>Board Page</div>,
      },
    ],
  },
]);
