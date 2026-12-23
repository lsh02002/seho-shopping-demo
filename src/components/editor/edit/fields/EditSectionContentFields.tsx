import type {
  GlobalSectionComponent,
  LayoutComponent,
} from "../../../../types/types";

import {
  applySectionOverrides,
  getSectionContentFields,
  getSectionEditableComponents,
} from "../../utils/sectionOverrideUtils";
import EditContentFieldFields from "./EditContentFieldFields";

type Props = {
  component: GlobalSectionComponent;

  templateComponents: LayoutComponent[];

  updateComponent: (
    updater: (component: LayoutComponent) => LayoutComponent,
  ) => void;
};

function EditSectionContentFields({
  component,
  templateComponents,
  updateComponent,
}: Props) {
  const effectiveComponents = applySectionOverrides(
    templateComponents,
    component.props.overrides,
  );

  const editableComponents = getSectionEditableComponents(effectiveComponents);

  const handleChange = (
    child: LayoutComponent,
    key: string,
    value: string | string[],
  ) => {
    updateComponent((prev) => {
      if (
        prev.type !== "globalSection" ||
        prev.id !== component.id ||
        prev.props.templateId !== component.props.templateId
      ) {
        return prev;
      }

      const overrides = prev.props.overrides ?? {};

      const currentOverride = overrides[child.id];

      return {
        ...prev,

        props: {
          ...prev.props,

          overrides: {
            ...overrides,

            [child.id]: {
              type: child.type,

              props: {
                ...(currentOverride?.type === child.type
                  ? currentOverride.props
                  : {}),

                [key]: value,
              },
            },
          },
        },
      };
    });
  };

  const handleResetComponent = (componentId: string) => {
    updateComponent((prev) => {
      if (prev.type !== "globalSection") {
        return prev;
      }

      const overrides = {
        ...prev.props.overrides,
      };

      delete overrides[componentId];

      return {
        ...prev,
        props: {
          ...prev.props,
          overrides,
        },
      };
    });
  };

  const handleResetAll = () => {
    updateComponent((prev) => {
      if (prev.type !== "globalSection") {
        return prev;
      }

      return {
        ...prev,
        props: {
          ...prev.props,
          overrides: {},
        },
      };
    });
  };

  return (
    <div className="mt-3">
      <div
        style={{
          marginRight: "1rem",
          marginBottom: "1rem",
          textAlign: "right",
        }}
      >
        <button
          type="button"
          className="btn btn-outline-secondary btn-sm"
          onClick={handleResetAll}
        >
          전체 초기화
        </button>
      </div>

      {editableComponents.length === 0 && (
        <div className="small text-muted">변경할 수 있는 내용이 없습니다.</div>
      )}

      {editableComponents.map((child) => {
        const fields = getSectionContentFields(child);

        const isOverridden = Boolean(component.props.overrides?.[child.id]);

        return (
          <div className="p-3 border-top">
            {fields.map(({ key, field }) => {
              const props = child.props as Record<string, unknown>;

              const value = props[key];

              return (
                <>
                  <EditContentFieldFields
                    key={key}
                    name={`${child.id}-${key}`}
                    field={field}
                    value={
                      key === "urls" && Array.isArray(value)
                        ? (value[0] ?? "")
                        : value
                    }
                    onChange={(nextValue) => {
                      if (typeof nextValue !== "string") {
                        return;
                      }

                      handleChange(
                        child,
                        key,
                        key === "urls"
                          ? nextValue.trim()
                            ? [nextValue.trim()]
                            : []
                          : nextValue,
                      );
                    }}
                  />
                  <div style={{ textAlign: "right" }}>
                    <button
                      type="button"
                      className="btn btn-outline-secondary btn-sm"
                      disabled={!isOverridden}
                      onClick={() => handleResetComponent(child.id)}
                    >
                      원본 내용으로 초기화
                    </button>
                  </div>
                </>
              );
            })}
          </div>
        );
      })}
    </div>
  );
}

export default EditSectionContentFields;
