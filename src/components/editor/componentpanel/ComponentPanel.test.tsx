import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import ComponentPanel from "./ComponentPanel";

const mocks = vi.hoisted(() => ({
  componentRegistry: {} as Record<
    string,
    {
      label: string;
      description: string;
      icon: React.ComponentType<{
        size?: number;
        strokeWidth?: number;
      }>;
    }
  >,
}));

vi.mock("../../../context/usehooks", () => ({
  useEditorConfig: () => ({
    components: mocks.componentRegistry,
  }),
}));

const HeadingIcon = ({
  size,
  strokeWidth,
}: {
  size?: number;
  strokeWidth?: number;
}) => (
  <svg
    data-testid="heading-icon"
    data-size={size}
    data-stroke-width={strokeWidth}
  />
);

const ButtonIcon = ({
  size,
  strokeWidth,
}: {
  size?: number;
  strokeWidth?: number;
}) => (
  <svg
    data-testid="button-icon"
    data-size={size}
    data-stroke-width={strokeWidth}
  />
);

beforeEach(() => {
  mocks.componentRegistry = {
    heading: {
      label: "제목",
      description: "제목을 추가합니다.",
      icon: HeadingIcon,
    },
    button: {
      label: "버튼",
      description: "버튼을 추가합니다.",
      icon: ButtonIcon,
    },
  };
});

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe("ComponentPanel", () => {
  it("컴포넌트 제목을 렌더링한다", () => {
    render(<ComponentPanel />);
    expect(screen.getByText("컴포넌트")).toBeInTheDocument();
  });
  
  it("드래그 안내 문구를 렌더링한다", () => {
    render(<ComponentPanel />);
    expect(
      screen.getByText(
        "추가할 컴포넌트를 드래그해서 캔버스 드랍존(+)에 놓으세요.",
      ),
    ).toBeInTheDocument();
  });

  it("registry의 모든 컴포넌트를 렌더링한다", () => {
    render(<ComponentPanel />);
    expect(screen.getByText("제목")).toBeInTheDocument();
    expect(screen.getByText("버튼")).toBeInTheDocument();
  });

  it("컴포넌트 설명을 렌더링한다", () => {
    render(<ComponentPanel />);
    expect(screen.getByText("제목을 추가합니다.")).toBeInTheDocument();
    expect(screen.getByText("버튼을 추가합니다.")).toBeInTheDocument();
  });

  it("registry 항목마다 button을 렌더링한다", () => {
    render(<ComponentPanel />);
    const buttons = screen.getAllByRole("button");
    expect(buttons).toHaveLength(2);
  });

  it("컴포넌트 button은 type button이다", () => {
    render(<ComponentPanel />);
    const buttons = screen.getAllByRole("button");
    buttons.forEach((button) => {
      expect(button).toHaveAttribute("type", "button");
    });
  });

  it("컴포넌트 button은 draggable이다", () => {
    render(<ComponentPanel />);
    const buttons = screen.getAllByRole("button");
    buttons.forEach((button) => {
      expect(button).toHaveAttribute("draggable", "true");
    });
  });

  it("registry의 icon을 렌더링한다", () => {
    render(<ComponentPanel />);
    expect(screen.getByTestId("heading-icon")).toBeInTheDocument();
    expect(screen.getByTestId("button-icon")).toBeInTheDocument();
  });

  it("icon에 size 17을 전달한다", () => {
    render(<ComponentPanel />);
    expect(screen.getByTestId("heading-icon")).toHaveAttribute(
      "data-size",
      "17",
    );
    expect(screen.getByTestId("button-icon")).toHaveAttribute(
      "data-size",
      "17",
    );
  });

  it("icon에 strokeWidth 1.8을 전달한다", () => {
    render(<ComponentPanel />);
    expect(screen.getByTestId("heading-icon")).toHaveAttribute(
      "data-stroke-width",
      "1.8",
    );
    expect(screen.getByTestId("button-icon")).toHaveAttribute(
      "data-stroke-width",
      "1.8",
    );
  });

  it("dragStart 시 effectAllowed를 copy로 설정한다", () => {
    render(<ComponentPanel />);
    const button = screen.getByRole("button", {
      name: /제목 제목을 추가합니다/,
    });
    const dataTransfer = {
      effectAllowed: "",
      setData: vi.fn(),
    };
    fireEvent.dragStart(button, {
      dataTransfer,
    });
    expect(dataTransfer.effectAllowed).toBe("copy");
  });

  it("heading dragStart 시 component type을 dataTransfer에 저장한다", () => {
    render(<ComponentPanel />);
    const button = screen.getByRole("button", {
      name: /제목 제목을 추가합니다/,
    });
    const setData = vi.fn();
    fireEvent.dragStart(button, {
      dataTransfer: {
        effectAllowed: "",
        setData,
      },
    });
    expect(setData).toHaveBeenCalledTimes(1);
    expect(setData).toHaveBeenCalledWith(
      "application/x-component-type",
      "heading",
    );
  });

  it("button dragStart 시 button type을 저장한다", () => {
    render(<ComponentPanel />);
    const button = screen.getByRole("button", {
      name: /버튼 버튼을 추가합니다/,
    });
    const setData = vi.fn();
    fireEvent.dragStart(button, {
      dataTransfer: {
        effectAllowed: "",
        setData,
      },
    });
    expect(setData).toHaveBeenCalledWith(
      "application/x-component-type",
      "button",
    );
  });

  it("컴포넌트 버튼 스타일을 적용한다", () => {
    render(<ComponentPanel />);
    const button = screen.getByRole("button", {
      name: /제목 제목을 추가합니다/,
    });
    expect(button).toHaveStyle({
      minHeight: "92px",
      padding: "10px",
      cursor: "grab",
      display: "flex",
      flexDirection: "column",
      alignItems: "flex-start",
      justifyContent: "center",
    });
  });

  it("컴포넌트 버튼 class를 적용한다", () => {
    render(<ComponentPanel />);
    const button = screen.getByRole("button", {
      name: /제목 제목을 추가합니다/,
    });
    expect(button).toHaveClass("btn", "btn-light", "border", "text-start");
  });

  it("registry가 비어있으면 컴포넌트 버튼을 렌더링하지 않는다", () => {
    mocks.componentRegistry = {};
    render(<ComponentPanel />);
    expect(screen.queryAllByRole("button")).toHaveLength(0);
    expect(screen.getByText("컴포넌트")).toBeInTheDocument();
  });

  it("registry 항목 수만큼 버튼을 렌더링한다", () => {
    mocks.componentRegistry = {
      heading: {
        label: "제목",
        description: "제목 컴포넌트",
        icon: HeadingIcon,
      },
      button: {
        label: "버튼",
        description: "버튼 컴포넌트",
        icon: ButtonIcon,
      },
      input: {
        label: "입력",
        description: "입력 컴포넌트",
        icon: HeadingIcon,
      },
    };
    render(<ComponentPanel />);
    expect(screen.getAllByRole("button")).toHaveLength(3);
  });
});
