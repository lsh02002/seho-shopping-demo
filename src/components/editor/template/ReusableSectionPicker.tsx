import type { GlobalTemplate } from "../../../types/globalTemplateType";

interface Props {
  templates: GlobalTemplate[];
  onInsert: (templateId: number) => void;
}

export default function ReusableSectionPicker({ templates, onInsert }: Props) {
  const sections = templates.filter((template) => template.type === "SECTION");

  return (
    <div className="reusable-section-picker">
      <h3>공통 섹션</h3>

      {sections.map((section) => (
        <div key={section.id}>
          <span>{section.name}</span>
          <button type="button" onClick={() => onInsert(section.id)}>
            삽입
          </button>
        </div>
      ))}
    </div>
  );
}
