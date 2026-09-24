import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { ComponentLayout } from "../../../../types/types";
import EditHeightFields from "./EditHeightFields";

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

const createProps = (
  editLayout: ComponentLayout = {
    heightMode: "auto",
  },
) => ({
  editLayout,
  setEditLayout: vi.fn(),
  onLayoutChange: vi.fn(),
  hideResizeMessage: vi.fn(),
  heightApplied: false,
  setHeightApplied: vi.fn(),
});

describe("EditHeightFields", () => {
  it("Height label을 렌더링한다", () => {
    const props = createProps();
    render(<EditHeightFields {...props} />);
    expect(screen.getByText("Height")).toBeInTheDocument();
  });

  it("heightMode가 없으면 auto를 선택한다", () => {
    const props = createProps({});
    render(<EditHeightFields {...props} />);
    expect(screen.getByRole("combobox")).toHaveValue("auto");
  });

  it.each(["auto", "fill", "fixed"] as const)(
    "%s heightMode를 표시한다",
    (heightMode) => {
      const props = createProps({
        heightMode,
      });
      render(<EditHeightFields {...props} />);
      expect(screen.getByRole("combobox")).toHaveValue(heightMode);
    },
  );

  it("Auto, Fill, Fixed 옵션을 렌더링한다", () => {
    const props = createProps();
    render(<EditHeightFields {...props} />);
    const options = screen.getAllByRole("option");
    expect(options).toHaveLength(3);
    expect(
      screen.getByRole("option", {
        name: "Auto",
      }),
    ).toHaveValue("auto");
    expect(
      screen.getByRole("option", {
        name: "Fill",
      }),
    ).toHaveValue("fill");
    expect(
      screen.getByRole("option", {
        name: "Fixed",
      }),
    ).toHaveValue("fixed");
  });

  it("heightMode 변경 시 resize 메시지를 숨긴다", () => {
    const props = createProps();
    render(<EditHeightFields {...props} />);
    fireEvent.change(screen.getByRole("combobox"), {
      target: {
        value: "fill",
      },
    });
    expect(props.hideResizeMessage).toHaveBeenCalledTimes(1);
  });

  it("fixed로 변경할 때 기존 height를 사용한다", () => {
    const props = createProps({
      heightMode: "auto",
      height: 240,
    });
    render(<EditHeightFields {...props} />);
    fireEvent.change(screen.getByRole("combobox"), {
      target: {
        value: "fixed",
      },
    });
    expect(props.onLayoutChange).toHaveBeenCalledWith({
      heightMode: "fixed",
      height: 240,
    });
    expect(props.setHeightApplied).toHaveBeenCalledWith(true);
  });

  it("fixed로 변경할 때 height가 없으면 100을 사용한다", () => {
    const props = createProps({
      heightMode: "auto",
    });
    render(<EditHeightFields {...props} />);
    fireEvent.change(screen.getByRole("combobox"), {
      target: {
        value: "fixed",
      },
    });
    expect(props.onLayoutChange).toHaveBeenCalledWith({
      heightMode: "fixed",
      height: 100,
    });
    expect(props.setHeightApplied).toHaveBeenCalledWith(true);
  });

  it("fixed 변경 시 setEditLayout updater에 heightMode와 height를 반영한다", () => {
    const props = createProps({
      heightMode: "auto",
      height: 180,
    });
    render(<EditHeightFields {...props} />);
    fireEvent.change(screen.getByRole("combobox"), {
      target: {
        value: "fixed",
      },
    });
    expect(props.setEditLayout).toHaveBeenCalledTimes(1);
    const updater = props.setEditLayout.mock.calls[0][0];
    const previous: ComponentLayout = {
      widthMode: "fill",
      heightMode: "auto",
      height: 180,
    };
    expect(updater(previous)).toEqual({
      widthMode: "fill",
      heightMode: "fixed",
      height: 180,
    });
  });

  it("auto로 변경하면 onLayoutChange의 height를 undefined로 전달한다", () => {
    const props = createProps({
      heightMode: "fixed",
      height: 200,
    });
    render(<EditHeightFields {...props} />);
    fireEvent.change(screen.getByRole("combobox"), {
      target: {
        value: "auto",
      },
    });
    expect(props.onLayoutChange).toHaveBeenCalledWith({
      heightMode: "auto",
      height: undefined,
    });
    expect(props.setHeightApplied).toHaveBeenCalledWith(false);
  });

  it("fill로 변경하면 onLayoutChange의 height를 undefined로 전달한다", () => {
    const props = createProps({
      heightMode: "fixed",
      height: 200,
    });
    render(<EditHeightFields {...props} />);
    fireEvent.change(screen.getByRole("combobox"), {
      target: {
        value: "fill",
      },
    });
    expect(props.onLayoutChange).toHaveBeenCalledWith({
      heightMode: "fill",
      height: undefined,
    });
    expect(props.setHeightApplied).toHaveBeenCalledWith(false);
  });

  it("auto 변경 시 내부 editLayout에는 기존 height를 유지한다", () => {
    const props = createProps({
      heightMode: "fixed",
      height: 220,
    });
    render(<EditHeightFields {...props} />);
    fireEvent.change(screen.getByRole("combobox"), {
      target: {
        value: "auto",
      },
    });
    const updater = props.setEditLayout.mock.calls[0][0];
    const previous: ComponentLayout = {
      heightMode: "fixed",
      height: 220,
    };
    expect(updater(previous)).toEqual({
      heightMode: "auto",
      height: 220,
    });
  });

  it("fixed일 때 height input을 렌더링한다", () => {
    const props = createProps({
      heightMode: "fixed",
      height: 240,
    });
    render(<EditHeightFields {...props} />);
    expect(screen.getByRole("spinbutton")).toHaveValue(240);
  });

  it("auto일 때 height input을 렌더링하지 않는다", () => {
    const props = createProps({
      heightMode: "auto",
      height: 240,
    });
    render(<EditHeightFields {...props} />);
    expect(screen.queryByRole("spinbutton")).not.toBeInTheDocument();
  });

  it("fill일 때 height input을 렌더링하지 않는다", () => {
    const props = createProps({
      heightMode: "fill",
      height: 240,
    });
    render(<EditHeightFields {...props} />);
    expect(screen.queryByRole("spinbutton")).not.toBeInTheDocument();
  });

  it("fixed인데 height가 없으면 input에 100을 표시한다", () => {
    const props = createProps({
      heightMode: "fixed",
    });
    render(<EditHeightFields {...props} />);
    expect(screen.getByRole("spinbutton")).toHaveValue(100);
  });

  it("height input 변경 시 숫자로 onLayoutChange를 호출한다", () => {
    const props = createProps({
      heightMode: "fixed",
      height: 200,
    });
    render(<EditHeightFields {...props} />);
    fireEvent.change(screen.getByRole("spinbutton"), {
      target: {
        value: "360",
      },
    });
    expect(props.onLayoutChange).toHaveBeenCalledWith({
      heightMode: "fixed",
      height: 360,
    });
  });

  it("height input 변경 시 setEditLayout에 height를 반영한다", () => {
    const props = createProps({
      heightMode: "fixed",
      height: 200,
    });
    render(<EditHeightFields {...props} />);
    fireEvent.change(screen.getByRole("spinbutton"), {
      target: {
        value: "360",
      },
    });
    const updater = props.setEditLayout.mock.calls[0][0];
    const previous: ComponentLayout = {
      widthMode: "fill",
      heightMode: "fixed",
      height: 200,
    };
    expect(updater(previous)).toEqual({
      widthMode: "fill",
      heightMode: "fixed",
      height: 360,
    });
  });

  it("height input을 비우면 0을 전달한다", () => {
    const props = createProps({
      heightMode: "fixed",
      height: 200,
    });
    render(<EditHeightFields {...props} />);
    fireEvent.change(screen.getByRole("spinbutton"), {
      target: {
        value: "",
      },
    });
    expect(props.onLayoutChange).toHaveBeenCalledWith({
      heightMode: "fixed",
      height: 0,
    });
  });

  it("heightApplied가 true이면 resize 안내를 표시한다", () => {
    const props = {
      ...createProps({
        heightMode: "fixed",
        height: 200,
      }),
      heightApplied: true,
    };
    render(<EditHeightFields {...props} />);
    expect(
      screen.getByText("지금 박스 위아래 부분 드래그해서 높이 변경할 수 있음!"),
    ).toBeInTheDocument();
  });

  it("heightApplied가 false이면 resize 안내를 표시하지 않는다", () => {
    const props = createProps();
    render(<EditHeightFields {...props} />);
    expect(
      screen.queryByText(
        "지금 박스 위아래 부분 드래그해서 높이 변경할 수 있음!",
      ),
    ).not.toBeInTheDocument();
  });
});
