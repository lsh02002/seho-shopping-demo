import type { Dispatch, SetStateAction } from "react";

import type { ComponentLayout } from "../../../../types/types";

import CSSSizeInput from "./CSSSizeInput";

type Props = {
  editLayout: ComponentLayout;
  setEditLayout: Dispatch<SetStateAction<ComponentLayout>>;
  onLayoutChange: (layout: Partial<ComponentLayout>) => void;
  hideResizeMessage: () => void;
  heightApplied: boolean;
  setHeightApplied: Dispatch<SetStateAction<boolean>>;
};

function EditHeightFields({
  editLayout,
  setEditLayout,
  onLayoutChange,
  hideResizeMessage,
  heightApplied,
  setHeightApplied,
}: Props) {
  return (
    <div className="col-md-12">
      <CSSSizeInput
        label="Height"
        mode={editLayout.heightMode ?? "auto"}
        value={Number(editLayout.height)}
        unit={editLayout.heightUnit ?? "px"}
        defaultValue={100}
        onChange={({ mode, value, unit }) => {
          hideResizeMessage();

          const nextLayout: Partial<ComponentLayout> = {
            heightMode: mode,
            height: value,
            heightUnit: unit ?? "px",
          };

          setEditLayout((prev) => ({
            ...prev,
            ...nextLayout,
          }));

          onLayoutChange(nextLayout);

          setHeightApplied(mode === "fixed" && (unit ?? "px") === "px");
        }}
      />

      {heightApplied &&
        editLayout.heightMode === "fixed" &&
        (editLayout.heightUnit ?? "px") === "px" && (
          <div className="form-text">
            지금 박스 위아래 부분 드래그해서 높이 변경할 수 있음!
          </div>
        )}
    </div>
  );
}

export default EditHeightFields;
