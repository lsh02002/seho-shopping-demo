import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import ProjectCssModal from "./ProjectCssModal";

const mocks = vi.hoisted(() => ({
  codeEditor: vi.fn(),
}));

vi.mock("../utils/codeEditor", () => ({
  default: ({
    data,
    setData,
    height,
    placeholder,
  }: {
    data: string;
    setData: (value: string) => void;
    height: string;
    placeholder: string;
  }) => {
    mocks.codeEditor({
      data,
      setData,
      height,
      placeholder,
    });

    return (
      <textarea
        data-testid="code-editor"
        value={data}
        placeholder={placeholder}
        style={{
          height,
        }}
        onChange={(event) => setData(event.target.value)}
      />
    );
  },
}));

const createProps = (
  overrides: Partial<React.ComponentProps<typeof ProjectCssModal>> = {},
) => ({
  open: true,
  value: ".test { color: red; }",
  onChange: vi.fn(),
  onClose: vi.fn(),
  onSave: vi.fn(),
  ...overrides,
});

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe("ProjectCssModal", () => {
  it("open이 false면 렌더링하지 않는다", () => {
    const { container } = render(
      <ProjectCssModal
        {...createProps({
          open: false,
        })}
      />,
    );
    expect(container.firstChild).toBeNull();
  });

  it("open이 true면 modal을 표시한다", () => {
    render(<ProjectCssModal {...createProps()} />);
    expect(screen.getByText("프로젝트 Custom CSS")).toBeInTheDocument();
    expect(
      screen.getByRole("button", {
        name: "취소",
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", {
        name: "적용",
      }),
    ).toBeInTheDocument();
  });

  it("CodeEditor에 현재 CSS 값을 전달한다", () => {
    render(
      <ProjectCssModal
        {...createProps({
          value: ".hello { color: blue; }",
        })}
      />,
    );
    expect(mocks.codeEditor).toHaveBeenCalledWith(
      expect.objectContaining({
        data: ".hello { color: blue; }",
      }),
    );
  });

  it("CodeEditor에 height를 전달한다", () => {
    render(<ProjectCssModal {...createProps()} />);
    expect(mocks.codeEditor).toHaveBeenCalledWith(
      expect.objectContaining({
        height: "350px",
      }),
    );
  });

  it("CodeEditor에 placeholder를 전달한다", () => {
    render(<ProjectCssModal {...createProps()} />);
    expect(mocks.codeEditor).toHaveBeenCalledWith(
      expect.objectContaining({
        placeholder: `.builder-preview {
  background: #f8f9fa;
}`,
      }),
    );
  });

  it("CodeEditor 값을 변경하면 onChange를 호출한다", () => {
    const props = createProps();
    render(<ProjectCssModal {...props} />);
    fireEvent.change(screen.getByTestId("code-editor"), {
      target: {
        value: ".changed { display: flex; }",
      },
    });
    expect(props.onChange).toHaveBeenCalledTimes(1);
    expect(props.onChange).toHaveBeenCalledWith(".changed { display: flex; }");
  });

  it("취소 버튼을 클릭하면 onClose를 호출한다", () => {
    const props = createProps();
    render(<ProjectCssModal {...props} />);
    fireEvent.click(
      screen.getByRole("button", {
        name: "취소",
      }),
    );
    expect(props.onClose).toHaveBeenCalledTimes(1);
    expect(props.onSave).not.toHaveBeenCalled();
  });

  it("상단 닫기 버튼을 클릭하면 onClose를 호출한다", () => {
    const props = createProps();
    const { container } = render(<ProjectCssModal {...props} />);
    const closeButton = container.querySelector(".btn-close");
    expect(closeButton).not.toBeNull();
    fireEvent.click(closeButton!);
    expect(props.onClose).toHaveBeenCalledTimes(1);
  });

  it("적용 버튼을 클릭하면 onSave를 호출한다", () => {
    const props = createProps();
    render(<ProjectCssModal {...props} />);
    fireEvent.click(
      screen.getByRole("button", {
        name: "적용",
      }),
    );
    expect(props.onSave).toHaveBeenCalledTimes(1);
    expect(props.onClose).not.toHaveBeenCalled();
  });

  it("modal과 backdrop을 렌더링한다", () => {
    const { container } = render(<ProjectCssModal {...createProps()} />);
    expect(container.querySelector(".modal.fade.show")).toBeInTheDocument();
    expect(
      container.querySelector(".modal-backdrop.fade.show"),
    ).toBeInTheDocument();
  });

  it("modal과 backdrop에 zIndex를 적용한다", () => {
    const { container } = render(<ProjectCssModal {...createProps()} />);
    expect(container.querySelector(".modal.fade.show")).toHaveStyle({
      display: "block",
      zIndex: "1060",
    });
    expect(container.querySelector(".modal-backdrop.fade.show")).toHaveStyle({
      zIndex: "1055",
    });
  });
});
