import { useMemo } from "react";
import type { LayoutComponent } from "../../../../types/types";
import CodeEditor from "../../../editor/utils/codeEditor";
import {
  flattenComponents,
  updateComponentRecursive,
} from "../../../editor/utils/componentTree";
import { getComponentDisplayName } from "../../utils/componentDisplayName";
import { useEditorConfig } from "../../../../context/usehooks";

type Props = {
  show: boolean;
  components: LayoutComponent[];
  setComponents: React.Dispatch<React.SetStateAction<LayoutComponent[]>>;
  onClose: () => void;
};

export default function ComponentCodeModal({
  show,
  components,
  setComponents,
  onClose,
}: Props) {
  const { components: componentRegistry } = useEditorConfig();

  const codeComponents = useMemo(
    () =>
      flattenComponents(components).filter(
        (component) => component.jsActions && component.jsActions.length > 0,
      ),
    [components],
  );

  if (!show) {
    return null;
  }

  const updateCode = (componentId: string, actionId: string, code: string) => {
    setComponents((current) =>
      updateComponentRecursive(current, componentId, (component) => ({
        ...component,
        jsActions: component.jsActions?.map((action) =>
          action.id === actionId
            ? {
                ...action,
                code,
              }
            : action,
        ),
      })),
    );
  };

  return (
    <>
      <div
        className="modal fade show"
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
        tabIndex={-1}
      >
        <div
          className="modal-dialog modal-xl modal-dialog-scrollable"
          style={{
            maxWidth: "960px",
          }}
        >
          <div className="modal-content">
            <div className="modal-header">
              <div>
                <h5 className="modal-title">Component Code</h5>

                <small className="text-muted">
                  {codeComponents.length} components
                </small>
              </div>

              <button type="button" className="btn-close" onClick={onClose} />
            </div>

            <div className="modal-body">
              {codeComponents.length === 0 ? (
                <div
                  className="text-muted"
                  style={{
                    padding: "64px 24px",
                    textAlign: "center",
                  }}
                >
                  등록된 코드가 없습니다.
                </div>
              ) : (
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "24px",
                  }}
                >
                  {codeComponents.map((component) => (
                    <div key={component.id} className="card">
                      <div
                        className="card-header"
                        style={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          gap: "16px",
                        }}
                      >
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "8px",
                          }}
                        >
                          <strong>
                            {getComponentDisplayName(
                              componentRegistry,
                              component,
                            )}
                          </strong>

                          <span className="badge text-bg-secondary">
                            {component.type}
                          </span>
                        </div>

                        <small className="text-muted">{component.id}</small>
                      </div>

                      <div className="card-body">
                        <div
                          style={{
                            display: "flex",
                            flexDirection: "column",
                            gap: "20px",
                          }}
                        >
                          {component.jsActions?.map((action) => (
                            <div key={action.id}>
                              <div
                                style={{
                                  display: "flex",
                                  alignItems: "center",
                                  justifyContent: "space-between",
                                  marginBottom: "8px",
                                }}
                              >
                                <div
                                  style={{
                                    display: "flex",
                                    alignItems: "center",
                                    gap: "8px",
                                  }}
                                >
                                  <strong>{action.event}</strong>

                                  <span
                                    className={
                                      action.enabled
                                        ? "badge text-bg-success"
                                        : "badge text-bg-secondary"
                                    }
                                  >
                                    {action.enabled ? "enabled" : "disabled"}
                                  </span>
                                </div>

                                <small className="text-muted">
                                  {action.id}
                                </small>
                              </div>

                              <CodeEditor
                                data={action.code}
                                setData={(value) =>
                                  updateCode(
                                    component.id,
                                    action.id,
                                    value ?? "",
                                  )
                                }
                                height="120px"
                                language="javascript"
                              />
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="modal-footer">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={onClose}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="modal-backdrop fade show" onClick={onClose} />
    </>
  );
}
