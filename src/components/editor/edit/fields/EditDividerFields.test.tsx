import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import EditDividerFields from "./EditDividerFields";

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

      <button type="button" onClick={() => onChange("변경된 구분선")}>
        change-name
      </button>
    </div>
  ),
}));

vi.mock("./ApplyButton", () => ({
  default: ({ onClick }: { onClick: () => void }) => (
    <button type="button" onClick={onClick}>
      apply
    </button>
  ),
}));

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

const createProps = () => ({
  componentName: "메인 구분선",
  thickness: 3,
  color: "#ff0000",
  lineStyle: "solid" as const,
  onComponentNameChange: vi.fn(),
  onThicknessChange: vi.fn(),
  onColorChange: vi.fn(),
  onColorCommit: vi.fn(),
  onLineStyleChange: vi.fn(),
});

describe("EditDividerFields", () => {
  it("componentName을 전달한다", () => {
    const props = createProps();
    render(<EditDividerFields {...props} />);
    expect(screen.getByTestId("component-name-value")).toHaveTextContent(
      "메인 구분선",
    );
  });

  it("컴포넌트 이름 변경을 전달한다", () => {
    const props = createProps();
    render(<EditDividerFields {...props} />);
    fireEvent.click(
      screen.getByRole("button", {
        name: "change-name",
      }),
    );
    expect(props.onComponentNameChange).toHaveBeenCalledWith("변경된 구분선");
  });

  it("두께 값을 표시한다", () => {
    const props = createProps();
    render(<EditDividerFields {...props} />);
    expect(screen.getByDisplayValue("3")).toHaveAttribute("type", "number");
  });

  it("두께 input에 min과 max를 적용한다", () => {
    const props = createProps();
    render(<EditDividerFields {...props} />);
    const input = screen.getByDisplayValue("3");
    expect(input).toHaveAttribute("min", "1");
    expect(input).toHaveAttribute("max", "50");
  });

  it("두께를 변경하면 숫자로 전달한다", () => {
    const props = createProps();
    render(<EditDividerFields {...props} />);
    fireEvent.change(screen.getByDisplayValue("3"), {
      target: {
        value: "10",
      },
    });
    expect(props.onThicknessChange).toHaveBeenCalledWith(10);
  });

  it("두께에 1보다 작은 값을 입력하면 1을 전달한다", () => {
    const props = createProps();
    render(<EditDividerFields {...props} />);
    fireEvent.change(screen.getByDisplayValue("3"), {
      target: {
        value: "0",
      },
    });
    expect(props.onThicknessChange).toHaveBeenCalledWith(1);
  });

  it("두께에 음수를 입력하면 1을 전달한다", () => {
    const props = createProps();
    render(<EditDividerFields {...props} />);
    fireEvent.change(screen.getByDisplayValue("3"), {
      target: {
        value: "-20",
      },
    });
    expect(props.onThicknessChange).toHaveBeenCalledWith(1);
  });

  it("두께를 비우면 1을 전달한다", () => {
    const props = createProps();
    render(<EditDividerFields {...props} />);
    fireEvent.change(screen.getByDisplayValue("3"), {
      target: {
        value: "",
      },
    });
    expect(props.onThicknessChange).toHaveBeenCalledWith(1);
  });

  it("color input에 현재 색상을 표시한다", () => {
    const props = createProps();
    const { container } = render(<EditDividerFields {...props} />);
    const colorInput = container.querySelector('input[type="color"]');
    expect(colorInput).toHaveValue("#ff0000");
  });

  it("색상 text input에 현재 색상을 표시한다", () => {
    const props = createProps();
    const { container } = render(<EditDividerFields {...props} />);
    const textInput = container.querySelector('input[type="text"]');
    expect(textInput).toHaveValue("#ff0000");
  });

  it("color input 변경 시 onColorChange를 호출한다", () => {
    const props = createProps();
    const { container } = render(<EditDividerFields {...props} />);
    const colorInput = container.querySelector(
      'input[type="color"]',
    ) as HTMLInputElement;
    fireEvent.change(colorInput, {
      target: {
        value: "#00ff00",
      },
    });
    expect(props.onColorChange).toHaveBeenCalledTimes(1);
    expect(props.onColorChange).toHaveBeenCalledWith("#00ff00");
  });

  it("색상 text input 변경 시 onColorChange를 호출한다", () => {
    const props = createProps();
    const { container } = render(<EditDividerFields {...props} />);
    const textInput = container.querySelector(
      'input[type="text"]',
    ) as HTMLInputElement;
    fireEvent.change(textInput, {
      target: {
        value: "#123456",
      },
    });
    expect(props.onColorChange).toHaveBeenCalledTimes(1);
    expect(props.onColorChange).toHaveBeenCalledWith("#123456");
  });

  it("ApplyButton 클릭 시 onColorCommit을 호출한다", () => {
    const props = createProps();
    render(<EditDividerFields {...props} />);
    fireEvent.click(
      screen.getByRole("button", {
        name: "apply",
      }),
    );
    expect(props.onColorCommit).toHaveBeenCalledTimes(1);
  });

  it("현재 선 스타일을 표시한다", () => {
    const props = {
      ...createProps(),
      lineStyle: "dashed" as const,
    };
    render(<EditDividerFields {...props} />);
    expect(screen.getByRole("combobox")).toHaveValue("dashed");
  });

  it("선 스타일 옵션을 모두 렌더링한다", () => {
    const props = createProps();
    render(<EditDividerFields {...props} />);
    const options = screen.getAllByRole("option");
    expect(options).toHaveLength(3);
    expect(
      screen.getByRole("option", {
        name: "실선",
      }),
    ).toHaveValue("solid");
    expect(
      screen.getByRole("option", {
        name: "대시",
      }),
    ).toHaveValue("dashed");
    expect(
      screen.getByRole("option", {
        name: "점선",
      }),
    ).toHaveValue("dotted");
  });

  it.each(["solid", "dashed", "dotted"] as const)(
    "%s 스타일로 변경할 수 있다",
    (lineStyle) => {
      const props = createProps();
      render(<EditDividerFields {...props} />);
      fireEvent.change(screen.getByRole("combobox"), {
        target: {
          value: lineStyle,
        },
      });
      expect(props.onLineStyleChange).toHaveBeenCalledWith(lineStyle);
    },
  );

  it("미리보기 label을 렌더링한다", () => {
    const props = createProps();
    render(<EditDividerFields {...props} />);
    expect(screen.getByText("미리보기")).toBeInTheDocument();
  });

  it("미리보기에 두께, 스타일, 색상을 적용한다", () => {
    const props = {
      ...createProps(),
      thickness: 5,
      lineStyle: "dashed" as const,
      color: "#ff0000",
    };
    const { container } = render(<EditDividerFields {...props} />);
    const preview = Array.from(container.querySelectorAll("div")).find(
      (element) => element.style.borderTopWidth === "5px",
    );
    expect(preview).toBeDefined();
    expect(preview?.style.borderTopWidth).toBe("5px");
    expect(preview?.style.borderTopStyle).toBe("dashed");
    expect(preview?.style.borderTopColor).toBe("rgb(255, 0, 0)");
  });
});
