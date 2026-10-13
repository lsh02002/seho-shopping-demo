import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { CanvasViewport, ServerSaveStatus } from "../../../types/types";
import type { ComponentRegistry } from "../registry/componentRegistry";
import ProjectToolbar from "./ProjectToolbar";

const mocks = vi.hoisted(() => ({
  componentRegistry: {
    button: {
      type: "button",
    },
  } as unknown as ComponentRegistry,
}));

vi.mock("../../../context/usehooks", () => ({
  useEditorConfig: () => ({
    components: mocks.componentRegistry,
  }),
}));

const createProps = (
  overrides: Partial<React.ComponentProps<typeof ProjectToolbar>> = {},
) => ({
  previewMode: false,
  onCreateNewProject: vi.fn(),
  setShowComponentCodeModal: vi.fn(),
  isMobile: false,
  canvasViewport: "desktop" as CanvasViewport,
  onCanvasViewportChange: vi.fn(),
  snapEnabled: true,
  gridSize: 10,
  canUndo: true,
  canRedo: true,
  hasUnsavedChanges: false,
  hasOneSelectedComponent: true,
  lastAutoSavedAt: null,
  onClearSelection: vi.fn(),
  setPreviewMode: vi.fn(),
  onSnapEnabledChange: vi.fn(),
  onGridSizeChange: vi.fn(),
  onOpenProjectCss: vi.fn(),
  onUndo: vi.fn(),
  onRedo: vi.fn(),
  onSaveProject: vi.fn(),
  onLoadProject: vi.fn(),
  onDownloadHtml: vi.fn(),
  onOpenProjectTemplate: vi.fn(),
  onOpenSelectedTemplate: vi.fn(),
  onLoadTemplate: vi.fn(),
  serverSaveStatus: "idle" as ServerSaveStatus,
  publishing: false,
  onServerSave: vi.fn(),
  onPublish: vi.fn(),
  handleResetToDefault: vi.fn(),
  ...overrides,
});

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe("ProjectToolbar", () => {
  it("편집 상태에서는 미리보기 버튼을 표시한다", () => {
    render(<ProjectToolbar {...createProps()} />);
    expect(
      screen.getByRole("button", {
        name: /미리보기/,
      }),
    ).toBeInTheDocument();
  });

  it("preview 상태에서는 편집모드 버튼을 표시한다", () => {
    render(
      <ProjectToolbar
        {...createProps({
          previewMode: true,
        })}
      />,
    );
    expect(
      screen.getByRole("button", {
        name: /편집모드/,
      }),
    ).toBeInTheDocument();
  });

  it("미리보기 버튼을 클릭하면 previewMode를 반전한다", () => {
    const setPreviewMode = vi.fn(
      (updater: boolean | ((value: boolean) => boolean)) => {
        if (typeof updater === "function") {
          expect(updater(false)).toBe(true);
        }
      },
    );
    render(
      <ProjectToolbar
        {...createProps({
          setPreviewMode,
        })}
      />,
    );
    fireEvent.click(
      screen.getByRole("button", {
        name: /미리보기/,
      }),
    );
    expect(setPreviewMode).toHaveBeenCalledTimes(1);
  });

  it("미리보기로 전환하면 selection을 초기화한다", () => {
    const onClearSelection = vi.fn();
    const setPreviewMode = vi.fn(
      (updater: boolean | ((value: boolean) => boolean)) => {
        if (typeof updater === "function") {
          updater(false);
        }
      },
    );
    render(
      <ProjectToolbar
        {...createProps({
          setPreviewMode,
          onClearSelection,
        })}
      />,
    );
    fireEvent.click(
      screen.getByRole("button", {
        name: /미리보기/,
      }),
    );
    expect(onClearSelection).toHaveBeenCalledTimes(1);
  });

  it("편집모드로 돌아갈 때는 selection을 초기화하지 않는다", () => {
    const onClearSelection = vi.fn();
    const setPreviewMode = vi.fn(
      (updater: boolean | ((value: boolean) => boolean)) => {
        if (typeof updater === "function") {
          expect(updater(true)).toBe(false);
        }
      },
    );
    render(
      <ProjectToolbar
        {...createProps({
          previewMode: true,
          setPreviewMode,
          onClearSelection,
        })}
      />,
    );
    fireEvent.click(
      screen.getByRole("button", {
        name: /편집모드/,
      }),
    );
    expect(onClearSelection).not.toHaveBeenCalled();
  });

  it("스냅 checkbox 상태를 표시한다", () => {
    render(
      <ProjectToolbar
        {...createProps({
          snapEnabled: true,
        })}
      />,
    );
    expect(
      screen.getByRole("checkbox", {
        name: "스냅",
      }),
    ).toBeChecked();
  });

  it("스냅 상태 변경 시 값을 전달한다", () => {
    const props = createProps({
      snapEnabled: false,
    });
    render(<ProjectToolbar {...props} />);
    fireEvent.click(
      screen.getByRole("checkbox", {
        name: "스냅",
      }),
    );
    expect(props.onSnapEnabledChange).toHaveBeenCalledWith(true);
  });

  it("스냅이 꺼져 있으면 grid size를 비활성화한다", () => {
    render(
      <ProjectToolbar
        {...createProps({
          snapEnabled: false,
        })}
      />,
    );
    expect(screen.getByRole("combobox")).toBeDisabled();
  });

  it("스냅이 켜져 있으면 grid size를 활성화한다", () => {
    render(
      <ProjectToolbar
        {...createProps({
          snapEnabled: true,
        })}
      />,
    );
    expect(screen.getByRole("combobox")).toBeEnabled();
  });

  it("grid size를 변경하면 숫자로 전달한다", () => {
    const props = createProps();
    render(<ProjectToolbar {...props} />);
    fireEvent.change(screen.getByRole("combobox"), {
      target: {
        value: "25",
      },
    });
    expect(props.onGridSizeChange).toHaveBeenCalledWith(25);
  });

  it("CSS 버튼을 클릭하면 project CSS modal을 연다", () => {
    const props = createProps();
    render(<ProjectToolbar {...props} />);
    fireEvent.click(
      screen.getByRole("button", {
        name: "CSS",
      }),
    );
    expect(props.onOpenProjectCss).toHaveBeenCalledTimes(1);
  });

  it("code 버튼을 클릭하면 component code modal을 연다", () => {
    const props = createProps();
    render(<ProjectToolbar {...props} />);
    fireEvent.click(
      screen.getByRole("button", {
        name: "</>",
      }),
    );
    expect(props.setShowComponentCodeModal).toHaveBeenCalledWith(true);
  });

  it("canUndo가 false면 Undo를 비활성화한다", () => {
    render(
      <ProjectToolbar
        {...createProps({
          canUndo: false,
        })}
      />,
    );
    expect(
      screen.getByRole("button", {
        name: /Undo/,
      }),
    ).toBeDisabled();
  });

  it("canRedo가 false면 Redo를 비활성화한다", () => {
    render(
      <ProjectToolbar
        {...createProps({
          canRedo: false,
        })}
      />,
    );
    expect(
      screen.getByRole("button", {
        name: /Redo/,
      }),
    ).toBeDisabled();
  });

  it("Undo와 Redo를 호출한다", () => {
    const props = createProps();
    render(<ProjectToolbar {...props} />);
    fireEvent.click(
      screen.getByRole("button", {
        name: /Undo/,
      }),
    );
    fireEvent.click(
      screen.getByRole("button", {
        name: /Redo/,
      }),
    );
    expect(props.onUndo).toHaveBeenCalledTimes(1);
    expect(props.onRedo).toHaveBeenCalledTimes(1);
  });

  it("새프로젝트 버튼을 클릭하면 onCreateNewProject를 호출한다", () => {
    const props = createProps();
    render(<ProjectToolbar {...props} />);
    fireEvent.click(
      screen.getByRole("button", {
        name: /새프로젝트/,
      }),
    );
    expect(props.onCreateNewProject).toHaveBeenCalledTimes(1);
  });

  it("프로젝트 저장 버튼을 클릭하면 저장한다", () => {
    const props = createProps();
    render(<ProjectToolbar {...props} />);
    fireEvent.click(
      screen.getByRole("button", {
        name: /프로젝트저장/,
      }),
    );
    expect(props.onSaveProject).toHaveBeenCalledTimes(1);
  });

  it("저장되지 않은 변경사항이 있으면 표시한다", () => {
    render(
      <ProjectToolbar
        {...createProps({
          hasUnsavedChanges: true,
        })}
      />,
    );
    expect(
      screen.getByTitle("저장되지 않은 변경사항 있음"),
    ).toBeInTheDocument();
  });

  it("저장되지 않은 변경사항이 없으면 표시하지 않는다", () => {
    render(
      <ProjectToolbar
        {...createProps({
          hasUnsavedChanges: false,
        })}
      />,
    );
    expect(
      screen.queryByTitle("저장되지 않은 변경사항 있음"),
    ).not.toBeInTheDocument();
  });

  it("프로젝트 파일을 선택하면 onLoadProject를 호출한다", () => {
    const props = createProps();
    const { container } = render(<ProjectToolbar {...props} />);
    const input = container.querySelector<HTMLInputElement>(
      'input[accept=".json,application/json"]',
    )!;
    const file = new File(["{}"], "project.json", {
      type: "application/json",
    });
    fireEvent.change(input, {
      target: {
        files: [file],
      },
    });
    expect(props.onLoadProject).toHaveBeenCalledTimes(1);
  });

  it("HTML 다운로드 버튼을 클릭하면 다운로드한다", () => {
    const props = createProps();
    render(<ProjectToolbar {...props} />);
    fireEvent.click(
      screen.getByRole("button", {
        name: "HTML 다운로드",
      }),
    );
    expect(props.onDownloadHtml).toHaveBeenCalledTimes(1);
  });

  it("전체 템플릿 버튼을 클릭하면 project template을 연다", () => {
    const props = createProps();
    render(<ProjectToolbar {...props} />);
    fireEvent.click(
      screen.getByRole("button", {
        name: "전체 템플릿",
      }),
    );
    expect(props.onOpenProjectTemplate).toHaveBeenCalledTimes(1);
  });

  it("선택 component가 없으면 선택 템플릿을 비활성화한다", () => {
    render(
      <ProjectToolbar
        {...createProps({
          hasOneSelectedComponent: false,
        })}
      />,
    );
    expect(
      screen.getByRole("button", {
        name: "선택 템플릿",
      }),
    ).toBeDisabled();
  });

  it("선택 component가 있으면 선택 템플릿을 열 수 있다", () => {
    const props = createProps({
      hasOneSelectedComponent: true,
    });
    render(<ProjectToolbar {...props} />);
    fireEvent.click(
      screen.getByRole("button", {
        name: "선택 템플릿",
      }),
    );
    expect(props.onOpenSelectedTemplate).toHaveBeenCalledTimes(1);
  });

  it("template 파일을 선택하면 registry와 event를 전달한다", () => {
    const props = createProps();
    const { container } = render(<ProjectToolbar {...props} />);
    const input = container.querySelector<HTMLInputElement>(
      'input[accept=".pbtpl,.json,application/json"]',
    )!;
    const file = new File(["{}"], "template.pbtpl");
    fireEvent.change(input, {
      target: {
        files: [file],
      },
    });
    expect(props.onLoadTemplate).toHaveBeenCalledTimes(1);
    expect(props.onLoadTemplate).toHaveBeenCalledWith(
      mocks.componentRegistry,
      expect.anything(),
    );
  });

  it("desktop viewport 버튼을 클릭하면 desktop을 전달한다", () => {
    const props = createProps();
    render(<ProjectToolbar {...props} />);
    fireEvent.click(screen.getByTitle("Desktop - 1100px"));
    expect(props.onCanvasViewportChange).toHaveBeenCalledWith("desktop");
  });

  it("tablet viewport 버튼을 클릭하면 tablet을 전달한다", () => {
    const props = createProps();
    render(<ProjectToolbar {...props} />);
    fireEvent.click(screen.getByTitle("Tablet - 768px"));
    expect(props.onCanvasViewportChange).toHaveBeenCalledWith("tablet");
  });

  it("mobile viewport 버튼을 클릭하면 mobile을 전달한다", () => {
    const props = createProps();
    render(<ProjectToolbar {...props} />);
    fireEvent.click(screen.getByTitle("Mobile - 420px"));
    expect(props.onCanvasViewportChange).toHaveBeenCalledWith("mobile");
  });

  it("mobile 환경에서는 viewport 버튼을 표시하지 않는다", () => {
    render(
      <ProjectToolbar
        {...createProps({
          isMobile: true,
        })}
      />,
    );
    expect(screen.queryByTitle("Desktop - 1100px")).not.toBeInTheDocument();
    expect(screen.queryByTitle("Tablet - 768px")).not.toBeInTheDocument();
    expect(screen.queryByTitle("Mobile - 420px")).not.toBeInTheDocument();
  });

  it("현재 viewport 버튼에 active class를 적용한다", () => {
    render(
      <ProjectToolbar
        {...createProps({
          canvasViewport: "tablet",
        })}
      />,
    );
    expect(screen.getByTitle("Tablet - 768px")).toHaveClass("btn-secondary");
    expect(screen.getByTitle("Desktop - 1100px")).toHaveClass(
      "btn-outline-secondary",
    );
  });

  it("자동 저장 시간이 없으면 대기 상태를 표시한다", () => {
    render(
      <ProjectToolbar
        {...createProps({
          lastAutoSavedAt: null,
        })}
      />,
    );
    expect(screen.getByText("자동 저장 대기")).toBeInTheDocument();
  });

  it("자동 저장 시간이 있으면 저장 시간을 표시한다", () => {
    const lastAutoSavedAt = "2026-09-25T01:30:00.000Z";
    render(
      <ProjectToolbar
        {...createProps({
          lastAutoSavedAt,
        })}
      />,
    );
    const expectedTime = new Date(lastAutoSavedAt).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
    expect(screen.getByText(`자동 저장 ${expectedTime}`)).toBeInTheDocument();
  });

  it("자동 저장 시간 전체 값을 title로 표시한다", () => {
    const lastAutoSavedAt = "2026-09-25T01:30:00.000Z";
    render(
      <ProjectToolbar
        {...createProps({
          lastAutoSavedAt,
        })}
      />,
    );
    expect(
      screen.getByTitle(new Date(lastAutoSavedAt).toLocaleString()),
    ).toBeInTheDocument();
  });
});
