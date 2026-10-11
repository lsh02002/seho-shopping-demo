import { API_BASE_URL } from "../../../api/axios-api";
import type { LayoutComponent } from "../../../types/types";

export const getLinkHref = (
  component: Extract<LayoutComponent, { type: "link" }>,
): string => {
  const value = component.props.value?.trim() ?? "";

  if (!value) {
    return "#";
  }

  switch (component.props.linkType) {
    case "tel":
      return `tel:${value.replace(/\s+/g, "")}`;

    case "email":
      return `mailto:${value}`;

    case "url":
    default:
      if (value.startsWith("/")) {
        return `${API_BASE_URL}${value}`;
      }

      return /^https?:\/\//i.test(value) ? value : `https://${value}`;
  }
};
