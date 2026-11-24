import { useEffect, useState } from "react";

import StorefrontRenderer from "./StorefrontRenderer";
import { useStorefrontRuntime } from "./context/useStorefrontRuntime";

import {
  getPublishedSectionTemplate,
  type PublishedSectionTemplate,
} from "../../api/global-template-api";

interface Props {
  templateId: number;
}

function SectionContent({ templateId }: Props) {
  const { storeId, mode } = useStorefrontRuntime();

  const [template, setTemplate] = useState<PublishedSectionTemplate | null>(
    null,
  );

  const [error, setError] = useState(false);

  useEffect(() => {
    let active = true;

    getPublishedSectionTemplate(storeId, templateId)
      .then((data) => {
        if (active) setTemplate(data);
      })
      .catch(() => {
        if (active) setError(true);
      });

    return () => {
      active = false;
    };
  }, [storeId, templateId]);

  const components = template?.components ?? [];

  if (error) {
    return mode === "builder" ? (
      <div>공통 섹션을 불러오지 못했습니다.</div>
    ) : null;
  }

  if (!template) {
    return <div>섹션 로딩 중...</div>;
  }

  if (mode === "builder") {
    return (
      <div
        style={{
          border: "1px dashed #8b5cf6",
          borderRadius: 6,
          padding: 12,
        }}
      >
        <div
          style={{
            color: "#8b5cf6",
            fontSize: 12,
            fontWeight: 700,
          }}
        >
          공통 섹션 · {template.name}
        </div>

        <div style={{ pointerEvents: "none" }}>
          <StorefrontRenderer components={components} />
        </div>
      </div>
    );
  }

  return (
    <section data-template-id={templateId}>
      <StorefrontRenderer components={components} />
    </section>
  );
}

export default function ReusableSectionRenderer({ templateId }: Props) {
  const { storeId, mode } = useStorefrontRuntime();

  if (!Number.isInteger(templateId) || templateId <= 0) {
    return mode === "builder" ? (
      <div
        style={{
          padding: 24,
          border: "1px dashed #94a3b8",
          borderRadius: 8,
          color: "#64748b",
          textAlign: "center",
          backgroundColor: "#f8fafc",
        }}
      >
        연결된 공통 섹션이 없습니다.
        <br />
        오른쪽 에디터에서 공통 섹션을 선택해주세요.
      </div>
    ) : null;
  }

  return (
    <SectionContent key={`${storeId}:${templateId}`} templateId={templateId} />
  );
}
