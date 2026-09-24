import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import EditImageSliderFields from "./EditImageSliderFields";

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

      <button type="button" onClick={() => onChange("변경된 슬라이더")}>
        change-name
      </button>
    </div>
  ),
}));

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

const createProps = () => ({
  componentName: "메인 슬라이더",
  urls: ["image-1.jpg", "image-2.jpg", "image-3.jpg"],
  autoplay: true,
  interval: 3000,
  showArrows: true,
  showDots: true,
  loop: true,
  onComponentNameChange: vi.fn(),
  onUrlsChange: vi.fn(),
  onAutoplayChange: vi.fn(),
  onIntervalChange: vi.fn(),
  onShowArrowsChange: vi.fn(),
  onShowDotsChange: vi.fn(),
  onLoopChange: vi.fn(),
});

describe("EditImageSliderFields", () => {
  it("componentName을 전달한다", () => {
    const props = createProps();
    render(<EditImageSliderFields {...props} />);
    expect(screen.getByTestId("component-name-value")).toHaveTextContent(
      "메인 슬라이더",
    );
  });

  it("컴포넌트 이름 변경을 전달한다", () => {
    const props = createProps();
    render(<EditImageSliderFields {...props} />);
    fireEvent.click(
      screen.getByRole("button", {
        name: "change-name",
      }),
    );
    expect(props.onComponentNameChange).toHaveBeenCalledWith("변경된 슬라이더");
  });

  it("모든 이미지 URL을 렌더링한다", () => {
    const props = createProps();
    render(<EditImageSliderFields {...props} />);
    const inputs = screen.getAllByPlaceholderText("이미지 URL");
    expect(inputs).toHaveLength(3);
    expect(inputs[0]).toHaveValue("image-1.jpg");
    expect(inputs[1]).toHaveValue("image-2.jpg");
    expect(inputs[2]).toHaveValue("image-3.jpg");
  });

  it("URL을 변경하면 해당 URL만 변경한다", () => {
    const props = createProps();
    render(<EditImageSliderFields {...props} />);
    const inputs = screen.getAllByPlaceholderText("이미지 URL");
    fireEvent.change(inputs[1], {
      target: {
        value: "changed.jpg",
      },
    });
    expect(props.onUrlsChange).toHaveBeenCalledWith([
      "image-1.jpg",
      "changed.jpg",
      "image-3.jpg",
    ]);
  });

  it("이미지를 추가하면 빈 URL을 마지막에 추가한다", () => {
    const props = createProps();
    render(<EditImageSliderFields {...props} />);
    fireEvent.click(
      screen.getByRole("button", {
        name: "+ 이미지 추가",
      }),
    );
    expect(props.onUrlsChange).toHaveBeenCalledWith([
      "image-1.jpg",
      "image-2.jpg",
      "image-3.jpg",
      "",
    ]);
  });

  it("이미지를 삭제한다", () => {
    const props = createProps();
    render(<EditImageSliderFields {...props} />);
    const buttons = screen.getAllByRole("button", {
      name: "삭제",
    });
    fireEvent.click(buttons[1]);
    expect(props.onUrlsChange).toHaveBeenCalledWith([
      "image-1.jpg",
      "image-3.jpg",
    ]);
  });

  it("첫 번째 이미지의 위 이동 버튼은 비활성화된다", () => {
    const props = createProps();
    render(<EditImageSliderFields {...props} />);
    const buttons = screen.getAllByRole("button", {
      name: "↑",
    });
    expect(buttons[0]).toBeDisabled();
    expect(buttons[1]).not.toBeDisabled();
  });

  it("마지막 이미지의 아래 이동 버튼은 비활성화된다", () => {
    const props = createProps();
    render(<EditImageSliderFields {...props} />);
    const buttons = screen.getAllByRole("button", {
      name: "↓",
    });
    expect(buttons[0]).not.toBeDisabled();
    expect(buttons[2]).toBeDisabled();
  });

  it("이미지를 위로 이동한다", () => {
    const props = createProps();
    render(<EditImageSliderFields {...props} />);
    const buttons = screen.getAllByRole("button", {
      name: "↑",
    });
    fireEvent.click(buttons[1]);
    expect(props.onUrlsChange).toHaveBeenCalledWith([
      "image-2.jpg",
      "image-1.jpg",
      "image-3.jpg",
    ]);
  });

  it("이미지를 아래로 이동한다", () => {
    const props = createProps();
    render(<EditImageSliderFields {...props} />);
    const buttons = screen.getAllByRole("button", {
      name: "↓",
    });
    fireEvent.click(buttons[0]);
    expect(props.onUrlsChange).toHaveBeenCalledWith([
      "image-2.jpg",
      "image-1.jpg",
      "image-3.jpg",
    ]);
  });

  it("URL이 있으면 이미지 미리보기를 렌더링한다", () => {
    const props = createProps();
    const { container } = render(<EditImageSliderFields {...props} />);
    const images = container.getElementsByTagName("img");
    expect(images).toHaveLength(3);
    expect(images[0]).toHaveAttribute("src", "image-1.jpg");
    expect(images[1]).toHaveAttribute("src", "image-2.jpg");
    expect(images[2]).toHaveAttribute("src", "image-3.jpg");
  });

  it("빈 URL은 이미지 미리보기를 렌더링하지 않는다", () => {
    const props = {
      ...createProps(),
      urls: ["image-1.jpg", "", "   "],
    };
    const { container } = render(<EditImageSliderFields {...props} />);
    expect(container.getElementsByTagName("img")).toHaveLength(1);
  });

  it("urls가 비어 있어도 이미지를 추가할 수 있다", () => {
    const props = {
      ...createProps(),
      urls: [],
    };
    render(<EditImageSliderFields {...props} />);
    expect(screen.queryByPlaceholderText("이미지 URL")).not.toBeInTheDocument();
    fireEvent.click(
      screen.getByRole("button", {
        name: "+ 이미지 추가",
      }),
    );
    expect(props.onUrlsChange).toHaveBeenCalledWith([""]);
  });

  it("autoplay 상태를 표시한다", () => {
    const props = createProps();
    render(<EditImageSliderFields {...props} />);
    expect(
      screen.getByRole("checkbox", {
        name: "자동 재생",
      }),
    ).toBeChecked();
  });

  it("autoplay를 변경한다", () => {
    const props = createProps();
    render(<EditImageSliderFields {...props} />);
    fireEvent.click(
      screen.getByRole("checkbox", {
        name: "자동 재생",
      }),
    );
    expect(props.onAutoplayChange).toHaveBeenCalledWith(false);
  });

  it("loop 상태를 표시한다", () => {
    const props = {
      ...createProps(),
      loop: false,
    };
    render(<EditImageSliderFields {...props} />);
    expect(
      screen.getByRole("checkbox", {
        name: "반복 재생",
      }),
    ).not.toBeChecked();
  });

  it("loop를 변경한다", () => {
    const props = {
      ...createProps(),
      loop: false,
    };
    render(<EditImageSliderFields {...props} />);
    fireEvent.click(
      screen.getByRole("checkbox", {
        name: "반복 재생",
      }),
    );
    expect(props.onLoopChange).toHaveBeenCalledWith(true);
  });

  it("autoplay가 true이면 interval input을 활성화한다", () => {
    const props = createProps();
    render(<EditImageSliderFields {...props} />);
    const intervalInput = screen.getByDisplayValue("3000");
    expect(intervalInput).not.toBeDisabled();
    expect(intervalInput).toHaveAttribute("min", "500");
    expect(intervalInput).toHaveAttribute("step", "500");
  });

  it("autoplay가 false이면 interval input을 비활성화한다", () => {
    const props = {
      ...createProps(),
      autoplay: false,
    };
    render(<EditImageSliderFields {...props} />);
    expect(screen.getByDisplayValue("3000")).toBeDisabled();
  });

  it("interval을 변경한다", () => {
    const props = createProps();
    render(<EditImageSliderFields {...props} />);
    fireEvent.change(screen.getByDisplayValue("3000"), {
      target: {
        value: "5000",
      },
    });
    expect(props.onIntervalChange).toHaveBeenCalledWith(5000);
  });

  it("interval이 500보다 작으면 500으로 제한한다", () => {
    const props = createProps();
    render(<EditImageSliderFields {...props} />);
    fireEvent.change(screen.getByDisplayValue("3000"), {
      target: {
        value: "100",
      },
    });
    expect(props.onIntervalChange).toHaveBeenCalledWith(500);
  });

  it("interval을 비우면 500을 전달한다", () => {
    const props = createProps();
    render(<EditImageSliderFields {...props} />);
    fireEvent.change(screen.getByDisplayValue("3000"), {
      target: {
        value: "",
      },
    });
    expect(props.onIntervalChange).toHaveBeenCalledWith(500);
  });

  it("showArrows 상태를 표시한다", () => {
    const props = createProps();
    render(<EditImageSliderFields {...props} />);
    expect(
      screen.getByRole("checkbox", {
        name: "좌우 화살표 표시",
      }),
    ).toBeChecked();
  });

  it("showArrows를 변경한다", () => {
    const props = createProps();
    render(<EditImageSliderFields {...props} />);
    fireEvent.click(
      screen.getByRole("checkbox", {
        name: "좌우 화살표 표시",
      }),
    );
    expect(props.onShowArrowsChange).toHaveBeenCalledWith(false);
  });

  it("showDots 상태를 표시한다", () => {
    const props = {
      ...createProps(),
      showDots: false,
    };
    render(<EditImageSliderFields {...props} />);
    expect(
      screen.getByRole("checkbox", {
        name: "페이지 점 표시",
      }),
    ).not.toBeChecked();
  });

  it("showDots를 변경한다", () => {
    const props = {
      ...createProps(),
      showDots: false,
    };
    render(<EditImageSliderFields {...props} />);
    fireEvent.click(
      screen.getByRole("checkbox", {
        name: "페이지 점 표시",
      }),
    );
    expect(props.onShowDotsChange).toHaveBeenCalledWith(true);
  });
});
