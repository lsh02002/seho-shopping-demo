import type { LayoutComponent } from "../../../types/types";
import {
  getComponentSearchText,
  type ComponentRegistry,
} from "../registry/componentRegistry";
import { isLayoutContainer } from "../../../types/types";
import type { PublishedSectionMap } from "../hooks/usePublishedSections";
import { applySectionOverrides } from "./sectionOverrideUtils";

export const normalizeSearchText = (value: string): string =>
  value
    .toLowerCase()
    .replace(/\u00A0/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/\s+/g, " ")
    .trim();

export function filterLayerComponents(
  componentRegistry: ComponentRegistry,
  components: LayoutComponent[],
  search: string,
  publishedSections: PublishedSectionMap = {},
  visitedTemplateIds: number[] = [],
): LayoutComponent[] {
  const keyword = normalizeSearchText(search);

  if (!keyword) {
    return components;
  }

  const filterRecursive = (
    component: LayoutComponent,
    visitedIds: number[],
  ): LayoutComponent | null => {
    const section =
      component.type === "globalSection"
        ? publishedSections[component.props.templateId]
        : undefined;

    const searchText = normalizeSearchText(
      [
        getComponentSearchText(componentRegistry, component),
        section?.name ?? "",
        section ? "SECTION 섹션" : "",
      ].join(" "),
    );

    const selfMatched = searchText.includes(keyword);

    // 공통 섹션 검색
    if (component.type === "globalSection") {
      if (selfMatched) {
        return component;
      }

      if (!section || visitedIds.includes(section.id)) {
        return null;
      }

      const effectiveComponents = applySectionOverrides(
        section.components,
        component.props.overrides,
      );

      const hasMatchedChildren = effectiveComponents.some(
        (child) => filterRecursive(child, [...visitedIds, section.id]) !== null,
      );

      return hasMatchedChildren ? component : null;
    }

    // 일반 컴포넌트 검색
    if (!isLayoutContainer(component)) {
      return selfMatched ? component : null;
    }

    // 컨테이너 내부 검색
    const filteredChildren = component.children
      .map((child) => filterRecursive(child, visitedIds))
      .filter((child): child is LayoutComponent => child !== null);

    if (selfMatched || filteredChildren.length > 0) {
      return {
        ...component,
        children: selfMatched ? component.children : filteredChildren,
      };
    }

    return null;
  };

  return components
    .map((component) => filterRecursive(component, visitedTemplateIds))
    .filter((component): component is LayoutComponent => component !== null);
}
