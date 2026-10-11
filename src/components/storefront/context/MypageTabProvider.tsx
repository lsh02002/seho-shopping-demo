import { type ReactNode, useState } from "react";
import { MypageTabContext } from "./MypageTabContext";

export function MypageTabProvider({ children }: { children: ReactNode }) {
  const [activeTab, setActiveTab] = useState("orders");

  return (
    <MypageTabContext.Provider value={{ activeTab, setActiveTab }}>
      {children}
    </MypageTabContext.Provider>
  );
}
