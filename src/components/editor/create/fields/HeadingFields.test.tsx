import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { HeadingLevel } from "../../../../types/types";
import HeadingFields from "./HeadingFields";

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

const createProps = (level: HeadingLevel = 2) => ({
  text: "테스트 제목",
  level,
  onTextChange: vi.fn(),
  onLevelChange: vi.fn(),
});

describe("HeadingFields", () => {
  it("제목 label을 렌더링한다", () => {
    const props = createProps();
    render(<HeadingFields {...props} />);
    expect(screen.getByText("제목")).toBeInTheDocument();
  });

  it("전달된 text를 input에 표시한다", () => {
    const props = createProps();
    render(<HeadingFields {...props} />);
    expect(screen.getByDisplayValue("테스트 제목")).toBeInTheDocument();
  });

  it("제목 input은 text 타입이다", () => {
    const props = createProps();
    render(<HeadingFields {...props} />);
    expect(screen.getByPlaceholderText("제목을 입력하세요")).toHaveAttribute(
      "type",
      "text",
    );
  });

  it("제목 input에 form-control class를 적용한다", () => {
    const props = createProps();
    render(<HeadingFields {...props} />);
    expect(screen.getByPlaceholderText("제목을 입력하세요")).toHaveClass(
      "form-control",
    );
  });

  it("제목 placeholder를 표시한다", () => {
    const props = createProps();
    render(<HeadingFields {...props} />);
    expect(
      screen.getByPlaceholderText("제목을 입력하세요"),
    ).toBeInTheDocument();
  });

  it("제목을 변경하면 onTextChange를 호출한다", () => {
    const props = createProps();
    render(<HeadingFields {...props} />);
    fireEvent.change(screen.getByPlaceholderText("제목을 입력하세요"), {
      target: {
        value: "변경된 제목",
      },
    });
    expect(props.onTextChange).toHaveBeenCalledTimes(1);
    expect(props.onTextChange).toHaveBeenCalledWith("변경된 제목");
  });

  it("제목을 빈 문자열로 변경할 수 있다", () => {
    const props = createProps();
    render(<HeadingFields {...props} />);
    fireEvent.change(screen.getByPlaceholderText("제목을 입력하세요"), {
      target: {
        value: "",
      },
    });
    expect(props.onTextChange).toHaveBeenCalledWith("");
  });

  it("Heading Level label을 렌더링한다", () => {
    const props = createProps();
    render(<HeadingFields {...props} />);
    expect(screen.getByText("Heading Level")).toBeInTheDocument();
  });

  it("Heading Level select를 렌더링한다", () => {
    const props = createProps();
    render(<HeadingFields {...props} />);
    expect(screen.getByRole("combobox")).toBeInTheDocument();
  });

  it("select에 form-select class를 적용한다", () => {
    const props = createProps();
    render(<HeadingFields {...props} />);
    expect(screen.getByRole("combobox")).toHaveClass("form-select");
  });

  it("H1부터 H6까지 옵션을 렌더링한다", () => {
    const props = createProps();
    render(<HeadingFields {...props} />);
    const options = screen.getAllByRole("option");
    expect(options).toHaveLength(6);
    expect(
      screen.getByRole("option", {
        name: "H1",
      }),
    ).toHaveValue("1");
    expect(
      screen.getByRole("option", {
        name: "H2",
      }),
    ).toHaveValue("2");
    expect(
      screen.getByRole("option", {
        name: "H3",
      }),
    ).toHaveValue("3");
    expect(
      screen.getByRole("option", {
        name: "H4",
      }),
    ).toHaveValue("4");
    expect(
      screen.getByRole("option", {
        name: "H5",
      }),
    ).toHaveValue("5");
    expect(
      screen.getByRole("option", {
        name: "H6",
      }),
    ).toHaveValue("6");
  });

  it("전달된 level을 선택한다", () => {
    const props = createProps(4);
    render(<HeadingFields {...props} />);
    expect(screen.getByRole("combobox")).toHaveValue("4");
    expect(
      screen.getByRole("option", {
        name: "H4",
      }),
    ).toHaveProperty("selected", true);
  });

  it("level을 변경하면 onLevelChange를 호출한다", () => {
    const props = createProps(2);
    render(<HeadingFields {...props} />);
    fireEvent.change(screen.getByRole("combobox"), {
      target: {
        value: "5",
      },
    });
    expect(props.onLevelChange).toHaveBeenCalledTimes(1);
    expect(props.onLevelChange).toHaveBeenCalledWith(5);
  });

  it("onLevelChange에는 문자열이 아닌 number를 전달한다", () => {
    const props = createProps(1);
    render(<HeadingFields {...props} />);
    fireEvent.change(screen.getByRole("combobox"), {
      target: {
        value: "6",
      },
    });
    const value = props.onLevelChange.mock.calls[0][0];
    expect(value).toBe(6);
    expect(typeof value).toBe("number");
  });

  it.each([
    [1, "1"],
    [2, "2"],
    [3, "3"],
    [4, "4"],
    [5, "5"],
    [6, "6"],
  ] as const)("level %i이면 select 값이 %s이다", (level, expected) => {
    const props = createProps(level as HeadingLevel);
    render(<HeadingFields {...props} />);
    expect(screen.getByRole("combobox")).toHaveValue(expected);
  });
});
