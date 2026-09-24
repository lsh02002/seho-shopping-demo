import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { LinkType } from "../../../../types/types";
import LinkFields from "./LinkFields";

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

      <button type="button" onClick={() => onChange("변경된 링크")}>
        change-name
      </button>
    </div>
  ),
}));

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

const createProps = (linkType: LinkType = "url") => ({
  componentName: "메인 링크",
  title: "바로가기",
  linkType,
  value:
    linkType === "tel"
      ? "010-1234-5678"
      : linkType === "email"
        ? "test@example.com"
        : "https://example.com",
  newWindow: true,
  onComponentNameChange: vi.fn(),
  onTitleChange: vi.fn(),
  onLinkTypeChange: vi.fn(),
  onValueChange: vi.fn(),
  onNewWindowChange: vi.fn(),
});

describe("LinkFields", () => {
  it("ComponentNameField에 componentName을 전달한다", () => {
    const props = createProps();
    render(<LinkFields {...props} />);
    expect(screen.getByTestId("component-name-value")).toHaveTextContent(
      "메인 링크",
    );
  });

  it("ComponentNameField 변경 시 onComponentNameChange를 호출한다", () => {
    const props = createProps();
    render(<LinkFields {...props} />);
    fireEvent.click(
      screen.getByRole("button", {
        name: "change-name",
      }),
    );
    expect(props.onComponentNameChange).toHaveBeenCalledWith("변경된 링크");
  });

  it("표시할 텍스트를 렌더링한다", () => {
    const props = createProps();
    render(<LinkFields {...props} />);
    expect(screen.getByDisplayValue("바로가기")).toBeInTheDocument();
  });

  it("표시할 텍스트 placeholder를 렌더링한다", () => {
    const props = createProps();
    render(<LinkFields {...props} />);
    expect(screen.getByPlaceholderText("링크")).toBeInTheDocument();
  });

  it("표시할 텍스트를 변경하면 onTitleChange를 호출한다", () => {
    const props = createProps();
    render(<LinkFields {...props} />);
    fireEvent.change(screen.getByPlaceholderText("링크"), {
      target: {
        value: "변경된 링크 제목",
      },
    });
    expect(props.onTitleChange).toHaveBeenCalledTimes(1);
    expect(props.onTitleChange).toHaveBeenCalledWith("변경된 링크 제목");
  });

  it("링크 종류 select를 렌더링한다", () => {
    const props = createProps();
    render(<LinkFields {...props} />);
    expect(screen.getByRole("combobox")).toBeInTheDocument();
  });

  it("URL, 전화, 이메일 옵션을 렌더링한다", () => {
    const props = createProps();
    render(<LinkFields {...props} />);
    expect(
      screen.getByRole("option", {
        name: "URL",
      }),
    ).toHaveValue("url");
    expect(
      screen.getByRole("option", {
        name: "전화",
      }),
    ).toHaveValue("tel");
    expect(
      screen.getByRole("option", {
        name: "이메일",
      }),
    ).toHaveValue("email");
  });

  it("현재 linkType을 select에 표시한다", () => {
    const props = createProps("email");
    render(<LinkFields {...props} />);
    expect(screen.getByRole("combobox")).toHaveValue("email");
  });

  it("URL 타입이면 URL 입력 필드를 렌더링한다", () => {
    const props = createProps("url");
    render(<LinkFields {...props} />);
    const input = screen.getByPlaceholderText("https://example.com");
    expect(input).toHaveAttribute("type", "text");
    expect(input).toHaveValue("https://example.com");
  });

  it("전화 타입이면 전화번호 입력 필드를 렌더링한다", () => {
    const props = createProps("tel");
    render(<LinkFields {...props} />);
    const input = screen.getByPlaceholderText("010-1234-5678");
    expect(input).toHaveAttribute("type", "tel");
    expect(input).toHaveValue("010-1234-5678");
  });

  it("이메일 타입이면 이메일 입력 필드를 렌더링한다", () => {
    const props = createProps("email");
    render(<LinkFields {...props} />);
    const input = screen.getByPlaceholderText("example@email.com");
    expect(input).toHaveAttribute("type", "email");
    expect(input).toHaveValue("test@example.com");
  });

  it("URL 값을 변경하면 onValueChange를 호출한다", () => {
    const props = createProps("url");
    render(<LinkFields {...props} />);
    fireEvent.change(screen.getByPlaceholderText("https://example.com"), {
      target: {
        value: "https://openai.com",
      },
    });
    expect(props.onValueChange).toHaveBeenCalledTimes(1);
    expect(props.onValueChange).toHaveBeenCalledWith("https://openai.com");
  });

  it("전화번호를 변경하면 onValueChange를 호출한다", () => {
    const props = createProps("tel");
    render(<LinkFields {...props} />);
    fireEvent.change(screen.getByPlaceholderText("010-1234-5678"), {
      target: {
        value: "010-9999-9999",
      },
    });
    expect(props.onValueChange).toHaveBeenCalledWith("010-9999-9999");
  });

  it("이메일을 변경하면 onValueChange를 호출한다", () => {
    const props = createProps("email");
    render(<LinkFields {...props} />);
    fireEvent.change(screen.getByPlaceholderText("example@email.com"), {
      target: {
        value: "hello@example.com",
      },
    });
    expect(props.onValueChange).toHaveBeenCalledWith("hello@example.com");
  });

  it("링크 종류를 변경하면 onLinkTypeChange를 호출한다", () => {
    const props = createProps("url");
    render(<LinkFields {...props} />);
    fireEvent.change(screen.getByRole("combobox"), {
      target: {
        value: "tel",
      },
    });
    expect(props.onLinkTypeChange).toHaveBeenCalledTimes(1);
    expect(props.onLinkTypeChange).toHaveBeenCalledWith("tel");
  });

  it("링크 종류를 변경하면 기존 value를 초기화한다", () => {
    const props = createProps("url");
    render(<LinkFields {...props} />);
    fireEvent.change(screen.getByRole("combobox"), {
      target: {
        value: "email",
      },
    });
    expect(props.onValueChange).toHaveBeenCalledWith("");
  });

  it("URL에서 전화로 변경하면 새 창 설정을 false로 변경한다", () => {
    const props = createProps("url");
    render(<LinkFields {...props} />);
    fireEvent.change(screen.getByRole("combobox"), {
      target: {
        value: "tel",
      },
    });
    expect(props.onNewWindowChange).toHaveBeenCalledTimes(1);
    expect(props.onNewWindowChange).toHaveBeenCalledWith(false);
  });

  it("URL에서 이메일로 변경하면 새 창 설정을 false로 변경한다", () => {
    const props = createProps("url");
    render(<LinkFields {...props} />);
    fireEvent.change(screen.getByRole("combobox"), {
      target: {
        value: "email",
      },
    });
    expect(props.onNewWindowChange).toHaveBeenCalledWith(false);
  });

  it("URL로 변경하면 새 창 설정을 변경하지 않는다", () => {
    const props = createProps("tel");
    render(<LinkFields {...props} />);
    fireEvent.change(screen.getByRole("combobox"), {
      target: {
        value: "url",
      },
    });
    expect(props.onLinkTypeChange).toHaveBeenCalledWith("url");
    expect(props.onValueChange).toHaveBeenCalledWith("");
    expect(props.onNewWindowChange).not.toHaveBeenCalled();
  });

  it("URL 타입이면 새 창에서 열기 checkbox를 렌더링한다", () => {
    const props = createProps("url");
    render(<LinkFields {...props} />);
    expect(
      screen.getByRole("checkbox", {
        name: "새 창에서 열기",
      }),
    ).toBeInTheDocument();
  });

  it("newWindow가 true이면 checkbox가 체크된다", () => {
    const props = createProps("url");
    render(<LinkFields {...props} newWindow={true} />);
    expect(
      screen.getByRole("checkbox", {
        name: "새 창에서 열기",
      }),
    ).toBeChecked();
  });

  it("newWindow가 false이면 checkbox가 체크되지 않는다", () => {
    const props = createProps("url");
    render(<LinkFields {...props} newWindow={false} />);
    expect(
      screen.getByRole("checkbox", {
        name: "새 창에서 열기",
      }),
    ).not.toBeChecked();
  });

  it("새 창 checkbox를 변경하면 onNewWindowChange를 호출한다", () => {
    const props = {
      ...createProps("url"),
      newWindow: false,
    };
    render(<LinkFields {...props} />);
    fireEvent.click(
      screen.getByRole("checkbox", {
        name: "새 창에서 열기",
      }),
    );
    expect(props.onNewWindowChange).toHaveBeenCalledTimes(1);
    expect(props.onNewWindowChange).toHaveBeenCalledWith(true);
  });

  it("전화 타입이면 새 창 checkbox를 렌더링하지 않는다", () => {
    const props = createProps("tel");
    render(<LinkFields {...props} />);
    expect(
      screen.queryByRole("checkbox", {
        name: "새 창에서 열기",
      }),
    ).not.toBeInTheDocument();
  });

  it("이메일 타입이면 새 창 checkbox를 렌더링하지 않는다", () => {
    const props = createProps("email");
    render(<LinkFields {...props} />);
    expect(
      screen.queryByRole("checkbox", {
        name: "새 창에서 열기",
      }),
    ).not.toBeInTheDocument();
  });
});
