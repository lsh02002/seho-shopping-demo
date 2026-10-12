import {
  useState,
  type ReactNode,
  type Dispatch,
  type SetStateAction,
} from "react";
import { LoginContext } from "./usehooks";
import type { CanvasViewport } from "../types/types";
import type { EditTab } from "../components/editor/hooks/useEditComponentForm";
import type { MENU_TAB } from "../types/types";

export type LoginContextValue = {
  isAdminLogin: boolean;
  setIsAdminLogin: Dispatch<SetStateAction<boolean>>;
  isCustomerLogin: boolean;
  setIsCustomerLogin: Dispatch<SetStateAction<boolean>>;
  editTab: EditTab;
  setEditTab: React.Dispatch<React.SetStateAction<EditTab>>;
  managementTab: MENU_TAB;
  setManagementTab: React.Dispatch<React.SetStateAction<MENU_TAB>>;
  canvasViewport: CanvasViewport;
  setCanvasViewport: React.Dispatch<React.SetStateAction<CanvasViewport>>;
  resetLoginContext: () => void;
};

export const LoginProvider = ({ children }: { children: ReactNode }) => {
  const [isAdminLogin, setIsAdminLogin] = useState(false);
  const [isCustomerLogin, setIsCustomerLogin] = useState(false);
  const [editTab, setEditTab] = useState<EditTab>("basic");
  const [canvasViewport, setCanvasViewport] =
    useState<CanvasViewport>("desktop");
  const [managementTab, setManagementTab] =
    useState<MENU_TAB>("product-management");

  const resetLoginContext = () => {
    setIsAdminLogin(false);
    setIsCustomerLogin(false);
    setEditTab("basic");
    setManagementTab("product-management");
    setCanvasViewport("desktop");
  };

  const value: LoginContextValue = {
    isAdminLogin,
    setIsAdminLogin,
    isCustomerLogin,
    setIsCustomerLogin,
    editTab,
    setEditTab,
    managementTab,
    setManagementTab,
    canvasViewport,
    setCanvasViewport,
    resetLoginContext,
  };

  return (
    <LoginContext.Provider value={value}>{children}</LoginContext.Provider>
  );
};
