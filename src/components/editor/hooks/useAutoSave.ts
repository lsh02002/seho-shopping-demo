import { useCallback, useEffect, useState } from "react";

import {
  AUTOSAVE_KEY,
  type AutoSaveData,
  type LayoutComponent,
} from "../../../types/types";

import { getAutoSaveSnapshot, readAutoSaveData } from "../utils/projectUtils";

type Options = {
  components: LayoutComponent[];
  projectCustomCss: string;
  delay?: number;
  storageKey?: string;
  enabled?: boolean;
  resetHistory: (components: LayoutComponent[]) => void;
  setProjectCustomCss: (css: string) => void;
  setSelectedComponentIds: React.Dispatch<React.SetStateAction<string[]>>;
};

export const useAutoSave = ({
  components,
  projectCustomCss,
  delay = 3000,
  storageKey = AUTOSAVE_KEY,
  enabled = true,
  resetHistory,
  setProjectCustomCss,
  setSelectedComponentIds,
}: Options) => {
  const [lastAutoSavedAt, setLastAutoSavedAt] = useState<string | null>(null);

  const [restoreData, setRestoreData] = useState<AutoSaveData | null>(() =>
    readAutoSaveData(storageKey),
  );

  const [autoSaveBaseline, setAutoSaveBaselineState] = useState(() =>
    getAutoSaveSnapshot(components, projectCustomCss),
  );

  const [hasUnsavedAutoSave, setHasUnsavedAutoSave] = useState(
    () => restoreData !== null,
  );

  const showRestoreModal = restoreData !== null;

  useEffect(() => {
    if (!enabled) return;

    const currentSnapshot = getAutoSaveSnapshot(components, projectCustomCss);

    if (currentSnapshot === autoSaveBaseline) {
      return;
    }

    const timeoutId = window.setTimeout(() => {
      try {
        const data: AutoSaveData = {
          version: 1,
          savedAt: new Date().toISOString(),
          components,
          projectCustomCss,
        };

        localStorage.setItem(storageKey, JSON.stringify(data));

        setAutoSaveBaselineState(currentSnapshot);
        setLastAutoSavedAt(data.savedAt);
        setHasUnsavedAutoSave(true);
      } catch (error) {
        console.error("자동 저장 실패:", error);
      }
    }, delay);

    return () => window.clearTimeout(timeoutId);
  }, [
    enabled,
    components,
    projectCustomCss,
    autoSaveBaseline,
    delay,
    storageKey,
  ]);

  useEffect(() => {
    if (!hasUnsavedAutoSave) {
      return;
    }

    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };

    window.addEventListener("beforeunload", handleBeforeUnload);

    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, [hasUnsavedAutoSave]);

  const setAutoSaveBaseline = useCallback((snapshot: string) => {
    setAutoSaveBaselineState(snapshot);
    setHasUnsavedAutoSave(false);
  }, []);

  const initializeAutoSaveBaseline = useCallback(
    (initialComponents: LayoutComponent[], initialCss: string) => {
      setAutoSaveBaselineState(
        getAutoSaveSnapshot(initialComponents, initialCss),
      );
      setLastAutoSavedAt(null);
      setHasUnsavedAutoSave(false);
    },
    [],
  );

  const discardAutoSave = useCallback(() => {
    localStorage.removeItem(storageKey);

    setRestoreData(null);
    setHasUnsavedAutoSave(false);
  }, [storageKey]);

  const consumeRestoreData = useCallback((data: AutoSaveData) => {
    localStorage.removeItem(storageKey);

    setAutoSaveBaselineState(
      getAutoSaveSnapshot(data.components, data.projectCustomCss ?? ""),
    );

    setRestoreData(null);
    setHasUnsavedAutoSave(false);
  }, [storageKey]);

  const restoreAutoSave = useCallback(() => {
    if (!restoreData) {
      return;
    }

    const restoredCss = restoreData.projectCustomCss ?? "";

    resetHistory(restoreData.components);

    setProjectCustomCss(restoredCss);

    setSelectedComponentIds([]);

    consumeRestoreData({
      ...restoreData,
      projectCustomCss: restoredCss,
    });
  }, [
    restoreData,
    resetHistory,
    setProjectCustomCss,
    setSelectedComponentIds,
    consumeRestoreData,
  ]);

  return {
    lastAutoSavedAt,
    restoreData,
    showRestoreModal,
    autoSaveBaseline,
    hasUnsavedAutoSave,
    setAutoSaveBaseline,
    initializeAutoSaveBaseline,
    discardAutoSave,
    consumeRestoreData,
    restoreAutoSave,
  };
};
