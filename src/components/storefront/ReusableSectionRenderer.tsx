import { useMemo } from "react";
import StorefrontRenderer from "./StorefrontRenderer";
import { parseStorefrontContent } from "../../api/storefrontcontent-api";

import type { GlobalTemplate } from "../../types/globalTemplateType";

interface Props {
  template: GlobalTemplate;
}

export default function ReusableSectionRenderer({ template }: Props) {
  const components = useMemo(() => {
    if (template.type !== "SECTION" || !template.publishedContentJson) {
      return [];
    }

    try {
      const content = parseStorefrontContent(template.publishedContentJson);

      return content.components;
    } catch (error) {
      console.error("공통 섹션 파싱 실패:", error);
      return [];
    }
  }, [template.type, template.publishedContentJson]);

  if (components.length === 0) {
    return null;
  }

  return (
    <section data-template-id={template.id}>
      <StorefrontRenderer components={components} />
    </section>
  );
}
