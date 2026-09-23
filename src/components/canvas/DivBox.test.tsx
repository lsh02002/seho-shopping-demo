import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, it, vi, expect } from "vitest";
import type { ComponentLayout } from "../../types/types";
import DivBox from "./DivBox";

vi.mock("./EditMenuBox", () => ({
  default: ({
    onEdit,
    onCopy,
    onDelete,
  }: {
    onEdit: (event: React.MouseEvent<HTMLButtonElement>) => void;
    onCopy: (event: React.MouseEvent<HTMLButtonElement>) => void;
    onDelete: (event: React.MouseEvent<HTMLButtonElement>) => void;
  }) => (
    <div data-testid="edit-menu-box">
      <button onClick={onEdit}>Edit</button>
      <button onClick={onCopy}>Copy</button>
      <button onClick={onDelete}>Delete</button>
    </div>
  ),
}));

afterEach(() => {
  cleanup();
});

beforeEach(() => {
  vi.clearAllMocks();

  Object.defineProperty(HTMLElement.prototype, "setPointerCapture", {
    configurable: true,
    value: vi.fn(),
  });

  Object.defineProperty(HTMLElement.prototype, "releasePointerCapture", {
    configurable: true,
    value: vi.fn(),
  });

  Object.defineProperty(HTMLElement.prototype, "hasPointerCapture", {
    configurable: true,
    value: vi.fn(() => true),
  });
});

const createLayout = (
  overrides: Partial<ComponentLayout> = {},
): ComponentLayout => ({
  position: "relative",
  widthMode: "auto",
  heightMode: "auto",
  ...overrides,
});

const createProps = (layout: ComponentLayout = createLayout()) => ({
  previewMode: false,
  isSelected: false,
  layout,
  positionContextId: "container-1",
  onLayoutChange: vi.fn(),
  onComponentSelect: vi.fn(),
  onEdit: vi.fn(),
  onCopy: vi.fn(),
  onDelete: vi.fn(),
  onToolbarVisibleChange: vi.fn(),
  snapLayout: vi.fn((nextLayout: Partial<ComponentLayout>) => nextLayout),
});

const getLayoutBox = (container: HTMLElement) =>
  container.querySelector<HTMLElement>("[data-layout-box]") as HTMLElement;

