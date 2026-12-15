import TemplatePreviewCard from "../card/TemplatePreviewCard";
import { type TemplateItem } from "../../../types/types";
import { useEffect, memo, useState } from "react";
import { toPng } from "html-to-image";
import TemplateCanvasPreviewCard from "../card/TemplateCanvasPreviewCard";

const templateSnapshotCache: Record<string, string> = {};

function TemplatePreviewListPanel({
  templateFiles,
  setTemplateFiles,
  selectedTemplateId,
  setSelectedTemplateId,
}: {
  templateFiles: {
    name: string;
    data: TemplateItem;
  }[];
  setTemplateFiles: (
    files: {
      name: string;
      data: TemplateItem;
    }[],
  ) => void;
  selectedTemplateId: string | null;
  setSelectedTemplateId: (id: string | null) => void;
}) {
  const [templateSnapshots, setTemplateSnapshots] = useState<
    Record<string, string>
  >({ ...templateSnapshotCache });

  useEffect(() => {
    const TEMPLATE_FOLDER = "/src/templates";

    const loadTemplates = async () => {
      const modules = import.meta.glob("/src/templates/**/*.pbtpl", {
        query: "?raw",
        import: "default",
      });

      const templates: {
        name: string;
        data: TemplateItem;
      }[] = [];

      for (const [filePath, loader] of Object.entries(modules)) {
        try {
          const text = (await loader()) as string;
          const parsed = JSON.parse(text) as
            | (TemplateItem & {
                component?: TemplateItem["components"][number];
              })
            | null;

          const components = Array.isArray(parsed?.components)
            ? parsed.components
            : parsed?.component && typeof parsed.component === "object"
              ? [parsed.component]
              : null;

          if (
            !parsed ||
            !components ||
            components.some(
              (component) => !component || typeof component !== "object",
            )
          ) {
            console.warn("잘못된 템플릿 구조:", filePath);
            continue;
          }
          const relativePath = filePath.replace(`${TEMPLATE_FOLDER}/`, "");

          const data: TemplateItem = {
            ...parsed,
            components,
            id: relativePath,
            name:
              parsed.name ||
              relativePath
                .split("/")
                .pop()
                ?.replace(/\.pbtpl$/i, "") ||
              relativePath,
          };

          templates.push({
            name: relativePath,
            data,
          });
        } catch (error) {
          console.error("템플릿 읽기 실패:", filePath, error);
        }
      }

      setTemplateFiles(templates);
      setSelectedTemplateId(null);
    };

    loadTemplates();
  }, [setSelectedTemplateId, setTemplateFiles]);

  useEffect(() => {
    if (templateFiles.length === 0) {
      return;
    }

    const missingTemplateIds = templateFiles
      .map(({ data }) => data.id)
      .filter((id) => !templateSnapshotCache[id]);

    if (missingTemplateIds.length === 0) {
      return;
    }

    const timeout = window.setTimeout(async () => {
      const elements = document.querySelectorAll<HTMLElement>(
        "[data-template-snapshot-id]",
      );

      const nextSnapshots: Record<string, string> = {};

      for (const element of elements) {
        const templateId = element.dataset.templateSnapshotId;

        if (!templateId || templateSnapshotCache[templateId]) {
          continue;
        }

        try {
          const snapshot = await toPng(element, {
            cacheBust: true,
            pixelRatio: 0.5,
          });

          templateSnapshotCache[templateId] = snapshot;

          nextSnapshots[templateId] = snapshot;
          setTemplateSnapshots((current) => ({
            ...current,
            [templateId]: snapshot,
          }));
        } catch {
          continue;
        }
      }

      if (Object.keys(nextSnapshots).length === 0) {
        return;
      }

      setTemplateSnapshots((current) => ({
        ...current,
        ...nextSnapshots,
      }));
    }, 0);

    return () => {
      window.clearTimeout(timeout);
    };
  }, [templateFiles]);

  return (
    <>
      <div
        style={{
          position: "fixed",
          left: -10000,
          top: 0,
          width: 960,
          pointerEvents: "none",
        }}
      >
        {templateFiles
          .filter(
            ({ data }) =>
              Array.isArray(data.components) && !templateSnapshots[data.id],
          )
          .map(({ name, data }) => {
            const firstComponents = [...data.components].sort(
              (a, b) => a.order - b.order,
            );

            return (
              <div
                key={name}
                data-template-snapshot-id={data.id}
                style={{
                  width: 960,
                  height: 1600,
                  overflow: "hidden",
                  background: "#fff",
                }}
              >
                <TemplateCanvasPreviewCard components={firstComponents} />
              </div>
            );
          })}
      </div>

      <div className="d-flex flex-column justify-content-center align-items-center gap-3">
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(140px, 1fr))",
            gap: 8,
            width: "100%",
          }}
        >
          {templateFiles.length > 0 ? (
            templateFiles
              .filter(({ data }) => Array.isArray(data.components))
              .map(({ name, data }) => (
                <div key={name} style={{ minWidth: 0 }}>
                  <TemplatePreviewCard
                    template={data}
                    snapshot={templateSnapshots[data.id]}
                    selected={selectedTemplateId === data.id}
                    onSelect={() =>
                      setSelectedTemplateId(
                        selectedTemplateId === data.id ? null : data.id,
                      )
                    }
                  />
                </div>
              ))
          ) : (
            <div
              className="text-secondary text-center"
              style={{
                padding: "24px 12px",
                fontSize: 13,
              }}
            >
              템플릿이 없습니다.
            </div>
          )}
        </div>
      </div>
    </>
  );
}

export default memo(TemplatePreviewListPanel);
