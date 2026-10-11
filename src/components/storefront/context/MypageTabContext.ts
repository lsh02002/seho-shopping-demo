import { createContext } from "react";

export type MypageTabContextValue = {
  activeTab: string;
  setActiveTab: (tab: string) => void;
};

export const MypageTabContext = createContext<MypageTabContextValue | null>(
  null,
);
