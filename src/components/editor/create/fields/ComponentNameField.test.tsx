import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import ComponentNameField from "./ComponentNameField";

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

const createProps = () => ({
  value: "신청 버튼",
  onChange: vi.fn(),
});

describe("ComponentNameField", () => {
  it("컴포넌트 이름 label을 렌더링한다", () => {
    const props = createProps();
    render(<ComponentNameField {...props} />);
    expect(screen.getByText("컴포넌트 이름")).toBeInTheDocument();
  });

  it("전달된 value를 input에 표시한다", () => {
    const props = createProps();
    render(<ComponentNameField {...props} />);
    expect(screen.getByDisplayValue("신청 버튼")).toBeInTheDocument();
  });

  it("input type은 text이다", () => {
    const props = createProps();
    render(<ComponentNameField {...props} />);
    expect(screen.getByDisplayValue("신청 버튼")).toHaveAttribute(
      "type",
      "text",
    );
  });

  it("input에 form-control class를 적용한다", () => {
    const props = createProps();
    render(<ComponentNameField {...props} />);
    expect(screen.getByDisplayValue("신청 버튼")).toHaveClass("form-control");
  });

  it("placeholder를 전달하지 않으면 기본 placeholder를 사용한다", () => {
    const props = createProps();
    render(<ComponentNameField {...props} />);
    expect(
      screen.getByPlaceholderText("예: 신청 버튼, 메인 이미지"),
    ).toBeInTheDocument();
  });

  it("placeholder를 전달하면 해당 값을 사용한다", () => {
    const props = createProps();
    render(<ComponentNameField {...props} placeholder="예: 저장 버튼" />);
    expect(screen.getByPlaceholderText("예: 저장 버튼")).toBeInTheDocument();
    expect(
      screen.queryByPlaceholderText("예: 신청 버튼, 메인 이미지"),
    ).not.toBeInTheDocument();
  });

  it("input 값을 변경하면 onChange를 호출한다", () => {
    const props = createProps();
    render(<ComponentNameField {...props} />);
    const input = screen.getByDisplayValue("신청 버튼");
    fireEvent.change(input, {
      target: {
        value: "메인 신청 버튼",
      },
    });
    expect(props.onChange).toHaveBeenCalledTimes(1);
    expect(props.onChange).toHaveBeenCalledWith("메인 신청 버튼");
  });

  it("빈 문자열로 변경하면 빈 문자열을 onChange에 전달한다", () => {
    const props = createProps();
    render(<ComponentNameField {...props} />);
    fireEvent.change(screen.getByDisplayValue("신청 버튼"), {
      target: {
        value: "",
      },
    });
    expect(props.onChange).toHaveBeenCalledWith("");
  });

  it("value가 빈 문자열이면 input도 비어있다", () => {
    const props = {
      ...createProps(),
      value: "",
    };
    render(<ComponentNameField {...props} />);
    expect(
      screen.getByPlaceholderText("예: 신청 버튼, 메인 이미지"),
    ).toHaveValue("");
  });
});
