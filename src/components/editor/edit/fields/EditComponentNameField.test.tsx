import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import EditComponentNameField from "./EditComponentNameField";

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

const createProps = () => ({
  value: "메인 배너",
  onChange: vi.fn(),
});

describe("EditComponentNameField", () => {
  it("컴포넌트 이름 label을 렌더링한다", () => {
    const props = createProps();
    render(<EditComponentNameField {...props} />);
    expect(screen.getByText("컴포넌트 이름")).toBeInTheDocument();
  });

  it("전달된 value를 input에 표시한다", () => {
    const props = createProps();
    render(<EditComponentNameField {...props} />);
    expect(screen.getByDisplayValue("메인 배너")).toBeInTheDocument();
  });

  it("input은 text 타입이다", () => {
    const props = createProps();
    render(<EditComponentNameField {...props} />);
    expect(screen.getByPlaceholderText("예: 메인 배너")).toHaveAttribute(
      "type",
      "text",
    );
  });

  it("input에 form-control class를 적용한다", () => {
    const props = createProps();
    render(<EditComponentNameField {...props} />);
    expect(screen.getByPlaceholderText("예: 메인 배너")).toHaveClass(
      "form-control",
    );
  });

  it("placeholder를 렌더링한다", () => {
    const props = createProps();
    render(<EditComponentNameField {...props} />);
    expect(screen.getByPlaceholderText("예: 메인 배너")).toBeInTheDocument();
  });

  it("값을 변경하면 onChange를 호출한다", () => {
    const props = createProps();
    render(<EditComponentNameField {...props} />);
    fireEvent.change(screen.getByPlaceholderText("예: 메인 배너"), {
      target: {
        value: "소개 영역",
      },
    });
    expect(props.onChange).toHaveBeenCalledTimes(1);
    expect(props.onChange).toHaveBeenCalledWith("소개 영역");
  });

  it("빈 문자열로 변경할 수 있다", () => {
    const props = createProps();
    render(<EditComponentNameField {...props} />);
    fireEvent.change(screen.getByPlaceholderText("예: 메인 배너"), {
      target: {
        value: "",
      },
    });
    expect(props.onChange).toHaveBeenCalledWith("");
  });

  it("빈 value도 input에 표시한다", () => {
    const props = {
      ...createProps(),
      value: "",
    };
    render(<EditComponentNameField {...props} />);
    expect(screen.getByPlaceholderText("예: 메인 배너")).toHaveValue("");
  });
});
