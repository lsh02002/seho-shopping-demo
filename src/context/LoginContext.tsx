import {
  useState,
  type ReactNode,
  type Dispatch,
  type SetStateAction,
} from "react";
import { LoginContext } from "./usehooks";
import type { EditTab } from "../components/editor/hooks/useEditComponentForm";

export type LoginContextValue = {
  isLogin: boolean;
  setIsLogin: Dispatch<SetStateAction<boolean>>;
  editTab: EditTab;
  setEditTab: React.Dispatch<React.SetStateAction<EditTab>>;
  isParentIdNull: boolean;
  setIsParentIdNull: Dispatch<SetStateAction<boolean>>;
  resetLoginContext: () => void;
};

export const LoginProvider = ({ children }: { children: ReactNode }) => {
  const [isLogin, setIsLogin] = useState(false);
  const [editTab, setEditTab] = useState<EditTab>("basic");

  const [isParentIdNull, setIsParentIdNull] = useState(false);

  const resetLoginContext = () => {
    setIsLogin(false);
    setIsParentIdNull(false);
  };

  const value: LoginContextValue = {
    isLogin,
    setIsLogin,
    editTab,
    setEditTab,
    isParentIdNull,
    setIsParentIdNull,
    resetLoginContext,
  };

  return (
    <LoginContext.Provider value={value}>{children}</LoginContext.Provider>
  );
};
