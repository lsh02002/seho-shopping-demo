import { useEffect, useMemo, useState } from "react";
import {
  getPublishedSectionTemplate,
  type PublishedSectionTemplate,
} from "../../../api/global-template-api";
import { isLayoutContainer, type LayoutComponent } from "../../../types/types";

export type PublishedSectionMap = Record<number, PublishedSectionTemplate>;

const collectSectionIds = (components: LayoutComponent[]): number[] => {
  return components.flatMap((component) => {
    if (component.type === "globalSection") {
      const templateId = component.props.templateId;

      return Number.isInteger(templateId) && templateId > 0 ? [templateId] : [];
    }

    if (isLayoutContainer(component)) {
      return collectSectionIds(component.children ?? []);
    }

    return [];
  });
};

export function usePublishedSections(
  storeId: number,
  components: LayoutComponent[],
) {
  const [result, setResult] = useState<{
    storeId: number;
    sections: PublishedSectionMap;
  } | null>(null);

  const sectionIdsKey = useMemo(
    () =>
      [...new Set(collectSectionIds(components))]
        .sort((a, b) => a - b)
        .join(","),
    [components],
  );

  useEffect(() => {
    let active = true;

    const templateIds = sectionIdsKey
      ? sectionIdsKey.split(",").map(Number)
      : [];

    const loadSections = async () => {
      const sections: PublishedSectionMap = {};
      const visited = new Set<number>();

      const loadSection = async (templateId: number) => {
        if (visited.has(templateId)) return;

        visited.add(templateId);

        try {
          const template = await getPublishedSectionTemplate(
            storeId,
            templateId,
          );

          sections[templateId] = template;

          await Promise.all(
            collectSectionIds(template.components).map(loadSection),
          );
        } catch (error) {
          console.error("공통 섹션 조회 실패:", templateId, error);
        }
      };

      await Promise.all(templateIds.map(loadSection));

      if (active) {
        setResult({ storeId, sections });
      }
    };

    void loadSections();

    return () => {
      active = false;
    };
  }, [storeId, sectionIdsKey]);

  return result?.storeId === storeId ? result.sections : {};
}
