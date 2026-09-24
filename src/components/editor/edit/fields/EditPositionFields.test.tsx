import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { ComponentLayout } from "../../../../types/types";
import EditPositionFields from "./EditPositionFields";

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

const createProps = (
  editLayout: ComponentLayout = {
    position: "relative",
  },
) => ({
  editLayout,
  setEditLayout: vi.fn(),
  onLayoutChange: vi.fn(),
  positionParentOptions: [
    {
      id: "parent-1",
      label: "첫 번째 컴포넌트",
    },
    {
      id: "parent-2",
      label: "두 번째 컴포넌트",
    },
    {
      id: "parent-3",
      label: "아주아주아주아주아주아주아주아주아주긴컴포넌트이름",
    },
    {
      id: "parent-4",
      label: "선택 불가 컴포넌트",
      disabled: true,
    },
  ],
  onPositionParentChange: vi.fn(),
});

describe("EditPositionFields", () => {
  it("위치 방식 옵션을 렌더링한다", () => {
    const props = createProps();
    render(<EditPositionFields {...props} />);
    expect(
      screen.getByRole("option", {
        name: "일반 배치",
      }),
    ).toHaveValue("relative");
    expect(
      screen.getByRole("option", {
        name: "자유 배치",
      }),
    ).toHaveValue("absolute");
  });

  it("position이 없으면 relative를 선택한다", () => {
    const props = createProps({});
    render(<EditPositionFields {...props} />);
    expect(screen.getByRole("combobox")).toHaveValue("relative");
  });

  it("relative 상태를 표시한다", () => {
    const props = createProps({
      position: "relative",
    });
    render(<EditPositionFields {...props} />);
    expect(screen.getByRole("combobox")).toHaveValue("relative");
  });

  it("absolute 상태를 표시한다", () => {
    const props = createProps({
      position: "absolute",
    });
    render(<EditPositionFields {...props} />);
    expect(screen.getAllByRole("combobox")[0]).toHaveValue("absolute");
  });

  it("absolute로 변경하면 기존 x와 y를 사용한다", () => {
    const props = createProps({
      position: "relative",
      x: 120,
      y: 80,
    });
    render(<EditPositionFields {...props} />);
    fireEvent.change(screen.getByRole("combobox"), {
      target: {
        value: "absolute",
      },
    });
    expect(props.onLayoutChange).toHaveBeenCalledWith({
      position: "absolute",
      x: 120,
      y: 80,
    });
  });

  it("absolute로 변경할 때 x와 y가 없으면 0을 사용한다", () => {
    const props = createProps({
      position: "relative",
    });
    render(<EditPositionFields {...props} />);
    fireEvent.change(screen.getByRole("combobox"), {
      target: {
        value: "absolute",
      },
    });
    expect(props.onLayoutChange).toHaveBeenCalledWith({
      position: "absolute",
      x: 0,
      y: 0,
    });
  });

  it("absolute 변경 내용을 editLayout에도 반영한다", () => {
    const props = createProps({
      position: "relative",
      x: 50,
      y: 60,
    });
    render(<EditPositionFields {...props} />);
    fireEvent.change(screen.getByRole("combobox"), {
      target: {
        value: "absolute",
      },
    });
    const updater = props.setEditLayout.mock.calls[0][0];
    const previous: ComponentLayout = {
      position: "relative",
      width: 300,
      x: 50,
      y: 60,
    };
    expect(updater(previous)).toEqual({
      position: "absolute",
      width: 300,
      x: 50,
      y: 60,
    });
  });

  it("relative로 변경하면 x와 y를 제거한다", () => {
    const props = createProps({
      position: "absolute",
      x: 120,
      y: 80,
    });
    render(<EditPositionFields {...props} />);
    fireEvent.change(screen.getAllByRole("combobox")[0], {
      target: {
        value: "relative",
      },
    });
    expect(props.onLayoutChange).toHaveBeenCalledWith({
      position: "relative",
      x: undefined,
      y: undefined,
    });
  });

  it("relative 변경 내용을 editLayout에도 반영한다", () => {
    const props = createProps({
      position: "absolute",
      x: 120,
      y: 80,
    });
    render(<EditPositionFields {...props} />);
    fireEvent.change(screen.getAllByRole("combobox")[0], {
      target: {
        value: "relative",
      },
    });
    const updater = props.setEditLayout.mock.calls[0][0];
    const previous: ComponentLayout = {
      position: "absolute",
      width: 300,
      x: 120,
      y: 80,
    };
    expect(updater(previous)).toEqual({
      position: "relative",
      width: 300,
      x: undefined,
      y: undefined,
    });
  });

  it("relative이면 absolute 전용 필드를 렌더링하지 않는다", () => {
    const props = createProps({
      position: "relative",
    });
    render(<EditPositionFields {...props} />);
    expect(screen.queryByText("기준 컴포넌트")).not.toBeInTheDocument();
    expect(screen.queryByText("X")).not.toBeInTheDocument();
    expect(screen.queryByText("Y")).not.toBeInTheDocument();
  });

  it("absolute이면 기준 컴포넌트와 X Y를 렌더링한다", () => {
    const props = createProps({
      position: "absolute",
    });
    render(<EditPositionFields {...props} />);
    expect(screen.getByText("기준 컴포넌트")).toBeInTheDocument();
    expect(screen.getByText("X")).toBeInTheDocument();
    expect(screen.getByText("Y")).toBeInTheDocument();
  });

  it("positionParentId를 선택 상태로 표시한다", () => {
    const props = createProps({
      position: "absolute",
      positionParentId: "parent-2",
    });
    render(<EditPositionFields {...props} />);
    expect(screen.getAllByRole("combobox")[1]).toHaveValue("parent-2");
  });

  it("positionParentId가 없으면 빈 옵션을 선택한다", () => {
    const props = createProps({
      position: "absolute",
    });
    render(<EditPositionFields {...props} />);
    expect(screen.getAllByRole("combobox")[1]).toHaveValue("");
  });

  it("기준 컴포넌트 옵션을 렌더링한다", () => {
    const props = createProps({
      position: "absolute",
    });
    render(<EditPositionFields {...props} />);
    const parentSelect = screen.getAllByRole("combobox")[1];
    const options = parentSelect.querySelectorAll("option");
    expect(options).toHaveLength(5);
    expect(options[0]).toHaveTextContent("컴포넌트를 선택해주세요");
  });

  it("긴 기준 컴포넌트 이름을 잘라서 표시한다", () => {
    const props = createProps({
      position: "absolute",
    });
    render(<EditPositionFields {...props} />);
    const option = screen.getByTitle(
      "아주아주아주아주아주아주아주아주아주긴컴포넌트이름",
    );
    expect(option.textContent).toHaveLength(21);
    expect(option.textContent).toBe(`${option.textContent.slice(0, 18)}...`);
  });

  it("기준 컴포넌트 option에 원래 label을 title로 설정한다", () => {
    const props = createProps({
      position: "absolute",
    });
    render(<EditPositionFields {...props} />);
    expect(screen.getByTitle("첫 번째 컴포넌트")).toHaveAttribute(
      "value",
      "parent-1",
    );
  });

  it("disabled 기준 컴포넌트를 비활성화한다", () => {
    const props = createProps({
      position: "absolute",
    });
    render(<EditPositionFields {...props} />);
    expect(
      screen.getByRole("option", {
        name: "선택 불가 컴포넌트",
      }),
    ).toBeDisabled();
  });

  it("기준 컴포넌트를 변경한다", () => {
    const props = createProps({
      position: "absolute",
    });
    render(<EditPositionFields {...props} />);
    fireEvent.change(screen.getAllByRole("combobox")[1], {
      target: {
        value: "parent-2",
      },
    });
    expect(props.onPositionParentChange).toHaveBeenCalledWith("parent-2");
  });

  it("기준 컴포넌트를 비우면 null을 전달한다", () => {
    const props = createProps({
      position: "absolute",
      positionParentId: "parent-1",
    });
    render(<EditPositionFields {...props} />);
    fireEvent.change(screen.getAllByRole("combobox")[1], {
      target: {
        value: "",
      },
    });
    expect(props.onPositionParentChange).toHaveBeenCalledWith(null);
  });

  it("기준 컴포넌트 변경을 editLayout에 반영한다", () => {
    const props = createProps({
      position: "absolute",
      positionParentId: "parent-1",
    });
    render(<EditPositionFields {...props} />);
    fireEvent.change(screen.getAllByRole("combobox")[1], {
      target: {
        value: "parent-2",
      },
    });
    const updater = props.setEditLayout.mock.calls[0][0];
    const previous: ComponentLayout = {
      position: "absolute",
      x: 10,
      y: 20,
      positionParentId: "parent-1",
    };
    expect(updater(previous)).toEqual({
      position: "absolute",
      x: 10,
      y: 20,
      positionParentId: "parent-2",
    });
  });

  it("X와 Y 값을 표시한다", () => {
    const props = createProps({
      position: "absolute",
      x: 120,
      y: 80,
    });
    render(<EditPositionFields {...props} />);
    const inputs = screen.getAllByRole("spinbutton");
    expect(inputs[0]).toHaveValue(120);
    expect(inputs[1]).toHaveValue(80);
  });

  it("X와 Y가 없으면 0을 표시한다", () => {
    const props = createProps({
      position: "absolute",
    });
    render(<EditPositionFields {...props} />);
    const inputs = screen.getAllByRole("spinbutton");
    expect(inputs[0]).toHaveValue(0);
    expect(inputs[1]).toHaveValue(0);
  });

  it("X를 변경한다", () => {
    const props = createProps({
      position: "absolute",
      x: 10,
      y: 20,
    });
    render(<EditPositionFields {...props} />);
    const inputs = screen.getAllByRole("spinbutton");
    fireEvent.change(inputs[0], {
      target: {
        value: "150",
      },
    });
    expect(props.onLayoutChange).toHaveBeenCalledWith({
      x: 150,
    });
  });

  it("Y를 변경한다", () => {
    const props = createProps({
      position: "absolute",
      x: 10,
      y: 20,
    });
    render(<EditPositionFields {...props} />);
    const inputs = screen.getAllByRole("spinbutton");
    fireEvent.change(inputs[1], {
      target: {
        value: "250",
      },
    });
    expect(props.onLayoutChange).toHaveBeenCalledWith({
      y: 250,
    });
  });

  it("X를 비우면 0을 전달한다", () => {
    const props = createProps({
      position: "absolute",
      x: 100,
    });
    render(<EditPositionFields {...props} />);
    fireEvent.change(screen.getAllByRole("spinbutton")[0], {
      target: {
        value: "",
      },
    });
    expect(props.onLayoutChange).toHaveBeenCalledWith({
      x: 0,
    });
  });

  it("Y를 비우면 0을 전달한다", () => {
    const props = createProps({
      position: "absolute",
      y: 100,
    });
    render(<EditPositionFields {...props} />);
    fireEvent.change(screen.getAllByRole("spinbutton")[1], {
      target: {
        value: "",
      },
    });
    expect(props.onLayoutChange).toHaveBeenCalledWith({
      y: 0,
    });
  });

  it("X 변경을 editLayout에 반영한다", () => {
    const props = createProps({
      position: "absolute",
      x: 10,
      y: 20,
    });
    render(<EditPositionFields {...props} />);
    fireEvent.change(screen.getAllByRole("spinbutton")[0], {
      target: {
        value: "300",
      },
    });
    const updater = props.setEditLayout.mock.calls[0][0];
    const previous: ComponentLayout = {
      position: "absolute",
      x: 10,
      y: 20,
    };
    expect(updater(previous)).toEqual({
      position: "absolute",
      x: 300,
      y: 20,
    });
  });

  it("Y 변경을 editLayout에 반영한다", () => {
    const props = createProps({
      position: "absolute",
      x: 10,
      y: 20,
    });
    render(<EditPositionFields {...props} />);
    fireEvent.change(screen.getAllByRole("spinbutton")[1], {
      target: {
        value: "400",
      },
    });
    const updater = props.setEditLayout.mock.calls[0][0];
    const previous: ComponentLayout = {
      position: "absolute",
      x: 10,
      y: 20,
    };
    expect(updater(previous)).toEqual({
      position: "absolute",
      x: 10,
      y: 400,
    });
  });

  it("위치 방식 안내 문구를 렌더링한다", () => {
    const props = createProps();
    render(<EditPositionFields {...props} />);
    expect(
      screen.getByText(
        "자유 배치를 선택하면 캔버스에서 원하는 위치로 이동할 수 있습니다.",
      ),
    ).toBeInTheDocument();
  });
});
