import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import EditColorStyleFields from "./EditColorStyleFields";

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
  label: "배경색",
  value: "#ff0000",
  onChange: vi.fn(),
  onApply: vi.fn(),
});

describe("EditColorStyleFields", () => {
  it("label을 렌더링한다", () => {
    const props = createProps();
    render(<EditColorStyleFields {...props} />);
    expect(screen.getByText("배경색")).toBeInTheDocument();
  });

  it("color input을 렌더링한다", () => {
    const props = createProps();
    const { container } = render(<EditColorStyleFields {...props} />);
    const input = container.querySelector('input[type="color"]');
    expect(input).not.toBeNull();
  });

  it("color input에 현재 value를 표시한다", () => {
    const props = createProps();
    const { container } = render(<EditColorStyleFields {...props} />);
    const input = container.querySelector('input[type="color"]');
    expect(input).toHaveValue("#ff0000");
  });

  it("color input에 필요한 class를 적용한다", () => {
    const props = createProps();
    const { container } = render(<EditColorStyleFields {...props} />);
    const input = container.querySelector('input[type="color"]');
    expect(input).toHaveClass("form-control");
    expect(input).toHaveClass("form-control-color");
  });

  it("색상을 변경하면 onChange를 호출한다", () => {
    const props = createProps();
    const { container } = render(<EditColorStyleFields {...props} />);
    const input = container.querySelector(
      'input[type="color"]',
    ) as HTMLInputElement;
    fireEvent.change(input, {
      target: {
        value: "#00ff00",
      },
    });
    expect(props.onChange).toHaveBeenCalledTimes(1);
    expect(props.onChange).toHaveBeenCalledWith("#00ff00");
  });

  it("기본 colClassName으로 col-md-6을 사용한다", () => {
    const props = createProps();
    const { container } = render(<EditColorStyleFields {...props} />);
    expect(container.firstElementChild).toHaveClass("col-md-6");
  });

  it("전달된 colClassName을 사용한다", () => {
    const props = createProps();
    const { container } = render(
      <EditColorStyleFields {...props} colClassName="col-md-12" />,
    );
    expect(container.firstElementChild).toHaveClass("col-md-12");
    expect(container.firstElementChild).not.toHaveClass("col-md-6");
  });

  it("ApplyButton을 렌더링한다", () => {
    const props = createProps();
    render(<EditColorStyleFields {...props} />);
    expect(
      screen.getByRole("button", {
        name: "apply",
      }),
    ).toBeInTheDocument();
  });

  it("ApplyButton을 클릭하면 onApply를 호출한다", () => {
    const props = createProps();
    render(<EditColorStyleFields {...props} />);
    fireEvent.click(
      screen.getByRole("button", {
        name: "apply",
      }),
    );
    expect(props.onApply).toHaveBeenCalledTimes(1);
  });

  it("input-group class를 적용한다", () => {
    const props = createProps();
    const { container } = render(<EditColorStyleFields {...props} />);
    const inputGroup = container.querySelector(".input-group");
    expect(inputGroup).toHaveClass("input-group", "input-group-sm");
  });
});
