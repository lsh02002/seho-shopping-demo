import { memo, useRef } from "react";
import type { TemplateItem } from "../../../types/types";

type Props = {
  template: TemplateItem;
  snapshot?: string;
  selected?: boolean;
  onSelect?: () => void;
};

function TemplatePreviewCard({
  template,
  snapshot,
  selected,
  onSelect,
}: Props) {
  const dragOffsetRef = useRef({
    x: 0,
    y: 0,
  });

  return (
    <div
      draggable
      onClick={onSelect}
      onMouseDown={(event) => {
        const rect = event.currentTarget.getBoundingClientRect();

        dragOffsetRef.current = {
          x: event.clientX - rect.left,
          y: event.clientY - rect.top,
        };
      }}
      onDragStart={(event) => {
        event.stopPropagation();

        onSelect?.();

        window.getSelection()?.removeAllRanges();

        event.dataTransfer.effectAllowed = "copy";
        event.dataTransfer.setData(
          "application/x-pagebuilder-template",
          JSON.stringify({
            type: "template",
            templateId: template.id,
          }),
        );
      }}
      style={{
        border: selected ? "2px solid #0d6efd" : "1px solid #dee2e6",
        borderRadius: 8,
        cursor: "grab",
        overflow: "hidden",
        background: "#fff",
        userSelect: "none",
      }}
    >
      <div
        style={{
          height: 160,
          overflow: "hidden",
          background: "#f8f9fa",
          position: "relative",
        }}
      >
        {snapshot ? (
          <img
            src={snapshot}
            alt={template.name}
            draggable={false}
            style={{
              width: "100%",
              height: "100%",
              display: "block",
              objectFit: "contain",
              pointerEvents: "none",
              userSelect: "none",
            }}
          />
        ) : (
          <div
            className="
              d-flex
              align-items-center
              justify-content-center
              h-100
              text-secondary
            "
          >
            <small>Preview</small>
          </div>
        )}
      </div>

      <div className="p-2">
        <div
          className="
            fw-semibold
            text-truncate
          "
        >
          <small>파일이름: {template.name}</small>
        </div>
        <small className="text-secondary">
          클릭하여 선택 · 드래그하여 추가
        </small>
        {template.description && (
          <div
            className="
              small
              text-secondary
              text-truncate
              mt-1
            "
          >
            {template.description}
          </div>
        )}
      </div>
    </div>
  );
}

export default memo(TemplatePreviewCard);
