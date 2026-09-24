import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { ContainerDirection } from "../../../../types/types";
import ContainerFields from "./ContainerFields";

vi.mock("./ComponentNameField", () => ({
  default: ({
    value,
    onChange,
    placeholder,
  }: {
    value: string;
    onChange: (value: string) => void;
    placeholder?: string;
  }) => (
    <div>
      <span data-testid="component-name-value">{value}</span>
      <span data-testid="component-name-placeholder">{placeholder}</span>
      <button type="button" onClick={() => onChange("변경된 컨테이너")}>
        change-name
      </button>
    </div>
  ),
}));

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

const createProps = (direction: ContainerDirection = "column") => ({
  componentName: "메인 컨테이너",
  direction,
  onComponentNameChange: vi.fn(),
  onDirectionChange: vi.fn(),
});

describe("ContainerFields", () => {
  it("ComponentNameField에 componentName을 전달한다", () => {
    const props = createProps();
    render(<ContainerFields {...props} />);
    expect(screen.getByTestId("component-name-value")).toHaveTextContent(
      "메인 컨테이너",
    );
  });

  it("ComponentNameField에 전용 placeholder를 전달한다", () => {
    const props = createProps();
    render(<ContainerFields {...props} />);
    expect(screen.getByTestId("component-name-placeholder")).toHaveTextContent(
      "예: 메인 배너, 소개 영역",
    );
  });

  it("ComponentNameField 변경 시 onComponentNameChange를 호출한다", () => {
    const props = createProps();
    render(<ContainerFields {...props} />);
    fireEvent.click(
      screen.getByRole("button", {
        name: "change-name",
      }),
    );
    expect(props.onComponentNameChange).toHaveBeenCalledTimes(1);
    expect(props.onComponentNameChange).toHaveBeenCalledWith("변경된 컨테이너");
  });

  it("배치 방향 label을 렌더링한다", () => {
    const props = createProps();
    render(<ContainerFields {...props} />);
    expect(screen.getByText("배치 방향")).toBeInTheDocument();
  });

  it("세로와 가로 radio를 렌더링한다", () => {
    const props = createProps();
    render(<ContainerFields {...props} />);
    expect(
      screen.getByRole("radio", {
        name: "세로",
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("radio", {
        name: "가로",
      }),
    ).toBeInTheDocument();
  });

  it("direction이 column이면 세로가 체크된다", () => {
    const props = createProps("column");
    render(<ContainerFields {...props} />);
    expect(
      screen.getByRole("radio", {
        name: "세로",
      }),
    ).toBeChecked();
    expect(
      screen.getByRole("radio", {
        name: "가로",
      }),
    ).not.toBeChecked();
  });

  it("direction이 row이면 가로가 체크된다", () => {
    const props = createProps("row");
    render(<ContainerFields {...props} />);
    expect(
      screen.getByRole("radio", {
        name: "가로",
      }),
    ).toBeChecked();
    expect(
      screen.getByRole("radio", {
        name: "세로",
      }),
    ).not.toBeChecked();
  });

  it("세로 radio는 column 값을 가진다", () => {
    const props = createProps();
    render(<ContainerFields {...props} />);
    expect(
      screen.getByRole("radio", {
        name: "세로",
      }),
    ).toHaveAttribute("value", "column");
  });

  it("가로 radio는 row 값을 가진다", () => {
    const props = createProps();
    render(<ContainerFields {...props} />);
    expect(
      screen.getByRole("radio", {
        name: "가로",
      }),
    ).toHaveAttribute("value", "row");
  });

  it("두 radio는 같은 name을 사용한다", () => {
    const props = createProps();
    render(<ContainerFields {...props} />);
    expect(
      screen.getByRole("radio", {
        name: "세로",
      }),
    ).toHaveAttribute("name", "containerDirection");
    expect(
      screen.getByRole("radio", {
        name: "가로",
      }),
    ).toHaveAttribute("name", "containerDirection");
  });

  it("세로를 선택하면 column으로 onDirectionChange를 호출한다", () => {
    const props = createProps("row");
    render(<ContainerFields {...props} />);
    fireEvent.click(
      screen.getByRole("radio", {
        name: "세로",
      }),
    );
    expect(props.onDirectionChange).toHaveBeenCalledTimes(1);
    expect(props.onDirectionChange).toHaveBeenCalledWith("column");
  });

  it("가로를 선택하면 row로 onDirectionChange를 호출한다", () => {
    const props = createProps("column");
    render(<ContainerFields {...props} />);
    fireEvent.click(
      screen.getByRole("radio", {
        name: "가로",
      }),
    );
    expect(props.onDirectionChange).toHaveBeenCalledTimes(1);
    expect(props.onDirectionChange).toHaveBeenCalledWith("row");
  });

  it("radio에 form-check-input class를 적용한다", () => {
    const props = createProps();
    render(<ContainerFields {...props} />);
    expect(
      screen.getByRole("radio", {
        name: "세로",
      }),
    ).toHaveClass("form-check-input");
    expect(
      screen.getByRole("radio", {
        name: "가로",
      }),
    ).toHaveClass("form-check-input");
  });
});
