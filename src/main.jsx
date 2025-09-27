import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import 'bootstrap/dist/css/bootstrap.min.css';

import App from './pages/App.jsx'
import Chat from './pages/Chat.jsx';
import ChatWaifu from './pages/ChatWaifu.jsx';

import { createBrowserRouter } from "react-router";
import { RouterProvider } from "react-router/dom";

const router = createBrowserRouter([
  {
    path: "/",
    element: <App/>,
  },
  {
    path: "/chat",
    element: <Chat />,
  },
  {
    path: "/chatwaifu",
    element: <ChatWaifu />,
  }
]);

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
)
