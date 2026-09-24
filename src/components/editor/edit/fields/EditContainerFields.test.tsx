import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import EditContainerFields from "./EditContainerFields";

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

      <button type="button" onClick={() => onChange("변경된 컨테이너")}>
        change-name
      </button>
    </div>
  ),
}));

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

const createProps = () => ({
  componentName: "메인 컨테이너",
  direction: "row" as const,
  gap: 16,
  justifyContent: "space-between" as const,
  alignItems: "center" as const,
  maxWidth: 1200,
  onComponentNameChange: vi.fn(),
  onDirectionChange: vi.fn(),
  onGapChange: vi.fn(),
  onJustifyContentChange: vi.fn(),
  onAlignItemsChange: vi.fn(),
  onMaxWidthChange: vi.fn(),
});

describe("EditContainerFields", () => {
  it("componentName을 전달한다", () => {
    const props = createProps();
    render(<EditContainerFields {...props} />);
    expect(screen.getByTestId("component-name-value")).toHaveTextContent(
      "메인 컨테이너",
    );
  });

  it("컴포넌트 이름 변경을 전달한다", () => {
    const props = createProps();
    render(<EditContainerFields {...props} />);
    fireEvent.click(
      screen.getByRole("button", {
        name: "change-name",
      }),
    );
    expect(props.onComponentNameChange).toHaveBeenCalledWith("변경된 컨테이너");
  });

  it("세로와 가로 방향을 렌더링한다", () => {
    const props = createProps();
    render(<EditContainerFields {...props} />);
    expect(
      screen.getByRole("radio", {
        name: "세로",
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("radio", {
        name: "가로",
      }),
    ).toBeInTheDocument();
  });

  it("row이면 가로 방향이 선택된다", () => {
    const props = createProps();
    render(<EditContainerFields {...props} />);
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

  it("column이면 세로 방향이 선택된다", () => {
    const props = {
      ...createProps(),
      direction: "column" as const,
    };
    render(<EditContainerFields {...props} />);
    expect(
      screen.getByRole("radio", {
        name: "세로",
      }),
    ).toBeChecked();
    expect(
      screen.getByRole("radio", {
        name: "가로",
      }),
    ).not.toBeChecked();
  });

  it("세로를 선택하면 onDirectionChange를 호출한다", () => {
    const props = createProps();
    render(<EditContainerFields {...props} />);
    fireEvent.click(
      screen.getByRole("radio", {
        name: "세로",
      }),
    );
    expect(props.onDirectionChange).toHaveBeenCalledWith("column");
  });

  it("가로를 선택하면 onDirectionChange를 호출한다", () => {
    const props = {
      ...createProps(),
      direction: "column" as const,
    };
    render(<EditContainerFields {...props} />);
    fireEvent.click(
      screen.getByRole("radio", {
        name: "가로",
      }),
    );
    expect(props.onDirectionChange).toHaveBeenCalledWith("row");
  });

  it("gap 값을 표시한다", () => {
    const props = createProps();
    render(<EditContainerFields {...props} />);
    expect(screen.getByDisplayValue("16")).toHaveAttribute("type", "number");
  });

  it("gap을 변경하면 숫자로 전달한다", () => {
    const props = createProps();
    render(<EditContainerFields {...props} />);
    fireEvent.change(screen.getByDisplayValue("16"), {
      target: {
        value: "32",
      },
    });
    expect(props.onGapChange).toHaveBeenCalledWith(32);
  });

  it("gap에 음수를 입력하면 0으로 제한한다", () => {
    const props = createProps();
    render(<EditContainerFields {...props} />);
    fireEvent.change(screen.getByDisplayValue("16"), {
      target: {
        value: "-20",
      },
    });
    expect(props.onGapChange).toHaveBeenCalledWith(0);
  });

  it("gap을 비우면 0을 전달한다", () => {
    const props = createProps();
    render(<EditContainerFields {...props} />);
    fireEvent.change(screen.getByDisplayValue("16"), {
      target: {
        value: "",
      },
    });
    expect(props.onGapChange).toHaveBeenCalledWith(0);
  });

  it("row이면 justifyContent label이 가로 정렬이다", () => {
    const props = createProps();
    render(<EditContainerFields {...props} />);
    expect(screen.getByText("가로 정렬")).toBeInTheDocument();
    expect(screen.getByText("세로 정렬")).toBeInTheDocument();
  });

  it("justifyContent 값을 표시한다", () => {
    const props = createProps();
    render(<EditContainerFields {...props} />);
    const selects = screen.getAllByRole("combobox");
    expect(selects[0]).toHaveValue("space-between");
  });

  it("justifyContent를 변경한다", () => {
    const props = createProps();
    render(<EditContainerFields {...props} />);
    const selects = screen.getAllByRole("combobox");
    fireEvent.change(selects[0], {
      target: {
        value: "center",
      },
    });
    expect(props.onJustifyContentChange).toHaveBeenCalledWith("center");
  });

  it("alignItems 값을 표시한다", () => {
    const props = createProps();
    render(<EditContainerFields {...props} />);
    const selects = screen.getAllByRole("combobox");
    expect(selects[1]).toHaveValue("center");
  });

  it("alignItems를 변경한다", () => {
    const props = createProps();
    render(<EditContainerFields {...props} />);
    const selects = screen.getAllByRole("combobox");
    fireEvent.change(selects[1], {
      target: {
        value: "flex-end",
      },
    });
    expect(props.onAlignItemsChange).toHaveBeenCalledWith("flex-end");
  });

  it("justifyContent 옵션을 렌더링한다", () => {
    const props = createProps();
    render(<EditContainerFields {...props} />);
    const selects = screen.getAllByRole("combobox");
    const options = selects[0].querySelectorAll("option");
    expect(options).toHaveLength(4);
    expect(options[0]).toHaveValue("flex-start");
    expect(options[1]).toHaveValue("center");
    expect(options[2]).toHaveValue("flex-end");
    expect(options[3]).toHaveValue("space-between");
  });

  it("alignItems 옵션을 렌더링한다", () => {
    const props = createProps();
    render(<EditContainerFields {...props} />);
    const selects = screen.getAllByRole("combobox");
    const options = selects[1].querySelectorAll("option");
    expect(options).toHaveLength(4);
    expect(options[0]).toHaveValue("stretch");
    expect(options[1]).toHaveValue("flex-start");
    expect(options[2]).toHaveValue("center");
    expect(options[3]).toHaveValue("flex-end");
  });

  it("maxWidth 값을 표시한다", () => {
    const props = createProps();
    render(<EditContainerFields {...props} />);
    expect(screen.getByDisplayValue("1200")).toHaveValue(1200);
  });

  it("maxWidth를 변경하면 숫자로 전달한다", () => {
    const props = createProps();
    render(<EditContainerFields {...props} />);
    fireEvent.change(screen.getByDisplayValue("1200"), {
      target: {
        value: "960",
      },
    });
    expect(props.onMaxWidthChange).toHaveBeenCalledWith(960);
  });

  it("maxWidth에 음수를 입력하면 0으로 제한한다", () => {
    const props = createProps();
    render(<EditContainerFields {...props} />);
    fireEvent.change(screen.getByDisplayValue("1200"), {
      target: {
        value: "-100",
      },
    });
    expect(props.onMaxWidthChange).toHaveBeenCalledWith(0);
  });

  it("maxWidth를 비우면 undefined를 전달한다", () => {
    const props = createProps();
    render(<EditContainerFields {...props} />);
    fireEvent.change(screen.getByDisplayValue("1200"), {
      target: {
        value: "",
      },
    });
    expect(props.onMaxWidthChange).toHaveBeenCalledWith(undefined);
  });

  it("maxWidth가 undefined이면 빈 값을 표시한다", () => {
    const props = {
      ...createProps(),
      maxWidth: undefined,
    };
    render(<EditContainerFields {...props} />);
    expect(screen.getByPlaceholderText("제한 없음")).toHaveValue(null);
  });

  it("maxWidth 제한 안내를 렌더링한다", () => {
    const props = createProps();
    render(<EditContainerFields {...props} />);
    expect(
      screen.getByText("비워두면 최대 너비 제한이 없습니다."),
    ).toBeInTheDocument();
  });

  it("gap과 maxWidth input에 min 0을 적용한다", () => {
    const props = createProps();
    render(<EditContainerFields {...props} />);
    expect(screen.getByDisplayValue("16")).toHaveAttribute("min", "0");
    expect(screen.getByDisplayValue("1200")).toHaveAttribute("min", "0");
  });

  it("gap input에 max 200을 적용한다", () => {
    const props = createProps();
    render(<EditContainerFields {...props} />);
    expect(screen.getByDisplayValue("16")).toHaveAttribute("max", "200");
  });
});
