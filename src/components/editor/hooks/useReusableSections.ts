import { useEffect, useState } from "react";
import { getGlobalTemplates } from "../../../api/admin-global-template-api";
import type { GlobalTemplate } from "../../../types/globalTemplateType";

export function useReusableSections(storeId: number, enabled = true) {
  const [result, setResult] = useState<{
    storeId: number;
    sections: GlobalTemplate[];
    error: boolean;
  } | null>(null);

  useEffect(() => {
    if (!enabled) return;

    let active = true;

    getGlobalTemplates(storeId)
      .then((templates) => {
        if (!active) return;

        setResult({
          storeId,
          sections: templates.filter((template) => template.type === "SECTION"),
          error: false,
        });
      })
      .catch(() => {
        if (!active) return;

        setResult({
          storeId,
          sections: [],
          error: true,
        });
      });

    return () => {
      active = false;
    };
  }, [storeId, enabled]);

  const current = enabled && result?.storeId === storeId ? result : null;

  return {
    sections: current?.sections ?? [],
    loading: enabled && current === null,
    error: current?.error ?? false,
  };
}
