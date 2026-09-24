import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { ComponentLayout } from "../../../../types/types";
import EditWidthFields from "./EditWidthFields";

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

const createProps = (
  editLayout: ComponentLayout = {
    widthMode: "auto",
  },
) => ({
  editLayout,
  setEditLayout: vi.fn(),
  onLayoutChange: vi.fn(),
  hideResizeMessage: vi.fn(),
  widthApplied: false,
  setWidthApplied: vi.fn(),
});

describe("EditWidthFields", () => {
  it("Width label을 렌더링한다", () => {
    const props = createProps();
    render(<EditWidthFields {...props} />);
    expect(screen.getByText("Width")).toBeInTheDocument();
  });

  it("widthMode가 없으면 auto를 선택한다", () => {
    const props = createProps({});
    render(<EditWidthFields {...props} />);
    expect(screen.getByRole("combobox")).toHaveValue("auto");
  });

  it.each(["auto", "fill", "fixed"] as const)(
    "%s widthMode를 표시한다",
    (widthMode) => {
      const props = createProps({
        widthMode,
      });
      render(<EditWidthFields {...props} />);
      expect(screen.getByRole("combobox")).toHaveValue(widthMode);
    },
  );

  it("모든 widthMode 옵션을 렌더링한다", () => {
    const props = createProps();
    render(<EditWidthFields {...props} />);
    const options = screen.getAllByRole("option");
    expect(options).toHaveLength(3);
    expect(options[0]).toHaveValue("auto");
    expect(options[0]).toHaveTextContent("Auto");
    expect(options[1]).toHaveValue("fill");
    expect(options[1]).toHaveTextContent("Fill");
    expect(options[2]).toHaveValue("fixed");
    expect(options[2]).toHaveTextContent("Fixed");
  });

  it("widthMode 변경 시 resize 안내를 숨긴다", () => {
    const props = createProps();
    render(<EditWidthFields {...props} />);
    fireEvent.change(screen.getByRole("combobox"), {
      target: {
        value: "fill",
      },
    });
    expect(props.hideResizeMessage).toHaveBeenCalledTimes(1);
  });

  it("fixed로 변경하면 기존 width를 사용한다", () => {
    const props = createProps({
      widthMode: "auto",
      width: 450,
    });
    render(<EditWidthFields {...props} />);
    fireEvent.change(screen.getByRole("combobox"), {
      target: {
        value: "fixed",
      },
    });
    expect(props.onLayoutChange).toHaveBeenCalledWith({
      widthMode: "fixed",
      width: 450,
    });
  });

  it("width가 없는 상태에서 fixed로 변경하면 300을 사용한다", () => {
    const props = createProps({
      widthMode: "auto",
    });
    render(<EditWidthFields {...props} />);
    fireEvent.change(screen.getByRole("combobox"), {
      target: {
        value: "fixed",
      },
    });
    expect(props.onLayoutChange).toHaveBeenCalledWith({
      widthMode: "fixed",
      width: 300,
    });
  });

  it("fixed 변경 내용을 editLayout에 반영한다", () => {
    const props = createProps({
      widthMode: "auto",
      width: 400,
    });
    render(<EditWidthFields {...props} />);
    fireEvent.change(screen.getByRole("combobox"), {
      target: {
        value: "fixed",
      },
    });
    const updater = props.setEditLayout.mock.calls[0][0] as (
      prev: ComponentLayout,
    ) => ComponentLayout;
    const previous: ComponentLayout = {
      widthMode: "auto",
      width: 400,
      height: 200,
    };
    expect(updater(previous)).toEqual({
      widthMode: "fixed",
      width: 400,
      height: 200,
    });
  });

  it("width가 없으면 fixed 변경 시 editLayout에 300을 저장한다", () => {
    const props = createProps({
      widthMode: "auto",
    });
    render(<EditWidthFields {...props} />);
    fireEvent.change(screen.getByRole("combobox"), {
      target: {
        value: "fixed",
      },
    });
    const updater = props.setEditLayout.mock.calls[0][0] as (
      prev: ComponentLayout,
    ) => ComponentLayout;
    expect(
      updater({
        widthMode: "auto",
      }),
    ).toEqual({
      widthMode: "fixed",
      width: 300,
    });
  });

  it("auto로 변경하면 외부 layout의 width를 제거한다", () => {
    const props = createProps({
      widthMode: "fixed",
      width: 400,
    });
    render(<EditWidthFields {...props} />);
    fireEvent.change(screen.getByRole("combobox"), {
      target: {
        value: "auto",
      },
    });
    expect(props.onLayoutChange).toHaveBeenCalledWith({
      widthMode: "auto",
      width: undefined,
    });
  });

  it("fill로 변경하면 외부 layout의 width를 제거한다", () => {
    const props = createProps({
      widthMode: "fixed",
      width: 400,
    });
    render(<EditWidthFields {...props} />);
    fireEvent.change(screen.getByRole("combobox"), {
      target: {
        value: "fill",
      },
    });
    expect(props.onLayoutChange).toHaveBeenCalledWith({
      widthMode: "fill",
      width: undefined,
    });
  });

  it("auto로 변경해도 내부 editLayout에는 기존 width를 유지한다", () => {
    const props = createProps({
      widthMode: "fixed",
      width: 500,
    });
    render(<EditWidthFields {...props} />);
    fireEvent.change(screen.getByRole("combobox"), {
      target: {
        value: "auto",
      },
    });
    const updater = props.setEditLayout.mock.calls[0][0] as (
      prev: ComponentLayout,
    ) => ComponentLayout;
    expect(
      updater({
        widthMode: "fixed",
        width: 500,
        height: 200,
      }),
    ).toEqual({
      widthMode: "auto",
      width: 500,
      height: 200,
    });
  });

  it("fixed로 변경하면 widthApplied를 true로 설정한다", () => {
    const props = createProps();
    render(<EditWidthFields {...props} />);
    fireEvent.change(screen.getByRole("combobox"), {
      target: {
        value: "fixed",
      },
    });
    expect(props.setWidthApplied).toHaveBeenCalledWith(true);
  });

  it.each(["auto", "fill"] as const)(
    "%s로 변경하면 widthApplied를 false로 설정한다",
    (widthMode) => {
      const props = createProps({
        widthMode: "fixed",
        width: 300,
      });
      render(<EditWidthFields {...props} />);
      fireEvent.change(screen.getByRole("combobox"), {
        target: {
          value: widthMode,
        },
      });
      expect(props.setWidthApplied).toHaveBeenCalledWith(false);
    },
  );

  it("fixed가 아니면 width input을 렌더링하지 않는다", () => {
    const props = createProps({
      widthMode: "auto",
    });
    render(<EditWidthFields {...props} />);
    expect(screen.queryByRole("spinbutton")).not.toBeInTheDocument();
  });

  it("fixed이면 width input을 렌더링한다", () => {
    const props = createProps({
      widthMode: "fixed",
      width: 450,
    });
    render(<EditWidthFields {...props} />);
    expect(screen.getByRole("spinbutton")).toHaveValue(450);
  });

  it("fixed인데 width가 없으면 300을 표시한다", () => {
    const props = createProps({
      widthMode: "fixed",
    });
    render(<EditWidthFields {...props} />);
    expect(screen.getByRole("spinbutton")).toHaveValue(300);
  });

  it("width 값을 변경한다", () => {
    const props = createProps({
      widthMode: "fixed",
      width: 300,
    });
    render(<EditWidthFields {...props} />);
    fireEvent.change(screen.getByRole("spinbutton"), {
      target: {
        value: "600",
      },
    });
    expect(props.onLayoutChange).toHaveBeenCalledWith({
      widthMode: "fixed",
      width: 600,
    });
  });

  it("width 변경 내용을 editLayout에 반영한다", () => {
    const props = createProps({
      widthMode: "fixed",
      width: 300,
    });
    render(<EditWidthFields {...props} />);
    fireEvent.change(screen.getByRole("spinbutton"), {
      target: {
        value: "700",
      },
    });
    const updater = props.setEditLayout.mock.calls[0][0] as (
      prev: ComponentLayout,
    ) => ComponentLayout;
    expect(
      updater({
        widthMode: "fixed",
        width: 300,
        height: 100,
      }),
    ).toEqual({
      widthMode: "fixed",
      width: 700,
      height: 100,
    });
  });

  it("width input을 비우면 0을 전달한다", () => {
    const props = createProps({
      widthMode: "fixed",
      width: 300,
    });
    render(<EditWidthFields {...props} />);
    fireEvent.change(screen.getByRole("spinbutton"), {
      target: {
        value: "",
      },
    });
    expect(props.onLayoutChange).toHaveBeenCalledWith({
      widthMode: "fixed",
      width: 0,
    });
  });

  it("widthApplied가 true면 안내 문구를 표시한다", () => {
    const props = {
      ...createProps({
        widthMode: "fixed",
        width: 300,
      }),
      widthApplied: true,
    };
    render(<EditWidthFields {...props} />);
    expect(
      screen.getByText("지금 박스 왼쪽 오른쪽 드래그해서 너비 변경할 수 있음!"),
    ).toBeInTheDocument();
  });

  it("widthApplied가 false면 안내 문구를 표시하지 않는다", () => {
    const props = {
      ...createProps(),
      widthApplied: false,
    };
    render(<EditWidthFields {...props} />);
    expect(
      screen.queryByText(
        "지금 박스 왼쪽 오른쪽 드래그해서 너비 변경할 수 있음!",
      ),
    ).not.toBeInTheDocument();
  });
});
