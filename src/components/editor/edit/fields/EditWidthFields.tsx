import type { Dispatch, SetStateAction } from "react";
import type { ComponentLayout } from "../../../../types/types";
import CSSSizeInput from "./CSSSizeInput";

type Props = {
  editLayout: ComponentLayout;
  setEditLayout: Dispatch<SetStateAction<ComponentLayout>>;
  onLayoutChange: (layout: Partial<ComponentLayout>) => void;
  hideResizeMessage: () => void;
  widthApplied: boolean;
  setWidthApplied: Dispatch<SetStateAction<boolean>>;
};

function EditWidthFields({
  editLayout,
  setEditLayout,
  onLayoutChange,
  hideResizeMessage,
  widthApplied,
  setWidthApplied,
}: Props) {
  return (
    <div className="col-md-12">
      <CSSSizeInput
        label="Width"
        mode={editLayout.widthMode ?? "auto"}
        value={Number(editLayout.width)}
        unit={editLayout.widthUnit ?? "px"}
        defaultValue={300}
        onChange={({ mode, value, unit }) => {
          hideResizeMessage();

          const nextLayout: Partial<ComponentLayout> = {
            widthMode: mode,
            width: value,
            widthUnit: unit ?? "px",
          };

          setEditLayout((prev) => ({
            ...prev,
            ...nextLayout,
          }));

          onLayoutChange(nextLayout);

          setWidthApplied(mode === "fixed" && (unit ?? "px") === "px");
        }}
      />

      {widthApplied &&
        editLayout.widthMode === "fixed" &&
        (editLayout.widthUnit ?? "px") === "px" && (
          <div className="form-text">
            지금 박스 왼쪽 오른쪽 드래그해서 너비 변경할 수 있음!
          </div>
        )}
    </div>
  );
}

export default EditWidthFields;
