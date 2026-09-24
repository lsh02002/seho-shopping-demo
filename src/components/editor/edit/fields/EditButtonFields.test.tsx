import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import EditButtonFields from "./EditButtonFields";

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

      <button type="button" onClick={() => onChange("변경된 버튼")}>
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
  componentName: "메인 버튼",
  title: "확인",
  onComponentNameChange: vi.fn(),
  onTitleChange: vi.fn(),
});

describe("EditButtonFields", () => {
  it("EditComponentNameField에 componentName을 전달한다", () => {
    const props = createProps();
    render(<EditButtonFields {...props} />);
    expect(screen.getByTestId("component-name-value")).toHaveTextContent(
      "메인 버튼",
    );
  });

  it("컴포넌트 이름 변경 시 onComponentNameChange를 호출한다", () => {
    const props = createProps();
    render(<EditButtonFields {...props} />);
    fireEvent.click(
      screen.getByRole("button", {
        name: "change-name",
      }),
    );
    expect(props.onComponentNameChange).toHaveBeenCalledTimes(1);
    expect(props.onComponentNameChange).toHaveBeenCalledWith("변경된 버튼");
  });

  it("버튼 제목 label을 렌더링한다", () => {
    const props = createProps();
    render(<EditButtonFields {...props} />);
    expect(screen.getByText("버튼 제목")).toBeInTheDocument();
  });

  it("title을 input에 표시한다", () => {
    const props = createProps();
    render(<EditButtonFields {...props} />);
    expect(screen.getByDisplayValue("확인")).toBeInTheDocument();
  });

  it("input은 text 타입이다", () => {
    const props = createProps();
    render(<EditButtonFields {...props} />);
    expect(screen.getByDisplayValue("확인")).toHaveAttribute("type", "text");
  });

  it("input에 form-control class를 적용한다", () => {
    const props = createProps();
    render(<EditButtonFields {...props} />);
    expect(screen.getByDisplayValue("확인")).toHaveClass("form-control");
  });

  it("placeholder를 전달하지 않으면 버튼을 사용한다", () => {
    const props = createProps();
    render(<EditButtonFields {...props} />);
    expect(screen.getByPlaceholderText("버튼")).toBeInTheDocument();
  });

  it("전달된 placeholder를 사용한다", () => {
    const props = createProps();
    render(<EditButtonFields {...props} placeholder="버튼명을 입력하세요" />);
    expect(
      screen.getByPlaceholderText("버튼명을 입력하세요"),
    ).toBeInTheDocument();
    expect(screen.queryByPlaceholderText("버튼")).not.toBeInTheDocument();
  });

  it("title을 변경하면 onTitleChange를 호출한다", () => {
    const props = createProps();
    render(<EditButtonFields {...props} />);
    fireEvent.change(screen.getByDisplayValue("확인"), {
      target: {
        value: "저장하기",
      },
    });
    expect(props.onTitleChange).toHaveBeenCalledTimes(1);
    expect(props.onTitleChange).toHaveBeenCalledWith("저장하기");
  });

  it("title을 빈 문자열로 변경할 수 있다", () => {
    const props = createProps();
    render(<EditButtonFields {...props} />);
    fireEvent.change(screen.getByDisplayValue("확인"), {
      target: {
        value: "",
      },
    });
    expect(props.onTitleChange).toHaveBeenCalledWith("");
  });

  it("빈 title도 input에 표시한다", () => {
    const props = {
      ...createProps(),
      title: "",
    };
    render(<EditButtonFields {...props} />);
    expect(screen.getByPlaceholderText("버튼")).toHaveValue("");
  });
});
