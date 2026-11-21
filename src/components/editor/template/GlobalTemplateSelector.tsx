import type { CSSProperties } from "react";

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
  onCreate: (type: GlobalTemplateType) => void;
  creating?: boolean;
}

const styles: Record<string, CSSProperties> = {
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
    gap: 20,
  },
  card: {
    padding: 24,
    border: "1px solid #e9edf3",
    borderRadius: 12,
    background: "#fff",
    minWidth: 0,
  },
  header: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: 10,
    marginBottom: 8,
  },
  title: {
    margin: 0,
    fontSize: 16,
    fontWeight: 800,
    color: "#172033",
  },
  description: {
    margin: "0 0 22px",
    fontSize: 12,
    color: "#94a3b8",
  },
  badge: {
    display: "inline-block",
    padding: "5px 10px",
    borderRadius: 6,
    background: "#f1f5f9",
    color: "#475569",
    fontSize: 11,
    fontWeight: 700,
  },
  field: {
    display: "flex",
    flexDirection: "column",
    gap: 8,
    minWidth: 0,
  },
  label: {
    fontSize: 13,
    fontWeight: 700,
    color: "#334155",
  },
  select: {
    width: "100%",
    padding: "12px 14px",
    border: "1px solid #e2e8f0",
    borderRadius: 10,
    outlineColor: "#64748b",
    background: "#fff",
    color: "#172033",
    fontSize: 13,
    boxSizing: "border-box",
  },
  actions: {
    display: "flex",
    flexWrap: "wrap",
    gap: 10,
    marginTop: 20,
  },
  createButton: {
    padding: "11px 18px",
    border: "none",
    borderRadius: 10,
    background: "#111827",
    color: "#fff",
    fontSize: 12,
    fontWeight: 700,
    cursor: "pointer",
  },
  editButton: {
    padding: "11px 18px",
    border: "1px solid #cbd5e1",
    borderRadius: 10,
    background: "#fff",
    color: "#475569",
    fontSize: 12,
    fontWeight: 700,
    cursor: "pointer",
  },
  selectedBox: {
    marginTop: 20,
    padding: "14px 16px",
    border: "1px solid #e9edf3",
    borderRadius: 10,
    background: "#f8fafc",
  },
  selectedLabel: {
    marginBottom: 6,
    fontSize: 11,
    color: "#94a3b8",
  },
  selectedName: {
    fontSize: 13,
    fontWeight: 700,
    color: "#334155",
    overflowWrap: "anywhere",
  },
  empty: {
    margin: "16px 0 0",
    fontSize: 12,
    color: "#94a3b8",
    lineHeight: 1.7,
  },
};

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
    const isHeader = type === "HEADER";

    const filteredTemplates = templates.filter(
      (template) => template.type === type,
    );

    const selectedTemplate = filteredTemplates.find(
      (template) => template.id === selectedId,
    );

    return (
      <div style={styles.card} key={type}>
        <div style={styles.header}>
          <h3 style={styles.title}>{isHeader ? "공통 헤더" : "공통 푸터"}</h3>

          <span style={styles.badge}>{isHeader ? "HEADER" : "FOOTER"}</span>
        </div>

        <p style={styles.description}>
          {isHeader
            ? "쇼핑몰 상단에 표시할 공통 헤더를 선택하세요."
            : "쇼핑몰 하단에 표시할 공통 푸터를 선택하세요."}
        </p>

        <label style={styles.field}>
          <span style={styles.label}>
            {isHeader ? "헤더 템플릿" : "푸터 템플릿"}
          </span>

          <select
            style={styles.select}
            value={selectedId ?? ""}
            onChange={(event) => {
              const value = event.target.value;

              onChange({
                ...settings,
                [field]: value ? Number(value) : null,
              });
            }}
          >
            <option value="">사용 안 함</option>

            {filteredTemplates.map((template) => (
              <option key={template.id} value={template.id}>
                {template.name}
              </option>
            ))}
          </select>
        </label>

        <div style={styles.actions}>
          <button
            type="button"
            style={{
              ...styles.createButton,
              ...(creating
                ? {
                    opacity: 0.6,
                    cursor: "not-allowed",
                  }
                : {}),
            }}
            onClick={() => onCreate(type)}
            disabled={creating}
          >
            {creating ? "생성 중..." : "+ 새 템플릿"}
          </button>

          {selectedTemplate && (
            <button
              type="button"
              style={styles.editButton}
              onClick={() => onEdit(selectedTemplate.id)}
            >
              템플릿 편집
            </button>
          )}
        </div>

        {selectedTemplate && (
          <div style={styles.selectedBox}>
            <div style={styles.selectedLabel}>현재 선택된 템플릿</div>

            <div style={styles.selectedName}>{selectedTemplate.name}</div>
          </div>
        )}

        {filteredTemplates.length === 0 && (
          <p style={styles.empty}>
            등록된 {isHeader ? "헤더" : "푸터"} 템플릿이 없습니다. 새 템플릿을
            생성해 주세요.
          </p>
        )}
      </div>
    );
  };

  return (
    <div style={styles.grid}>
      {renderSelect("HEADER", settings.headerTemplateId, "headerTemplateId")}

      {renderSelect("FOOTER", settings.footerTemplateId, "footerTemplateId")}
    </div>
  );
}
