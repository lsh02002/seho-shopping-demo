import { useCallback } from "react";
import type { ComponentLayout } from "../../../types/types";

type Options = {
  snapEnabled: boolean;
  gridSize: number;
};

export const useSnapLayout = ({ snapEnabled, gridSize }: Options) => {
  const snapNumber = (value: number, size: number) => {
    return Math.round(value / size) * size;
  };

  const snapLayout = useCallback(
    (layout: Partial<ComponentLayout>): Partial<ComponentLayout> => {
      if (!snapEnabled) {
        return layout;
      }

      const next = { ...layout };

      if (typeof next.x === "number") {
        next.x = snapNumber(next.x, gridSize);
      }

      if (typeof next.y === "number") {
        next.y = snapNumber(next.y, gridSize);
      }

      if (typeof next.width === "number" && (next.widthUnit ?? "px") === "px") {
        next.width = snapNumber(next.width, gridSize);
      }

      if (
        typeof next.height === "number" &&
        (next.heightUnit ?? "px") === "px"
      ) {
        next.height = snapNumber(next.height, gridSize);
      }

      return next;
    },
    [snapEnabled, gridSize],
  );

  return {
    snapLayout,
  };
};
