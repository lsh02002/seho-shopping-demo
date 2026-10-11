import { useContext } from "react";
import { MypageTabContext } from "./MypageTabContext";

export function useMypageTab() {
  const context = useContext(MypageTabContext);

  if (!context) {
    throw new Error("MypageTabProvider가 필요합니다.");
  }

  return context;
}
