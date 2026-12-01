import { createBrowserRouter } from "react-router-dom";
import { BasePage } from "../layouts/base-page";
export const router = createBrowserRouter([
  {
    path: "/",
    element: <BasePage />,
    children: [
      {
        index: true,
        element: <div>Home Page</div>,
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
