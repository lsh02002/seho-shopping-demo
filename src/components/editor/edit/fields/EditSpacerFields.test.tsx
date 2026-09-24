import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import EditSpacerFields from "./EditSpacerFields";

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

      <button type="button" onClick={() => onChange("변경된 Spacer")}>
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
  componentName: "여백",
  height: 100,
  onComponentNameChange: vi.fn(),
  onHeightChange: vi.fn(),
});

describe("EditSpacerFields", () => {
  it("componentName을 전달한다", () => {
    const props = createProps();
    render(<EditSpacerFields {...props} />);
    expect(screen.getByTestId("component-name-value")).toHaveTextContent(
      "여백",
    );
  });

  it("컴포넌트 이름 변경을 전달한다", () => {
    const props = createProps();
    render(<EditSpacerFields {...props} />);
    fireEvent.click(
      screen.getByRole("button", {
        name: "change-name",
      }),
    );
    expect(props.onComponentNameChange).toHaveBeenCalledWith("변경된 Spacer");
  });

  it("높이 label을 렌더링한다", () => {
    const props = createProps();
    render(<EditSpacerFields {...props} />);
    expect(screen.getByText("높이")).toBeInTheDocument();
  });

  it("현재 높이를 표시한다", () => {
    const props = createProps();
    render(<EditSpacerFields {...props} />);
    expect(screen.getByRole("spinbutton")).toHaveValue(100);
  });

  it("높이 input 속성을 설정한다", () => {
    const props = createProps();
    render(<EditSpacerFields {...props} />);
    const input = screen.getByRole("spinbutton");
    expect(input).toHaveAttribute("type", "number");
    expect(input).toHaveAttribute("min", "1");
    expect(input).toHaveAttribute("max", "1000");
    expect(input).toHaveClass("form-control");
  });

  it("높이를 변경한다", () => {
    const props = createProps();
    render(<EditSpacerFields {...props} />);
    fireEvent.change(screen.getByRole("spinbutton"), {
      target: {
        value: "250",
      },
    });
    expect(props.onHeightChange).toHaveBeenCalledWith(250);
  });

  it("높이가 1보다 작으면 1로 제한한다", () => {
    const props = createProps();
    render(<EditSpacerFields {...props} />);
    fireEvent.change(screen.getByRole("spinbutton"), {
      target: {
        value: "0",
      },
    });
    expect(props.onHeightChange).toHaveBeenCalledWith(1);
  });

  it("음수 높이는 1로 제한한다", () => {
    const props = createProps();
    render(<EditSpacerFields {...props} />);
    fireEvent.change(screen.getByRole("spinbutton"), {
      target: {
        value: "-100",
      },
    });
    expect(props.onHeightChange).toHaveBeenCalledWith(1);
  });

  it("높이를 비우면 1을 전달한다", () => {
    const props = createProps();
    render(<EditSpacerFields {...props} />);
    fireEvent.change(screen.getByRole("spinbutton"), {
      target: {
        value: "",
      },
    });
    expect(props.onHeightChange).toHaveBeenCalledWith(1);
  });

  it("1000보다 큰 값도 그대로 전달한다", () => {
    const props = createProps();
    render(<EditSpacerFields {...props} />);
    fireEvent.change(screen.getByRole("spinbutton"), {
      target: {
        value: "1500",
      },
    });
    expect(props.onHeightChange).toHaveBeenCalledWith(1500);
  });

  it("px 단위를 렌더링한다", () => {
    const props = createProps();
    render(<EditSpacerFields {...props} />);
    expect(screen.getByText("px")).toBeInTheDocument();
  });

  it("미리보기 label을 렌더링한다", () => {
    const props = createProps();
    render(<EditSpacerFields {...props} />);
    expect(screen.getByText("미리보기")).toBeInTheDocument();
  });

  it("미리보기에 실제 높이 값을 표시한다", () => {
    const props = {
      ...createProps(),
      height: 120,
    };
    render(<EditSpacerFields {...props} />);
    expect(screen.getByText("120px")).toBeInTheDocument();
  });

  it("높이가 24보다 작으면 미리보기 높이는 24px이다", () => {
    const props = {
      ...createProps(),
      height: 10,
    };
    render(<EditSpacerFields {...props} />);
    const preview = screen.getByText("10px");
    expect(preview).toHaveStyle({
      height: "24px",
    });
  });

  it("높이가 24이면 미리보기 높이는 24px이다", () => {
    const props = {
      ...createProps(),
      height: 24,
    };
    render(<EditSpacerFields {...props} />);
    expect(screen.getByText("24px")).toHaveStyle({
      height: "24px",
    });
  });

  it("높이가 24와 200 사이면 실제 높이를 사용한다", () => {
    const props = {
      ...createProps(),
      height: 150,
    };
    render(<EditSpacerFields {...props} />);
    expect(screen.getByText("150px")).toHaveStyle({
      height: "150px",
    });
  });

  it("높이가 200이면 미리보기 높이는 200px이다", () => {
    const props = {
      ...createProps(),
      height: 200,
    };
    render(<EditSpacerFields {...props} />);
    expect(screen.getByText("200px")).toHaveStyle({
      height: "200px",
    });
  });

  it("높이가 200보다 크면 미리보기 높이는 200px이다", () => {
    const props = {
      ...createProps(),
      height: 500,
    };
    render(<EditSpacerFields {...props} />);
    const preview = screen.getByText("500px");
    expect(preview).toHaveStyle({
      height: "200px",
    });
  });

  it("미리보기에는 실제 height 값을 텍스트로 유지한다", () => {
    const props = {
      ...createProps(),
      height: 1000,
    };
    render(<EditSpacerFields {...props} />);
    const preview = screen.getByText("1000px");
    expect(preview).toHaveTextContent("1000px");
    expect(preview).toHaveStyle({
      height: "200px",
    });
  });
});
