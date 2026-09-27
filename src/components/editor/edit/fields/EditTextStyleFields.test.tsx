import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import EditTextStyleFields from "./EditTextStyleFields";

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
  label: "글꼴 크기",
  value: "16px",
  savedValue: "16px",
  placeholder: "예: 16px",
  onChange: vi.fn(),
  onApply: vi.fn(),
});

describe("EditTextStyleFields", () => {
  it("label을 렌더링한다", () => {
    const props = createProps();
    render(<EditTextStyleFields {...props} />);
    expect(screen.getByText("글꼴 크기")).toBeInTheDocument();
  });

  it("현재 value를 표시한다", () => {
    const props = createProps();
    render(<EditTextStyleFields {...props} />);
    expect(screen.getByDisplayValue("16px")).toBeInTheDocument();
  });

  it("input은 text 타입이다", () => {
    const props = createProps();
    render(<EditTextStyleFields {...props} />);
    expect(screen.getByDisplayValue("16px")).toHaveAttribute("type", "text");
  });

  it("input에 form-control 클래스를 적용한다", () => {
    const props = createProps();
    render(<EditTextStyleFields {...props} />);
    expect(screen.getByDisplayValue("16px")).toHaveClass("form-control");
  });

  it("placeholder를 표시한다", () => {
    const props = createProps();
    render(<EditTextStyleFields {...props} />);
    expect(screen.getByPlaceholderText("예: 16px")).toBeInTheDocument();
  });

  it("placeholder가 없어도 렌더링한다", () => {
    const props = createProps();
    const { container } = render(
      <EditTextStyleFields {...props} placeholder={undefined} />,
    );
    const input = container.querySelector('input[type="text"]');
    expect(input).toBeInTheDocument();
    expect(input).not.toHaveAttribute("placeholder");
  });

  it("값을 변경하면 onChange를 호출한다", () => {
    const props = createProps();
    render(<EditTextStyleFields {...props} />);
    fireEvent.change(screen.getByDisplayValue("16px"), {
      target: {
        value: "24px",
      },
    });
    expect(props.onChange).toHaveBeenCalledTimes(1);
    expect(props.onChange).toHaveBeenCalledWith("24px");
  });

  it("빈 문자열로 변경할 수 있다", () => {
    const props = createProps();
    render(<EditTextStyleFields {...props} />);
    fireEvent.change(screen.getByDisplayValue("16px"), {
      target: {
        value: "",
      },
    });
    expect(props.onChange).toHaveBeenCalledWith("");
  });

  it("빈 value를 표시한다", () => {
    const props = {
      ...createProps(),
      value: "",
    };
    render(<EditTextStyleFields {...props} />);
    expect(screen.getByPlaceholderText("예: 16px")).toHaveValue("");
  });

  it("ApplyButton을 렌더링한다", () => {
    const props = createProps();
    render(<EditTextStyleFields {...props} />);
    expect(
      screen.getByRole("button", {
        name: "apply",
      }),
    ).toBeInTheDocument();
  });

  it("ApplyButton을 클릭하면 onApply를 호출한다", () => {
    const props = createProps();
    render(<EditTextStyleFields {...props} />);
    fireEvent.click(
      screen.getByRole("button", {
        name: "apply",
      }),
    );
    expect(props.onApply).toHaveBeenCalledTimes(1);
  });

  it("기본 colClassName을 적용한다", () => {
    const props = createProps();
    const { container } = render(<EditTextStyleFields {...props} />);
    expect(container.firstElementChild).toHaveClass("col-md-6");
  });

  it("사용자 지정 colClassName을 적용한다", () => {
    const props = createProps();
    const { container } = render(
      <EditTextStyleFields {...props} colClassName="col-12" />,
    );
    expect(container.firstElementChild).toHaveClass("col-12");
    expect(container.firstElementChild).not.toHaveClass("col-md-6");
  });

  it("input-group 스타일을 적용한다", () => {
    const props = createProps();
    const { container } = render(<EditTextStyleFields {...props} />);
    expect(container.querySelector(".input-group")).toHaveClass(
      "input-group",
      "input-group-sm",
    );
  });

  it("다른 label과 value도 그대로 표시한다", () => {
    const props = {
      ...createProps(),
      label: "글꼴",
      value: "Arial",
    };
    render(<EditTextStyleFields {...props} />);
    expect(screen.getByText("글꼴")).toBeInTheDocument();
    expect(screen.getByDisplayValue("Arial")).toBeInTheDocument();
  });

  it("현재 값과 저장된 값이 다르면 저장되지 않은 변경 표시를 렌더링한다", () => {
    const props = {
      ...createProps(),
      value: "24px",
      savedValue: "16px",
    };
    render(<EditTextStyleFields {...props} />);
    expect(screen.getByLabelText("저장되지 않은 변경사항")).toBeInTheDocument();
  });

  it("현재 값과 저장된 값이 같으면 저장되지 않은 변경 표시를 렌더링하지 않는다", () => {
    const props = {
      ...createProps(),
      value: "16px",
      savedValue: "16px",
    };
    render(<EditTextStyleFields {...props} />);
    expect(
      screen.queryByLabelText("저장되지 않은 변경사항"),
    ).not.toBeInTheDocument();
  });
});
