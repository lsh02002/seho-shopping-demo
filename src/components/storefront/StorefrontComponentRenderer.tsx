import type { LayoutComponent } from "../../types/types";
import { useEditorConfig } from "../../context/usehooks";
type Props = {
  components: LayoutComponent[];
};

export function StorefrontComponentRenderer({ components }: Props) {
  const { components: componentRegistry } = useEditorConfig();

  const sortedComponents = [...components].sort((a, b) => a.order - b.order);

  return (
    <>
      {sortedComponents.map((component) => {
        const definition = componentRegistry[component.type];

        if (!definition?.canvas) {
          console.warn(
            `렌더러가 등록되지 않은 컴포넌트입니다: ${component.type}`,
          );

          return null;
        }

        return <div key={component.id}>{definition.canvas(component)}</div>;
      })}
    </>
  );
}