describe("DivBox", () => {
  it("children을 렌더링한다", () => {
    const props = createProps();

    render(<DivBox {...props}>내용</DivBox>);

    expect(screen.getByText("내용")).toBeInTheDocument();
  });

  it("data-layout-box를 렌더링한다", () => {
    const props = createProps();

    const { container } = render(<DivBox {...props}>내용</DivBox>);

    expect(getLayoutBox(container)).toHaveAttribute("data-layout-box");
  });

  it("positionContextId를 attribute에 설정한다", () => {
    const props = createProps();

    const { container } = render(<DivBox {...props}>내용</DivBox>);

    expect(getLayoutBox(container)).toHaveAttribute(
      "data-position-context-id",
      "container-1",
    );
  });

  it("선택된 경우 is-selected 클래스를 적용한다", () => {
    const props = createProps();

    const { container } = render(
      <DivBox {...props} isSelected={true}>
        내용
      </DivBox>,
    );

    expect(getLayoutBox(container)).toHaveClass("is-selected");
  });

  it("widthMode가 auto이면 d-inline-block을 적용한다", () => {
    const props = createProps({ widthMode: "auto" });

    const { container } = render(<DivBox {...props}>내용</DivBox>);

    expect(getLayoutBox(container)).toHaveClass("d-inline-block");
  });

  it("widthMode가 auto가 아니면 d-block을 적용한다", () => {
    const props = createProps({ widthMode: "fixed" });

    const { container } = render(<DivBox {...props}>내용</DivBox>);

    expect(getLayoutBox(container)).toHaveClass("d-block");
  });

  it("선택된 Edit 모드에서는 파란 outline을 적용한다", () => {
    const props = createProps();

    const { container } = render(
      <DivBox {...props} isSelected={true}>
        내용
      </DivBox>,
    );

    expect(getLayoutBox(container)).toHaveStyle({
      outline: "2px solid #0d6efd",
      outlineOffset: "2px",
    });
  });

  it("Preview 모드에서는 선택 outline을 적용하지 않는다", () => {
    const props = createProps();

    const { container } = render(
      <DivBox {...props} isSelected={true} previewMode={true}>
        내용
      </DivBox>,
    );

    expect(getLayoutBox(container)).not.toHaveStyle({
      outline: "2px solid #0d6efd",
    });
  });

  it("자기 영역 클릭 시 컴포넌트를 선택한다", () => {
    const props = createProps();

    const { container } = render(<DivBox {...props}>내용</DivBox>);

    fireEvent.click(getLayoutBox(container));

    expect(props.onComponentSelect).toHaveBeenCalledWith(false);
  });

  it("ctrl 클릭 시 multiple selection을 전달한다", () => {
    const props = createProps();

    const { container } = render(<DivBox {...props}>내용</DivBox>);

    fireEvent.click(getLayoutBox(container), { ctrlKey: true });

    expect(props.onComponentSelect).toHaveBeenCalledWith(true);
  });

  it("meta 클릭 시 multiSelect true를 전달한다", () => {
    const props = createProps();

    const { container } = render(<DivBox {...props}>내용</DivBox>);

    fireEvent.click(getLayoutBox(container), { metaKey: true });

    expect(props.onComponentSelect).toHaveBeenCalledWith(true);
  });

  it("Preview 모드에서는 클릭으로 선택하지 않는다", () => {
    const props = createProps();

    const { container } = render(
      <DivBox {...props} previewMode={true}>
        내용
      </DivBox>,
    );

    fireEvent.click(getLayoutBox(container));

    expect(props.onComponentSelect).not.toHaveBeenCalled();
  });

  it("중첩 DivBox 클릭 시 부모 DivBox를 선택하지 않는다", () => {
    const parentProps = createProps();
    const childProps = createProps();

    const { container } = render(
      <DivBox {...parentProps}>
        <DivBox {...childProps}>내용</DivBox>
      </DivBox>,
    );

    const boxes = container.querySelectorAll("[data-layout-box]");

    fireEvent.click(boxes[1]);

    expect(childProps.onComponentSelect).toHaveBeenCalled();
    expect(parentProps.onComponentSelect).not.toHaveBeenCalled();
  });

  it("hover 시 편집 메뉴를 표시한다", () => {
    const props = createProps();

    const { container } = render(<DivBox {...props}>내용</DivBox>);

    const box = getLayoutBox(container);
    fireEvent.mouseMove(box);

    expect(screen.getByTestId("edit-menu-box")).toBeInTheDocument();
    expect(props.onToolbarVisibleChange).toHaveBeenCalledWith(true);
  });

  it("mouseLeave 시 편집 메뉴를 숨긴다", () => {
    const props = createProps();

    const { container } = render(<DivBox {...props}>내용</DivBox>);

    const box = getLayoutBox(container);

    fireEvent.mouseMove(box);
    expect(screen.queryByTestId("edit-menu-box")).toBeInTheDocument();

    fireEvent.mouseLeave(box);
    expect(screen.queryByTestId("edit-menu-box")).not.toBeInTheDocument();

    expect(props.onToolbarVisibleChange).toHaveBeenCalledWith(false);
  });

  it("Preview 모드에서는 hover 편집 메뉴를 표시하지 않는다", () => {
    const props = createProps();

    const { container } = render(
      <DivBox {...props} previewMode={true}>
        내용
      </DivBox>,
    );

    fireEvent.mouseMove(getLayoutBox(container));

    expect(screen.queryByTestId("edit-menu-box")).not.toBeInTheDocument();
  });

  it("편집 버튼 클릭 시 onEdit 호출한다", () => {
    const props = createProps();

    const { container } = render(<DivBox {...props}>내용</DivBox>);

    fireEvent.mouseMove(getLayoutBox(container));
    fireEvent.click(screen.getByRole("button", { name: "Edit" }));

    expect(props.onEdit).toHaveBeenCalledTimes(1);
  });

  it("복사 버튼 클릭 시 onCopy 호출한다", () => {
    const props = createProps();

    const { container } = render(<DivBox {...props}>내용</DivBox>);

    fireEvent.mouseMove(getLayoutBox(container));
    fireEvent.click(screen.getByRole("button", { name: "Copy" }));

    expect(props.onCopy).toHaveBeenCalledTimes(1);
  });

  it("삭제 버튼 클릭 시 onDelete 호출한다", () => {
    const props = createProps();

    const { container } = render(<DivBox {...props}>내용</DivBox>);

    fireEvent.mouseMove(getLayoutBox(container));
    fireEvent.click(screen.getByRole("button", { name: "Delete" }));

    expect(props.onDelete).toHaveBeenCalledTimes(1);
  });

  it("absolute 컴포넌트는 자유 위치 이동 버튼을 표시한다", () => {
    const props = createProps(
      createLayout({ position: "absolute", x: 10, y: 20 }),
    );

    render(<DivBox {...props}>내용</DivBox>);

    expect(
      screen.getByRole("button", { name: "자유 위치 이동" }),
    ).toBeInTheDocument();
  });

  it("relative 컴포넌트는 자유 위치 이동 버튼을 표시하지 않는다", () => {
    const props = createProps(createLayout({ position: "relative" }));

    render(<DivBox {...props}>내용</DivBox>);

    expect(
      screen.queryByRole("button", { name: "자유 위치 이동" }),
    ).not.toBeInTheDocument();
  });

  it("Preview 모드에서는 absolute여도 자유 위치 이동 버튼을 표시하지 않는다", () => {
    const props = createProps(createLayout({ position: "absolute" }));

    render(
      <DivBox {...props} previewMode={true}>
        내용
      </DivBox>,
    );

    expect(
      screen.queryByRole("button", { name: "자유 위치 이동" }),
    ).not.toBeInTheDocument();
  });

  it("absolute 위치 이동 시 snapLayout을 적용한다", () => {
    const props = createProps(
      createLayout({ position: "absolute", x: 100, y: 50 }),
    );

    props.snapLayout.mockImplementation((layout) => {
      return {
        ...layout,
        x: 130,
        y: 80,
      };
    });

    render(<DivBox {...props}>내용</DivBox>);

    const button = screen.getByRole("button", { name: "자유 위치 이동" });
    fireEvent.pointerDown(button, { pointerId: 1, clientX: 10, clientY: 20 });
    fireEvent.pointerMove(button, { pointerId: 1, clientX: 40, clientY: 50 });

    expect(props.snapLayout).toHaveBeenCalledWith({
      x: 130,
      y: 80,
    });
  });

  it("absolute 위치 이동 완료시 최종 위치를 history와 함께 저장한다", () => {
    const props = createProps(
      createLayout({ position: "absolute", x: 100, y: 50 }),
    );

    render(<DivBox {...props}>내용</DivBox>);

    const button = screen.getByRole("button", { name: "자유 위치 이동" });
    fireEvent.pointerDown(button, { pointerId: 1, clientX: 10, clientY: 20 });
    fireEvent.pointerMove(button, { pointerId: 1, clientX: 40, clientY: 60 });
    fireEvent.pointerUp(button, { pointerId: 1, clientX: 40, clientY: 60 });

    expect(props.onLayoutChange).toHaveBeenCalledWith(
      {
        x: 130,
        y: 90,
      },
      true,
    );
  });

  it("widthMode fixed이고 선택되면 좌우 resize을 렌더링한다", () => {
    const props = createProps(createLayout({ widthMode: "fixed", width: 200 }));

    const { container } = render(
      <DivBox {...props} isSelected={true}>
        내용
      </DivBox>,
    );

    expect(container.querySelectorAll(`[style*="ew-resize"]`)).toHaveLength(2);
  });

  it("heightMode fixed이고 선택되면 상하 resize을 렌더링한다", () => {
    const props = createProps(
      createLayout({ heightMode: "fixed", height: 100 }),
    );

    const { container } = render(
      <DivBox {...props} isSelected={true}>
        내용
      </DivBox>,
    );

    expect(container.querySelectorAll(`[style*="ns-resize"]`)).toHaveLength(2);
  });

  it("선택되지 않으면 resize handle을 렌더링하지 않는다", () => {
    const props = createProps(
      createLayout({
        widthMode: "fixed",
        width: 200,
        heightMode: "fixed",
        height: 100,
      }),
    );

    const { container } = render(<DivBox {...props}>내용</DivBox>);

    expect(container.querySelectorAll(`[style*="resize"]`)).toHaveLength(0);
  });

  it("Preview에서는 선택되어도 resize handle을 렌더링하지 않는다", () => {
    const props = createProps(
      createLayout({
        widthMode: "fixed",
        width: 200,
        heightMode: "fixed",
        height: 100,
      }),
    );

    const { container } = render(
      <DivBox {...props} isSelected={true} previewMode={true}>
        <span>내용</span>
      </DivBox>,
    );

    expect(container.querySelectorAll(`[style*="resize"]`)).toHaveLength(0);
  });

  it("오른쪽 resize 중 width를 history 없이 변경하고 완료 시 history를 저장한다", () => {
    const props = createProps(createLayout({ widthMode: "fixed", width: 100 }));

    const { container } = render(
      <DivBox {...props} isSelected={true}>
        내용
      </DivBox>,
    );

    const box = getLayoutBox(container);

    vi.spyOn(box, "getBoundingClientRect").mockReturnValue({
      x: 0,
      y: 0,
      width: 200,
      height: 100,
      top: 0,
      left: 0,
      right: 200,
      bottom: 100,
      toJSON: () => {},
    });

    const handles = Array.from(
      container.querySelectorAll(`[style*="ew-resize"]`),
    );
    const rightHandle = handles[1] as HTMLElement;

    fireEvent.pointerDown(rightHandle, {
      pointerId: 2,
      clientX: 100,
      clientY: 0,
    });
    fireEvent.pointerMove(rightHandle, {
      pointerId: 2,
      clientX: 150,
      clientY: 0,
    });

    expect(props.onLayoutChange).toHaveBeenCalledWith(
      {
        width: 250,
      },
      false,
    );

    fireEvent.pointerUp(rightHandle, {
      pointerId: 2,
      clientX: 150,
      clientY: 0,
    });
    expect(props.onLayoutChange).toHaveBeenCalledWith(
      {
        width: 250,
      },
      true,
    );
  });

  it("bottom resize 시 height를 변경한다", () => {
    const props = createProps(
      createLayout({ heightMode: "fixed", height: 100 }),
    );

    const { container } = render(
      <DivBox {...props} isSelected={true}>
        내용
      </DivBox>,
    );

    const box = getLayoutBox(container);

    vi.spyOn(box, "getBoundingClientRect").mockReturnValue({
      x: 0,
      y: 0,
      width: 200,
      height: 100,
      top: 0,
      left: 0,
      right: 200,
      bottom: 100,
      toJSON: () => {},
    });

    const handles = container.querySelectorAll(`[style*="ns-resize"]`);
    const bottomHandle = handles[1] as HTMLElement;

    fireEvent.pointerDown(bottomHandle, {
      pointerId: 2,
      clientX: 0,
      clientY: 100,
    });
    fireEvent.pointerMove(bottomHandle, {
      pointerId: 2,
      clientX: 0,
      clientY: 140,
    });

    expect(props.onLayoutChange).toHaveBeenCalledWith(
      {
        height: 140,
      },
      false,
    );

    fireEvent.pointerUp(bottomHandle, { pointerId: 2 });
    expect(props.onLayoutChange).toHaveBeenCalledWith(
      {
        height: 140,
      },
      true,
    );
  });

  it("absolute 왼쪽 resize 시 width와 x를 함께 변경한다", () => {
    const props = createProps(
      createLayout({
        position: "absolute",
        widthMode: "fixed",
        width: 200,
        x: 100,
        y: 50,
      }),
    );

    const { container } = render(
      <DivBox {...props} isSelected={true}>
        내용
      </DivBox>,
    );

    const box = getLayoutBox(container);

    vi.spyOn(box, "getBoundingClientRect").mockReturnValue({
      x: 100,
      y: 50,
      width: 200,
      height: 100,
      top: 50,
      left: 100,
      right: 300,
      bottom: 150,
      toJSON: () => {},
    });

    const handles = container.querySelectorAll(`[style*="ew-resize"]`);
    const leftHandle = handles[0] as HTMLElement;

    fireEvent.pointerDown(leftHandle, {
      pointerId: 3,
      clientX: 100,
      clientY: 0,
    });
    fireEvent.pointerMove(leftHandle, {
      pointerId: 3,
      clientX: 120,
      clientY: 0,
    });

    expect(props.onLayoutChange).toHaveBeenCalledWith(
      {
        width: 180,
        x: 120,
      },
      false,
    );

    fireEvent.pointerUp(leftHandle, {
      pointerId: 3,
    });

    expect(props.onLayoutChange).toHaveBeenCalledWith(
      {
        width: 180,
        x: 120,
      },
      true,
    );
  });

  it("resize cancel 시 원래 layout으로 복구한다", () => {
    const props = createProps(
      createLayout({
        widthMode: "fixed",
        width: 200,
      }),
    );

    const { container } = render(
      <DivBox {...props} isSelected={true}>
        내용
      </DivBox>,
    );

    const box = getLayoutBox(container);

    vi.spyOn(box, "getBoundingClientRect").mockReturnValue({
      x: 0,
      y: 0,
      width: 200,
      height: 100,
      top: 0,
      left: 0,
      right: 200,
      bottom: 100,
      toJSON: () => {},
    });

    const handles = container.querySelectorAll(`[style*="ew-resize"]`);
    const leftHandle = handles[0] as HTMLElement;

    fireEvent.pointerDown(leftHandle, {
      pointerId: 4,
      clientX: 100,
      clientY: 0,
    });
    fireEvent.pointerMove(leftHandle, {
      pointerId: 4,
      clientX: 50,
      clientY: 0,
    });

    fireEvent.pointerCancel(leftHandle, {
      pointerId: 4,
    });

    expect(props.onLayoutChange).toHaveBeenCalledWith(
      {
        width: 200,
      },
      false,
    );
  });

  it("touch pointerUp 시 컴포넌트를 선택한다", () => {
    const props = createProps();

    const { container } = render(<DivBox {...props}>내용</DivBox>);

    fireEvent.pointerUp(getLayoutBox(container), {
      pointerType: "touch",
      pointerId: 1,
    });

    expect(props.onComponentSelect).toHaveBeenCalledTimes(1);
  });

  it("mouse pointerUp은 컴포넌트를 선택하지 않는다", () => {
    const props = createProps();

    const { container } = render(<DivBox {...props}>내용</DivBox>);

    fireEvent.pointerUp(getLayoutBox(container), {
      pointerType: "mouse",
      pointerId: 1,
    });

    expect(props.onComponentSelect).not.toHaveBeenCalled();
  });
});
