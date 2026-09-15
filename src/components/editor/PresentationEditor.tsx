import type { EditorConfig } from "./registry/componentRegistry";
import { EditorConfigProvider } from "../../context/EditorConfigContext";
import PresentationContent from "./PresentationContent";

function PresentationEditor({ config }: { config: EditorConfig }) {
  return (
    <EditorConfigProvider config={config}>
      <PresentationContent />
    </EditorConfigProvider>
  );
}

export default PresentationEditor;
