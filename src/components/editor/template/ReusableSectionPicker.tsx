import type { GlobalTemplate } from "../../../types/globalTemplateType";

interface Props {
  templates: GlobalTemplate[];
  loading?: boolean;
  error?: boolean;
  onInsert: (templateId: number) => void;
  onEdit: (templateId: number) => void;
}

export default function ReusableSectionPicker({
  templates,
  loading,
  error,
  onInsert,
  onEdit,
}: Props) {
  const sections = templates.filter((template) => template.type === "SECTION");

  return (
    <div style={{ padding: 12 }}>
      <h3>공통 섹션 ({sections.length})</h3>

      <p style={{ fontSize: 12, color: "#888" }}>
        여러 페이지에서 재사용할 수 있는 섹션입니다.
      </p>

      {loading && <div>불러오는 중...</div>}

      {error && <div>섹션 조회에 실패했습니다.</div>}

      {!loading && !error && sections.length === 0 && (
        <div>등록된 공통 섹션이 없습니다.</div>
      )}

      {sections.map((section) => {
        const published = Boolean(section.publishedContentJson);

        return (
          <div
            key={section.id}
            style={{
              border: "1px solid #ddd",
              borderRadius: 8,
              padding: 12,
              marginBottom: 8,
            }}
          >
            <strong>{section.name}</strong>

            <div style={{ fontSize: 12, margin: "6px 0" }}>
              {published ? "게시 완료" : "미게시"}
            </div>

            <div style={{ display: "flex", gap: 8 }}>
              <button
                className="btn btn-sm btn-outline-primary"
                type="button"
                disabled={!published}
                onClick={() => onInsert(section.id)}
              >
                + 삽입
              </button>

              <button
                type="button"
                className="btn btn-sm btn-outline-primary"
                onClick={() => onEdit(section.id)}
              >
                원본 편집
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
