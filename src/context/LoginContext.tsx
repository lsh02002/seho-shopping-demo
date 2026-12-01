import {
  useState,
  type ReactNode,
  type Dispatch,
  type SetStateAction,
} from "react";
import { LoginContext } from "./usehooks";
import type { CanvasViewport } from "../types/types";
import type { EditTab } from "../components/editor/hooks/useEditComponentForm";
import { hasAdminToken } from "../components/editor/utils/admin-token";
import { hasCustomerToken } from "../components/editor/utils/customer-token";

export type LoginContextValue = {
  isAdminLogin: boolean;
  setIsAdminLogin: Dispatch<SetStateAction<boolean>>;
  isCustomerLogin: boolean;
  setIsCustomerLogin: Dispatch<SetStateAction<boolean>>;
  editTab: EditTab;
  setEditTab: React.Dispatch<React.SetStateAction<EditTab>>;
  canvasViewport: CanvasViewport;
  setCanvasViewport: React.Dispatch<React.SetStateAction<CanvasViewport>>;
  resetLoginContext: () => void;
};

export const LoginProvider = ({ children }: { children: ReactNode }) => {
  const [isAdminLogin, setIsAdminLogin] = useState(() => hasAdminToken());
  const [isCustomerLogin, setIsCustomerLogin] = useState(() =>
    hasCustomerToken(),
  );
  const [editTab, setEditTab] = useState<EditTab>("basic");
  const [canvasViewport, setCanvasViewport] =
    useState<CanvasViewport>("desktop");

  const resetLoginContext = () => {
    setIsAdminLogin(false);
    setIsCustomerLogin(false);
    setEditTab("basic");
    setCanvasViewport("desktop");
  };

  const value: LoginContextValue = {
    isAdminLogin,
    setIsAdminLogin,
    isCustomerLogin,
    setIsCustomerLogin,
    editTab,
    setEditTab,
    canvasViewport,
    setCanvasViewport,
    resetLoginContext,
  };

  return (
    <LoginContext.Provider value={value}>{children}</LoginContext.Provider>
  );
};
