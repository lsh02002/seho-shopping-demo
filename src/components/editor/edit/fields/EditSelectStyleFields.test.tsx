import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import EditSelectStyleFields from "./EditSelectStyleFields";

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
  label: "정렬 방식",
  value: "center",
  options: [
    {
      value: "flex-start",
      label: "시작",
    },
    {
      value: "center",
      label: "가운데",
    },
    {
      value: "flex-end",
      label: "끝",
    },
  ],
  onChange: vi.fn(),
  onApply: vi.fn(),
});

describe("EditSelectStyleFields", () => {
  it("label을 렌더링한다", () => {
    const props = createProps();
    render(<EditSelectStyleFields {...props} />);
    expect(screen.getByText("정렬 방식")).toBeInTheDocument();
  });

  it("현재 value를 표시한다", () => {
    const props = createProps();
    render(<EditSelectStyleFields {...props} />);
    expect(screen.getByRole("combobox")).toHaveValue("center");
  });

  it("모든 option을 렌더링한다", () => {
    const props = createProps();
    render(<EditSelectStyleFields {...props} />);
    const options = screen.getAllByRole("option");
    expect(options).toHaveLength(3);
    expect(options[0]).toHaveValue("flex-start");
    expect(options[0]).toHaveTextContent("시작");
    expect(options[1]).toHaveValue("center");
    expect(options[1]).toHaveTextContent("가운데");
    expect(options[2]).toHaveValue("flex-end");
    expect(options[2]).toHaveTextContent("끝");
  });

  it("select 값을 변경하면 onChange를 호출한다", () => {
    const props = createProps();
    render(<EditSelectStyleFields {...props} />);
    fireEvent.change(screen.getByRole("combobox"), {
      target: {
        value: "flex-end",
      },
    });
    expect(props.onChange).toHaveBeenCalledTimes(1);
    expect(props.onChange).toHaveBeenCalledWith("flex-end");
  });

  it.each(["flex-start", "center", "flex-end"])("%s 값을 전달한다", (value) => {
    const props = createProps();
    render(<EditSelectStyleFields {...props} />);
    fireEvent.change(screen.getByRole("combobox"), {
      target: {
        value,
      },
    });
    expect(props.onChange).toHaveBeenCalledWith(value);
  });

  it("select 값을 변경하면 onChange와 onApply를 호출한다", () => {
    const props = createProps();
    render(<EditSelectStyleFields {...props} />);
    const select = screen.getByRole("combobox");
    fireEvent.change(select, {
      target: {
        value: "flex-end",
      },
    });
    expect(props.onChange).toHaveBeenCalledTimes(1);
    expect(props.onChange).toHaveBeenCalledWith("flex-end");
    expect(props.onApply).toHaveBeenCalledTimes(1);
    expect(props.onApply).toHaveBeenCalledWith("flex-end");
  });

  it("select 값을 변경하면 변경된 값으로 onApply를 호출한다", () => {
    const props = createProps();
    render(<EditSelectStyleFields {...props} />);
    const select = screen.getByRole("combobox");
    fireEvent.change(select, {
      target: {
        value: "flex-end",
      },
    });
    expect(props.onApply).toHaveBeenCalledTimes(1);
    expect(props.onApply).toHaveBeenCalledWith("flex-end");
  });

  it("기본 colClassName을 적용한다", () => {
    const props = createProps();
    const { container } = render(<EditSelectStyleFields {...props} />);
    expect(container.firstElementChild).toHaveClass("col-md-6");
  });

  it("사용자 지정 colClassName을 적용한다", () => {
    const props = createProps();
    const { container } = render(
      <EditSelectStyleFields {...props} colClassName="col-12" />,
    );
    expect(container.firstElementChild).toHaveClass("col-12");
    expect(container.firstElementChild).not.toHaveClass("col-md-6");
  });

  it("select에 form-select 클래스를 적용한다", () => {
    const props = createProps();
    render(<EditSelectStyleFields {...props} />);
    expect(screen.getByRole("combobox")).toHaveClass("form-select");
  });

  it("input-group 스타일을 적용한다", () => {
    const props = createProps();
    const { container } = render(<EditSelectStyleFields {...props} />);
    const inputGroup = container.querySelector(".input-group");
    expect(inputGroup).toHaveClass("input-group", "input-group-sm");
  });

  it("options가 비어 있으면 option을 렌더링하지 않는다", () => {
    const props = {
      ...createProps(),
      value: "",
      options: [],
    };
    render(<EditSelectStyleFields {...props} />);
    expect(screen.queryAllByRole("option")).toHaveLength(0);
  });
});
