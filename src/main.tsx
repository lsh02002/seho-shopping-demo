import { createRoot } from "react-dom/client";
import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap-icons/font/bootstrap-icons.css";
import App from "./App";
import { BrowserRouter } from "react-router-dom";
import { LoginProvider } from "./context/LoginContext";
import { ModalProvider } from "./context/ModalContext";
import { saveAdminTokens } from "./components/editor/utils/admin-token";
import { saveCustomerTokens } from "./components/editor/utils/customer-token";

if (import.meta.env.VITE_USE_MOCK_API === "true") {
  saveAdminTokens("mock-admin", "mock-admin-refresh");
  saveCustomerTokens("mock-customer:1", "mock-refresh");
}

createRoot(document.getElementById("root")!).render(
  <LoginProvider>
    <ModalProvider>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </ModalProvider>
  </LoginProvider>,
);
