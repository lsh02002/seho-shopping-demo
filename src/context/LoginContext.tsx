import {
  useState,
  type ReactNode,
  type Dispatch,
  type SetStateAction,
} from "react";
import { LoginContext } from "./usehooks";
import type { EditTab } from "../components/editor/hooks/useEditComponentForm";
import type { MENU_TAB } from "../types/types";

export type LoginContextValue = {
  isLogin: boolean;
  setIsLogin: Dispatch<SetStateAction<boolean>>;
  editTab: EditTab;
  setEditTab: React.Dispatch<React.SetStateAction<EditTab>>;
  managementTab: MENU_TAB;
  setManagementTab: React.Dispatch<React.SetStateAction<MENU_TAB>>;
  resetLoginContext: () => void;
};

export const LoginProvider = ({ children }: { children: ReactNode }) => {
  const [isLogin, setIsLogin] = useState(false);
  const [editTab, setEditTab] = useState<EditTab>("basic");
  const [managementTab, setManagementTab] =
    useState<MENU_TAB>("product-management");

  const resetLoginContext = () => {
    setIsLogin(false);
  };

  const value: LoginContextValue = {
    isLogin,
    setIsLogin,
    editTab,
    setEditTab,
    managementTab,
    setManagementTab,
    resetLoginContext,
  };

  return (
    <LoginContext.Provider value={value}>{children}</LoginContext.Provider>
  );
};
