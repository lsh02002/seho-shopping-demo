import type { Dispatch, SetStateAction } from "react";
import type { ComponentLayout } from "../../../../types/types";
import { useEditorConfig } from "../../../../context/usehooks";
import type { LayoutComponent } from "../../../../types/types";
import { renderComponentEditor } from "../../registry/componentRegistry";
import EditPositionFields from "../fields/EditPositionFields";

type Props = {
  component: LayoutComponent;
  editLayout: ComponentLayout;
  positionParentOptions: {
    id: string;
    label: string;
    disabled?: boolean;
  }[];
  setEditLayout: Dispatch<SetStateAction<ComponentLayout>>;
  onLayoutChange: (layout: Partial<ComponentLayout>) => void;
  onPositionParentChange: (parentId: string | null) => void;
  updateComponent: (
    updater: (component: LayoutComponent) => LayoutComponent,
  ) => void;
};

function EditBasicTab({
  component,
  editLayout,
  positionParentOptions,
  setEditLayout,
  updateComponent,
  onLayoutChange,
  onPositionParentChange,
}: Props) {
  const { components: componentRegistry } = useEditorConfig();

  return (
    <>
      <EditPositionFields
        editLayout={editLayout}
        setEditLayout={setEditLayout}
        onLayoutChange={onLayoutChange}
        positionParentOptions={positionParentOptions}
        onPositionParentChange={onPositionParentChange}
      />
      
      <div className="mb-3">
        <label className="form-label">타입</label>

        <input
          type="text"
          className="form-control"
          value={component.type}
          disabled
        />
      </div>

      {renderComponentEditor(componentRegistry, { component, updateComponent })}
    </>
  );
}

export default EditBasicTab;
