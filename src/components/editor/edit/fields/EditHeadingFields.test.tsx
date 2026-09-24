import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { HeadingLevel } from "../../../../types/types";
import EditHeadingFields from "./EditHeadingFields";

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

const createProps = (level: HeadingLevel = 2) => ({
  value: "메인 제목",
  level,
  onValueChange: vi.fn(),
  onLevelChange: vi.fn(),
});

describe("EditHeadingFields", () => {
  it("제목 label을 렌더링한다", () => {
    const props = createProps();
    render(<EditHeadingFields {...props} />);
    expect(screen.getByText("제목")).toBeInTheDocument();
  });

  it("제목 값을 input에 표시한다", () => {
    const props = createProps();
    render(<EditHeadingFields {...props} />);
    expect(screen.getByDisplayValue("메인 제목")).toBeInTheDocument();
  });

  it("제목 input은 text 타입이다", () => {
    const props = createProps();
    render(<EditHeadingFields {...props} />);
    expect(screen.getByDisplayValue("메인 제목")).toHaveAttribute(
      "type",
      "text",
    );
  });

  it("제목 input에 form-control class를 적용한다", () => {
    const props = createProps();
    render(<EditHeadingFields {...props} />);
    expect(screen.getByDisplayValue("메인 제목")).toHaveClass("form-control");
  });

  it("제목을 변경하면 onValueChange를 호출한다", () => {
    const props = createProps();
    render(<EditHeadingFields {...props} />);
    fireEvent.change(screen.getByDisplayValue("메인 제목"), {
      target: {
        value: "변경된 제목",
      },
    });
    expect(props.onValueChange).toHaveBeenCalledTimes(1);
    expect(props.onValueChange).toHaveBeenCalledWith("변경된 제목");
  });

  it("제목을 빈 문자열로 변경할 수 있다", () => {
    const props = createProps();
    render(<EditHeadingFields {...props} />);
    fireEvent.change(screen.getByDisplayValue("메인 제목"), {
      target: {
        value: "",
      },
    });
    expect(props.onValueChange).toHaveBeenCalledWith("");
  });

  it("빈 제목도 input에 표시한다", () => {
    const props = {
      ...createProps(),
      value: "",
    };
    const { container } = render(<EditHeadingFields {...props} />);
    const input = container.querySelector('input[type="text"]');
    expect(input).toHaveValue("");
  });

  it("Heading Level label을 렌더링한다", () => {
    const props = createProps();
    render(<EditHeadingFields {...props} />);
    expect(screen.getByText("Heading Level")).toBeInTheDocument();
  });

  it("현재 heading level을 선택한다", () => {
    const props = createProps(4);
    render(<EditHeadingFields {...props} />);
    expect(screen.getByRole("combobox")).toHaveValue("4");
  });

  it("H1부터 H6까지 옵션을 렌더링한다", () => {
    const props = createProps();
    render(<EditHeadingFields {...props} />);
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

  it.each([1, 2, 3, 4, 5, 6] as HeadingLevel[])(
    "level %s를 표시할 수 있다",
    (level) => {
      const props = createProps(level);
      render(<EditHeadingFields {...props} />);
      expect(screen.getByRole("combobox")).toHaveValue(String(level));
    },
  );

  it.each([1, 2, 3, 4, 5, 6] as HeadingLevel[])(
    "H%s로 변경하면 숫자 HeadingLevel을 전달한다",
    (level) => {
      const props = createProps();
      render(<EditHeadingFields {...props} />);
      fireEvent.change(screen.getByRole("combobox"), {
        target: {
          value: String(level),
        },
      });
      expect(props.onLevelChange).toHaveBeenCalledTimes(1);
      expect(props.onLevelChange).toHaveBeenCalledWith(level);
    },
  );

  it("level 변경 시 문자열이 아닌 숫자를 전달한다", () => {
    const props = createProps();
    render(<EditHeadingFields {...props} />);
    fireEvent.change(screen.getByRole("combobox"), {
      target: {
        value: "5",
      },
    });
    expect(props.onLevelChange).toHaveBeenCalledWith(5);
    expect(props.onLevelChange).not.toHaveBeenCalledWith("5");
  });
});
