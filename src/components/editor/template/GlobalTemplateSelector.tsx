import type {
  GlobalTemplate,
  GlobalTemplateType,
  StoreTemplateSettings,
} from "../../../types/globalTemplateType";

interface Props {
  templates: GlobalTemplate[];
  settings: StoreTemplateSettings;

  onChange: (next: StoreTemplateSettings) => void;
  onEdit: (templateId: number) => void;

  // 부모에서 템플릿 생성 + 초기 프리셋 저장 처리
  onCreate: (type: GlobalTemplateType) => void;

  creating?: boolean;
}

export default function GlobalTemplateSelector({
  templates,
  settings,
  onChange,
  onEdit,
  onCreate,
  creating = false,
}: Props) {
  const renderSelect = (
    type: "HEADER" | "FOOTER",
    selectedId: number | null,
    field: "headerTemplateId" | "footerTemplateId",
  ) => {
    const filteredTemplates = templates.filter(
      (template) => template.type === type,
    );

    const selectedTemplate = filteredTemplates.find(
      (template) => template.id === selectedId,
    );

    return (
      <div
        style={{
          padding: "20px",
          border: "1px solid #e5e7eb",
          borderRadius: "8px",
          marginBottom: "16px",
        }}
      >
        <h4 style={{ marginBottom: "12px" }}>
          {type === "HEADER" ? "공통 헤더" : "공통 푸터"}
        </h4>

        <div
          style={{
            display: "flex",
            gap: "8px",
            alignItems: "center",
            flexWrap: "wrap",
          }}
        >
          <select
            value={selectedId ?? ""}
            onChange={(event) => {
              const value = event.target.value;

              onChange({
                ...settings,
                [field]: value ? Number(value) : null,
              });
            }}
            style={{
              minWidth: "200px",
              padding: "8px 12px",
              border: "1px solid #d1d5db",
              borderRadius: "6px",
            }}
          >
            <option value="">사용 안 함</option>

            {filteredTemplates.map((template) => (
              <option key={template.id} value={template.id}>
                {template.name}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => onCreate(type)}
            disabled={creating}
          >
            {creating ? "생성 중..." : "+ 새 템플릿"}
          </button>

          {selectedTemplate && (
            <button type="button" onClick={() => onEdit(selectedTemplate.id)}>
              템플릿 편집
            </button>
          )}
        </div>

        {selectedTemplate && (
          <p
            style={{
              marginTop: "12px",
              fontSize: "13px",
              color: "#6b7280",
            }}
          >
            선택된 템플릿: {selectedTemplate.name}
          </p>
        )}

        {filteredTemplates.length === 0 && (
          <p
            style={{
              marginTop: "12px",
              fontSize: "13px",
              color: "#9ca3af",
            }}
          >
            등록된 템플릿이 없습니다. 새 템플릿을 생성해 주세요.
          </p>
        )}
      </div>
    );
  };

  return (
    <div>
      {renderSelect("HEADER", settings.headerTemplateId, "headerTemplateId")}
      {renderSelect("FOOTER", settings.footerTemplateId, "footerTemplateId")}
    </div>
  );
}
