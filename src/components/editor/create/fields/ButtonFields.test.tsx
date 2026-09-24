import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, it, expect, vi } from "vitest";
import ButtonFields from "./ButtonFields";

vi.mock("./ComponentNameField", () => ({
  default: ({
    value,
    onChange,
  }: {
    value: string;
    onChange: (value: string) => void;
  }) => (
    <div>
      <span data-testid="component-name-value">{value}</span>
      <button onClick={() => onChange("변경된 이름")}>change-name</button>
    </div>
  ),
}));

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

const createProps = () => ({
  componentName: "테스트 버튼",
  title: "확인",
  onComponentNameChange: vi.fn(),
  onTitleChange: vi.fn(),
});

describe("ButtonFields", () => {
  it("componentNameField에 componentName를 전달한다", () => {
    const props = createProps();
    render(<ButtonFields {...props} />);
    expect(screen.getByTestId("component-name-value")).toHaveTextContent(
      "테스트 버튼",
    );
  });

  it("ComponentNameField 변경 시 onComponentNameChange를 호출한다", () => {
    const props = createProps();
    render(<ButtonFields {...props} />);
    fireEvent.click(screen.getByRole("button", { name: "change-name" }));
    expect(props.onComponentNameChange).toHaveBeenCalledTimes(1);
  });

  it("버튼 제목 label을 렌더링한다", () => {
    const props = createProps();
    render(<ButtonFields {...props} />);
    expect(screen.getByText("버튼 제목")).toBeInTheDocument();
  });

  it("title 값을 input에 표시한다", () => {
    const props = createProps();
    render(<ButtonFields {...props} />);
    expect(screen.getByDisplayValue("확인")).toBeInTheDocument();
    expect(screen.getByDisplayValue("확인")).toHaveAttribute("type", "text");
  });

  it("input에 placeholder를 표시한다", () => {
    const props = createProps();
    render(<ButtonFields {...props} />);
    expect(screen.getByPlaceholderText("버튼")).toBeInTheDocument();
  });

  it("input에 form-control class를 적용한다", () => {
    const props = createProps();
    render(<ButtonFields {...props} />);
    expect(screen.getByPlaceholderText("버튼")).toHaveClass("form-control");
  });

  it("제목을 변경하면 onTitleChange를 호출한다", () => {
    const props = createProps();
    render(<ButtonFields {...props} />);
    fireEvent.change(screen.getByPlaceholderText("버튼"), {
      target: { value: "저장하기" },
    });
    expect(props.onTitleChange).toHaveBeenCalledTimes(1);
    expect(props.onTitleChange).toHaveBeenCalledWith("저장하기");
  });

  it("빈 문자열로 변경해도 onTitleChange를 호출한다", () => {
    const props = createProps();
    render(<ButtonFields {...props} />);
    fireEvent.change(screen.getByPlaceholderText("버튼"), {
      target: {
        value: "",
      },
    });
    expect(props.onTitleChange).toHaveBeenCalledWith("");
  });

  it("전달된 title이 빈 문자열이면 input도 비어있다", () => {
    const props = {
      ...createProps(),
      title: "",
    };
    render(<ButtonFields {...props} />);
    expect(screen.getByPlaceholderText("버튼")).toHaveValue("");
  });
});
