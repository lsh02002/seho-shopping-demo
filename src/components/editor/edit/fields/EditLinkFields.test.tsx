import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { LinkType } from "../../../../types/types";
import EditLinkFields from "./EditLinkFields";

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
  title: "OpenAI",
  linkType,
  value:
    linkType === "url"
      ? "https://example.com"
      : linkType === "tel"
        ? "010-1234-5678"
        : "test@example.com",
  newWindow: true,
  onComponentNameChange: vi.fn(),
  onTitleChange: vi.fn(),
  onLinkTypeChange: vi.fn(),
  onValueChange: vi.fn(),
  onNewWindowChange: vi.fn(),
});

describe("EditLinkFields", () => {
  it("componentName을 전달한다", () => {
    const props = createProps();
    render(<EditLinkFields {...props} />);
    expect(screen.getByTestId("component-name-value")).toHaveTextContent(
      "메인 링크",
    );
  });

  it("컴포넌트 이름 변경을 전달한다", () => {
    const props = createProps();
    render(<EditLinkFields {...props} />);
    fireEvent.click(
      screen.getByRole("button", {
        name: "change-name",
      }),
    );
    expect(props.onComponentNameChange).toHaveBeenCalledWith("변경된 링크");
  });

  it("표시할 텍스트를 렌더링한다", () => {
    const props = createProps();
    render(<EditLinkFields {...props} />);
    const input = screen.getByPlaceholderText("링크");
    expect(input).toHaveValue("OpenAI");
    expect(input).toHaveAttribute("type", "text");
    expect(input).toHaveClass("form-control");
  });

  it("표시할 텍스트를 변경한다", () => {
    const props = createProps();
    render(<EditLinkFields {...props} />);
    fireEvent.change(screen.getByPlaceholderText("링크"), {
      target: {
        value: "변경된 링크",
      },
    });
    expect(props.onTitleChange).toHaveBeenCalledWith("변경된 링크");
  });

  it("링크 종류 옵션을 렌더링한다", () => {
    const props = createProps();
    render(<EditLinkFields {...props} />);
    const options = screen.getAllByRole("option");
    expect(options).toHaveLength(3);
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

  it.each(["url", "tel", "email"] as LinkType[])(
    "%s 링크 종류를 표시한다",
    (linkType) => {
      const props = createProps(linkType);
      render(<EditLinkFields {...props} />);
      expect(screen.getByRole("combobox")).toHaveValue(linkType);
    },
  );

  it("링크 종류를 변경하면 onLinkTypeChange를 호출한다", () => {
    const props = createProps();
    render(<EditLinkFields {...props} />);
    fireEvent.change(screen.getByRole("combobox"), {
      target: {
        value: "tel",
      },
    });
    expect(props.onLinkTypeChange).toHaveBeenCalledWith("tel");
  });

  it("링크 종류를 변경하면 기존 value를 초기화한다", () => {
    const props = createProps();
    render(<EditLinkFields {...props} />);
    fireEvent.change(screen.getByRole("combobox"), {
      target: {
        value: "tel",
      },
    });
    expect(props.onValueChange).toHaveBeenCalledWith("");
  });

  it("tel로 변경하면 newWindow를 false로 변경한다", () => {
    const props = createProps();
    render(<EditLinkFields {...props} />);
    fireEvent.change(screen.getByRole("combobox"), {
      target: {
        value: "tel",
      },
    });
    expect(props.onNewWindowChange).toHaveBeenCalledWith(false);
  });

  it("email로 변경하면 newWindow를 false로 변경한다", () => {
    const props = createProps();
    render(<EditLinkFields {...props} />);
    fireEvent.change(screen.getByRole("combobox"), {
      target: {
        value: "email",
      },
    });
    expect(props.onNewWindowChange).toHaveBeenCalledWith(false);
  });

  it("url로 변경하면 newWindow를 변경하지 않는다", () => {
    const props = createProps("tel");
    render(<EditLinkFields {...props} />);
    fireEvent.change(screen.getByRole("combobox"), {
      target: {
        value: "url",
      },
    });
    expect(props.onLinkTypeChange).toHaveBeenCalledWith("url");
    expect(props.onValueChange).toHaveBeenCalledWith("");
    expect(props.onNewWindowChange).not.toHaveBeenCalled();
  });

  it("url이면 URL 입력 필드를 렌더링한다", () => {
    const props = createProps("url");
    render(<EditLinkFields {...props} />);
    expect(
      screen.getByText("URL", {
        selector: "label",
      }),
    ).toBeInTheDocument();
    const input = screen.getByPlaceholderText("https://example.com");
    expect(input).toHaveAttribute("type", "text");
    expect(input).toHaveValue("https://example.com");
  });

  it("tel이면 전화번호 입력 필드를 렌더링한다", () => {
    const props = createProps("tel");
    render(<EditLinkFields {...props} />);
    expect(screen.getByText("전화번호")).toBeInTheDocument();
    const input = screen.getByPlaceholderText("010-1234-5678");
    expect(input).toHaveAttribute("type", "tel");
    expect(input).toHaveValue("010-1234-5678");
  });

  it("email이면 이메일 입력 필드를 렌더링한다", () => {
    const props = createProps("email");
    render(<EditLinkFields {...props} />);
    expect(screen.getByText("이메일 주소")).toBeInTheDocument();
    const input = screen.getByPlaceholderText("example@email.com");
    expect(input).toHaveAttribute("type", "email");
    expect(input).toHaveValue("test@example.com");
  });

  it.each([
    ["url", "https://changed.com", "https://example.com"],
    ["tel", "010-9999-9999", "010-1234-5678"],
    ["email", "changed@example.com", "example@email.com"],
  ] as const)(
    "%s 값을 변경하면 onValueChange를 호출한다",
    (linkType, nextValue, placeholder) => {
      const props = createProps(linkType);
      render(<EditLinkFields {...props} />);
      fireEvent.change(screen.getByPlaceholderText(placeholder), {
        target: {
          value: nextValue,
        },
      });
      expect(props.onValueChange).toHaveBeenCalledWith(nextValue);
    },
  );

  it("url이면 새 창에서 열기 checkbox를 렌더링한다", () => {
    const props = createProps("url");
    render(<EditLinkFields {...props} />);
    expect(
      screen.getByRole("checkbox", {
        name: "새 창에서 열기",
      }),
    ).toBeChecked();
  });

  it("newWindow가 false이면 checkbox가 체크되지 않는다", () => {
    const props = {
      ...createProps("url"),
      newWindow: false,
    };
    render(<EditLinkFields {...props} />);
    expect(
      screen.getByRole("checkbox", {
        name: "새 창에서 열기",
      }),
    ).not.toBeChecked();
  });

  it("새 창에서 열기를 변경한다", () => {
    const props = createProps("url");
    render(<EditLinkFields {...props} />);
    fireEvent.click(
      screen.getByRole("checkbox", {
        name: "새 창에서 열기",
      }),
    );
    expect(props.onNewWindowChange).toHaveBeenCalledWith(false);
  });

  it.each(["tel", "email"] as LinkType[])(
    "%s이면 새 창에서 열기 checkbox를 렌더링하지 않는다",
    (linkType) => {
      const props = createProps(linkType);
      render(<EditLinkFields {...props} />);
      expect(
        screen.queryByRole("checkbox", {
          name: "새 창에서 열기",
        }),
      ).not.toBeInTheDocument();
    },
  );
});
