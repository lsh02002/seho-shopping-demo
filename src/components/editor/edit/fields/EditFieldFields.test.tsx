import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { ComponentField } from "../../registry/componentRegistry";
import EditFieldFields from "./EditFieldFields";

vi.mock("../../utils/quillEditor", () => ({
  default: ({
    data,
    setData,
    placeholder,
  }: {
    data: string;
    setData: (value: string) => void;
    placeholder?: string;
  }) => (
    <div
      data-testid="quill-editor"
      data-value={data}
      data-placeholder={placeholder ?? ""}
    >
      <button type="button" onClick={() => setData("<p>변경된 내용</p>")}>
        change-quill
      </button>
    </div>
  ),
}));

vi.mock("../../utils/codeEditor", () => ({
  default: ({
    data,
    setData,
    language,
    placeholder,
  }: {
    data: string;
    setData: (value: string) => void;
    language: string;
    placeholder?: string;
  }) => (
    <div
      data-testid="code-editor"
      data-value={data}
      data-language={language}
      data-placeholder={placeholder ?? ""}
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

const renderField = (field: ComponentField, value: unknown) => {
  const onChange = vi.fn();
  render(
    <EditFieldFields
      name="test"
      field={field}
      value={value}
      onChange={onChange}
    />,
  );
  return {
    onChange,
  };
};

describe("EditFieldFields", () => {
  describe("text", () => {
    const field = {
      type: "text",
      label: "제목",
      placeholder: "제목 입력",
    } as ComponentField;

    it("text input을 렌더링한다", () => {
      renderField(field, "안녕하세요");
      const input = screen.getByLabelText("제목");
      expect(input).toHaveAttribute("type", "text");
      expect(input).toHaveValue("안녕하세요");
      expect(input).toHaveAttribute("placeholder", "제목 입력");
    });

    it("문자열이 아니면 빈 값을 사용한다", () => {
      renderField(field, 123);
      expect(screen.getByLabelText("제목")).toHaveValue("");
    });

    it("값 변경을 전달한다", () => {
      const { onChange } = renderField(field, "기존");
      fireEvent.change(screen.getByLabelText("제목"), {
        target: {
          value: "변경",
        },
      });
      expect(onChange).toHaveBeenCalledWith("변경");
    });
  });

  describe("textarea", () => {
    const field = {
      type: "textarea",
      label: "내용",
      placeholder: "내용 입력",
    } as ComponentField;

    it("textarea를 렌더링한다", () => {
      renderField(field, "본문");
      const textarea = screen.getByLabelText("내용");
      expect(textarea.tagName).toBe("TEXTAREA");
      expect(textarea).toHaveValue("본문");
      expect(textarea).toHaveAttribute("rows", "5");
    });

    it("문자열이 아니면 빈 값을 사용한다", () => {
      renderField(field, null);
      expect(screen.getByLabelText("내용")).toHaveValue("");
    });

    it("값 변경을 전달한다", () => {
      const { onChange } = renderField(field, "본문");
      fireEvent.change(screen.getByLabelText("내용"), {
        target: {
          value: "변경된 본문",
        },
      });
      expect(onChange).toHaveBeenCalledWith("변경된 본문");
    });
  });

  describe("number", () => {
    const field = {
      type: "number",
      label: "크기",
      min: 0,
      max: 100,
    } as ComponentField;

    it("number input을 렌더링한다", () => {
      renderField(field, 20);
      const input = screen.getByLabelText("크기");
      expect(input).toHaveAttribute("type", "number");
      expect(input).toHaveValue(20);
      expect(input).toHaveAttribute("min", "0");
      expect(input).toHaveAttribute("max", "100");
    });

    it("숫자가 아니면 빈 값을 사용한다", () => {
      renderField(field, "20");
      expect(screen.getByLabelText("크기")).toHaveValue(null);
    });

    it("변경 값을 숫자로 전달한다", () => {
      const { onChange } = renderField(field, 20);
      fireEvent.change(screen.getByLabelText("크기"), {
        target: {
          value: "35",
        },
      });
      expect(onChange).toHaveBeenCalledWith(35);
    });

    it("빈 값을 입력하면 0을 전달한다", () => {
      const { onChange } = renderField(field, 20);
      fireEvent.change(screen.getByLabelText("크기"), {
        target: {
          value: "",
        },
      });
      expect(onChange).toHaveBeenCalledWith(0);
    });
  });

  describe("select", () => {
    const field = {
      type: "select",
      label: "정렬",
      options: [
        {
          label: "왼쪽",
          value: "flex-start",
        },
        {
          label: "가운데",
          value: "center",
        },
        {
          label: "끝",
          value: "flex-end",
        },
      ],
    } as ComponentField;

    it("현재 값을 선택한다", () => {
      renderField(field, "center");
      expect(screen.getByLabelText("정렬")).toHaveValue("center");
    });

    it("옵션을 렌더링한다", () => {
      renderField(field, "center");
      expect(screen.getAllByRole("option")).toHaveLength(3);
      expect(
        screen.getByRole("option", {
          name: "왼쪽",
        }),
      ).toHaveValue("flex-start");
    });

    it("선택한 원래 option value를 전달한다", () => {
      const numberField = {
        type: "select",
        label: "크기",
        options: [
          {
            label: "하나",
            value: 1,
          },
          {
            label: "둘",
            value: 2,
          },
        ],
      } as ComponentField;
      const { onChange } = renderField(numberField, 1);
      fireEvent.change(screen.getByLabelText("크기"), {
        target: {
          value: "2",
        },
      });
      expect(onChange).toHaveBeenCalledWith(2);
    });
  });

  describe("checkbox", () => {
    const field = {
      type: "checkbox",
      label: "활성화",
    } as ComponentField;

    it("truthy 값이면 체크된다", () => {
      renderField(field, true);
      expect(
        screen.getByRole("checkbox", {
          name: "활성화",
        }),
      ).toBeChecked();
    });

    it("falsy 값이면 체크되지 않는다", () => {
      renderField(field, false);
      expect(
        screen.getByRole("checkbox", {
          name: "활성화",
        }),
      ).not.toBeChecked();
    });

    it("checked 값을 전달한다", () => {
      const { onChange } = renderField(field, false);
      fireEvent.click(
        screen.getByRole("checkbox", {
          name: "활성화",
        }),
      );
      expect(onChange).toHaveBeenCalledWith(true);
    });
  });

  describe("radio", () => {
    const field = {
      type: "radio",
      label: "방향",
      options: [
        {
          label: "가로",
          value: "row",
        },
        {
          label: "세로",
          value: "column",
        },
      ],
    } as ComponentField;

    it("radio 옵션을 렌더링한다", () => {
      renderField(field, "row");
      expect(screen.getAllByRole("radio")).toHaveLength(2);
    });

    it("현재 값과 같은 radio를 체크한다", () => {
      renderField(field, "row");
      expect(
        screen.getByRole("radio", {
          name: "가로",
        }),
      ).toBeChecked();
      expect(
        screen.getByRole("radio", {
          name: "세로",
        }),
      ).not.toBeChecked();
    });

    it("선택한 option value를 전달한다", () => {
      const { onChange } = renderField(field, "row");
      fireEvent.click(
        screen.getByRole("radio", {
          name: "세로",
        }),
      );
      expect(onChange).toHaveBeenCalledWith("column");
    });
  });

  describe("quill", () => {
    const field = {
      type: "quill",
      label: "본문",
      placeholder: "본문 입력",
    } as ComponentField;

    it("QuillEditor에 값을 전달한다", () => {
      renderField(field, "<p>안녕</p>");
      const editor = screen.getByTestId("quill-editor");
      expect(editor).toHaveAttribute("data-value", "<p>안녕</p>");
      expect(editor).toHaveAttribute("data-placeholder", "본문 입력");
    });

    it("문자열이 아니면 빈 값을 전달한다", () => {
      renderField(field, 123);
      expect(screen.getByTestId("quill-editor")).toHaveAttribute(
        "data-value",
        "",
      );
    });

    it("QuillEditor 변경을 전달한다", () => {
      const { onChange } = renderField(field, "");
      fireEvent.click(
        screen.getByRole("button", {
          name: "change-quill",
        }),
      );
      expect(onChange).toHaveBeenCalledWith("<p>변경된 내용</p>");
    });
  });

  describe("code", () => {
    const field = {
      type: "code",
      label: "코드",
      language: "javascript",
      placeholder: "코드 입력",
    } as ComponentField;

    it("CodeEditor에 값을 전달한다", () => {
      renderField(field, "console.log(1);");
      const editor = screen.getByTestId("code-editor");
      expect(editor).toHaveAttribute("data-value", "console.log(1);");
      expect(editor).toHaveAttribute("data-language", "javascript");
      expect(editor).toHaveAttribute("data-placeholder", "코드 입력");
    });

    it("문자열이 아니면 빈 값을 전달한다", () => {
      renderField(field, null);
      expect(screen.getByTestId("code-editor")).toHaveAttribute(
        "data-value",
        "",
      );
    });

    it("CodeEditor 변경을 전달한다", () => {
      const { onChange } = renderField(field, "");
      fireEvent.click(
        screen.getByRole("button", {
          name: "change-code",
        }),
      );
      expect(onChange).toHaveBeenCalledWith("const changed = true;");
    });
  });

  describe("color", () => {
    const field = {
      type: "color",
      label: "배경색",
    } as ComponentField;

    it("유효한 hex 색상을 color input에 표시한다", () => {
      const { container } = render(
        <EditFieldFields
          name="color"
          field={field}
          value="#ff0000"
          onChange={vi.fn()}
        />,
      );
      expect(container.querySelector('input[type="color"]')).toHaveValue(
        "#ff0000",
      );
    });

    it("유효하지 않은 색상이면 color input은 검정색을 사용한다", () => {
      const { container } = render(
        <EditFieldFields
          name="color"
          field={field}
          value="red"
          onChange={vi.fn()}
        />,
      );
      expect(container.querySelector('input[type="color"]')).toHaveValue(
        "#000000",
      );
    });

    it("text input에는 원래 값을 표시한다", () => {
      renderField(field, "red");
      expect(screen.getByPlaceholderText("#000000")).toHaveValue("red");
    });

    it("첫 색상 변경은 history를 기록한다", () => {
      const { container } = render(
        <EditFieldFields
          name="color"
          field={field}
          value="#ff0000"
          onChange={onChange}
        />,
      );
      function onChange(value: unknown, recordHistory?: boolean) {
        mockChange(value, recordHistory);
      }
      const mockChange = vi.fn();
      const colorInput = container.querySelector(
        'input[type="color"]',
      ) as HTMLInputElement;
      fireEvent.change(colorInput, {
        target: {
          value: "#00ff00",
        },
      });
      expect(mockChange).toHaveBeenCalledWith("#00ff00", true);
    });

    it("연속 색상 변경은 첫 변경만 history를 기록한다", () => {
      const onChange = vi.fn();
      const { container } = render(
        <EditFieldFields
          name="color"
          field={field}
          value="#ff0000"
          onChange={onChange}
        />,
      );
      const colorInput = container.querySelector(
        'input[type="color"]',
      ) as HTMLInputElement;
      fireEvent.change(colorInput, {
        target: {
          value: "#00ff00",
        },
      });
      fireEvent.change(colorInput, {
        target: {
          value: "#0000ff",
        },
      });
      expect(onChange).toHaveBeenNthCalledWith(1, "#00ff00", true);
      expect(onChange).toHaveBeenNthCalledWith(2, "#0000ff", false);
    });

    it("blur 후 다음 변경은 다시 history를 기록한다", () => {
      const onChange = vi.fn();
      const { container } = render(
        <EditFieldFields
          name="color"
          field={field}
          value="#ff0000"
          onChange={onChange}
        />,
      );
      const colorInput = container.querySelector(
        'input[type="color"]',
      ) as HTMLInputElement;
      fireEvent.change(colorInput, {
        target: {
          value: "#00ff00",
        },
      });
      fireEvent.blur(colorInput);
      fireEvent.change(colorInput, {
        target: {
          value: "#0000ff",
        },
      });
      expect(onChange).toHaveBeenNthCalledWith(1, "#00ff00", true);
      expect(onChange).toHaveBeenNthCalledWith(2, "#0000ff", true);
    });

    it("color와 text input이 같은 editing 상태를 공유한다", () => {
      const onChange = vi.fn();
      const { container } = render(
        <EditFieldFields
          name="color"
          field={field}
          value="#ff0000"
          onChange={onChange}
        />,
      );
      const colorInput = container.querySelector(
        'input[type="color"]',
      ) as HTMLInputElement;
      const textInput = screen.getByPlaceholderText("#000000");
      fireEvent.change(colorInput, {
        target: {
          value: "#00ff00",
        },
      });
      fireEvent.change(textInput, {
        target: {
          value: "#123456",
        },
      });
      expect(onChange).toHaveBeenNthCalledWith(1, "#00ff00", true);
      expect(onChange).toHaveBeenNthCalledWith(2, "#123456", false);
    });

    it("text input blur 후 다음 변경은 다시 history를 기록한다", () => {
      const onChange = vi.fn();
      render(
        <EditFieldFields
          name="color"
          field={field}
          value="#ff0000"
          onChange={onChange}
        />,
      );
      const textInput = screen.getByPlaceholderText("#000000");
      fireEvent.change(textInput, {
        target: {
          value: "#111111",
        },
      });
      fireEvent.change(textInput, {
        target: {
          value: "#222222",
        },
      });
      fireEvent.blur(textInput);
      fireEvent.change(textInput, {
        target: {
          value: "#333333",
        },
      });
      expect(onChange).toHaveBeenNthCalledWith(1, "#111111", true);
      expect(onChange).toHaveBeenNthCalledWith(2, "#222222", false);
      expect(onChange).toHaveBeenNthCalledWith(3, "#333333", true);
    });
  });
});
