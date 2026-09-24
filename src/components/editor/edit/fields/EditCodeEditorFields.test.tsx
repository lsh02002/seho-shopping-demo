import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { CodeLanguage } from "../../../../types/types";
import EditCodeEditorFields from "./EditCodeEditorFields";

vi.mock("./EditComponentNameField", () => ({
  default: ({
    value,
    onChange,
  }: {
    value: string;
    onChange: (value: string) => void;
  }) => (
    <div>
      <span data-testid="component-name-value">{value}</span>

      <button type="button" onClick={() => onChange("변경된 코드 에디터")}>
        change-name
      </button>
    </div>
  ),
}));

vi.mock("../../utils/codeEditor", () => ({
  default: ({
    data,
    setData,
    language,
    height,
  }: {
    data: string;
    setData: (value: string) => void;
    language: CodeLanguage;
    height: string;
  }) => (
    <div
      data-testid="code-editor"
      data-value={data}
      data-language={language}
      data-height={height}
    >
      <button type="button" onClick={() => setData("const changed = true;")}>
        change-code
      </button>
    </div>
  ),
}));

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

const createProps = (language: CodeLanguage = "javascript") => ({
  componentName: "메인 코드",
  value: "console.log('hello');",
  language,
  onComponentNameChange: vi.fn(),
  onValueChange: vi.fn(),
  onLanguageChange: vi.fn(),
});

describe("EditCodeEditorFields", () => {
  it("EditComponentNameField에 componentName을 전달한다", () => {
    const props = createProps();
    render(<EditCodeEditorFields {...props} />);
    expect(screen.getByTestId("component-name-value")).toHaveTextContent(
      "메인 코드",
    );
  });

  it("컴포넌트 이름 변경 시 onComponentNameChange를 호출한다", () => {
    const props = createProps();
    render(<EditCodeEditorFields {...props} />);
    fireEvent.click(
      screen.getByRole("button", {
        name: "change-name",
      }),
    );
    expect(props.onComponentNameChange).toHaveBeenCalledTimes(1);
    expect(props.onComponentNameChange).toHaveBeenCalledWith(
      "변경된 코드 에디터",
    );
  });

  it("Language label을 렌더링한다", () => {
    const props = createProps();
    render(<EditCodeEditorFields {...props} />);
    expect(screen.getByText("Language")).toBeInTheDocument();
  });

  it("언어 select를 렌더링한다", () => {
    const props = createProps();
    render(<EditCodeEditorFields {...props} />);
    expect(screen.getByRole("combobox")).toBeInTheDocument();
  });

  it("현재 language를 선택한다", () => {
    const props = createProps("typescript");
    render(<EditCodeEditorFields {...props} />);
    expect(screen.getByRole("combobox")).toHaveValue("typescript");
  });

  it("지원하는 언어 옵션을 모두 렌더링한다", () => {
    const props = createProps();
    render(<EditCodeEditorFields {...props} />);
    const options = screen.getAllByRole("option");
    expect(options).toHaveLength(5);
    expect(
      screen.getByRole("option", {
        name: "JavaScript",
      }),
    ).toHaveValue("javascript");
    expect(
      screen.getByRole("option", {
        name: "TypeScript",
      }),
    ).toHaveValue("typescript");
    expect(
      screen.getByRole("option", {
        name: "HTML",
      }),
    ).toHaveValue("html");
    expect(
      screen.getByRole("option", {
        name: "CSS",
      }),
    ).toHaveValue("css");
    expect(
      screen.getByRole("option", {
        name: "JSON",
      }),
    ).toHaveValue("json");
  });

  it("언어를 변경하면 onLanguageChange를 호출한다", () => {
    const props = createProps();
    render(<EditCodeEditorFields {...props} />);
    fireEvent.change(screen.getByRole("combobox"), {
      target: {
        value: "typescript",
      },
    });
    expect(props.onLanguageChange).toHaveBeenCalledTimes(1);
    expect(props.onLanguageChange).toHaveBeenCalledWith("typescript");
  });

  it.each(["javascript", "typescript", "html", "css", "json"] as const)(
    "%s 언어를 선택할 수 있다",
    (language) => {
      const props = createProps();
      render(<EditCodeEditorFields {...props} />);
      fireEvent.change(screen.getByRole("combobox"), {
        target: {
          value: language,
        },
      });
      expect(props.onLanguageChange).toHaveBeenCalledWith(language);
    },
  );

  it("Code label을 렌더링한다", () => {
    const props = createProps();
    render(<EditCodeEditorFields {...props} />);
    expect(screen.getByText("Code")).toBeInTheDocument();
  });

  it("CodeEditor에 value를 data로 전달한다", () => {
    const props = createProps();
    render(<EditCodeEditorFields {...props} />);
    expect(screen.getByTestId("code-editor")).toHaveAttribute(
      "data-value",
      "console.log('hello');",
    );
  });

  it("CodeEditor에 language를 전달한다", () => {
    const props = createProps("css");
    render(<EditCodeEditorFields {...props} />);
    expect(screen.getByTestId("code-editor")).toHaveAttribute(
      "data-language",
      "css",
    );
  });

  it("CodeEditor 높이를 320px로 전달한다", () => {
    const props = createProps();
    render(<EditCodeEditorFields {...props} />);
    expect(screen.getByTestId("code-editor")).toHaveAttribute(
      "data-height",
      "320px",
    );
  });

  it("CodeEditor에서 코드를 변경하면 onValueChange를 호출한다", () => {
    const props = createProps();
    render(<EditCodeEditorFields {...props} />);
    fireEvent.click(
      screen.getByRole("button", {
        name: "change-code",
      }),
    );
    expect(props.onValueChange).toHaveBeenCalledTimes(1);
    expect(props.onValueChange).toHaveBeenCalledWith("const changed = true;");
  });

  it("빈 코드도 CodeEditor에 그대로 전달한다", () => {
    const props = {
      ...createProps(),
      value: "",
    };
    render(<EditCodeEditorFields {...props} />);
    expect(screen.getByTestId("code-editor")).toHaveAttribute("data-value", "");
  });
});
