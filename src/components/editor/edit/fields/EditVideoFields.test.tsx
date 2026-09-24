import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import EditVideoFields from "./EditVideoFields";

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

      <button type="button" onClick={() => onChange("변경된 동영상")}>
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
  componentName: "동영상",
  src: "https://example.com/video.mp4",
  controls: true,
  autoplay: false,
  muted: true,
  loop: false,
  onComponentNameChange: vi.fn(),
  onSrcChange: vi.fn(),
  onControlsChange: vi.fn(),
  onAutoplayChange: vi.fn(),
  onMutedChange: vi.fn(),
  onLoopChange: vi.fn(),
});

describe("EditVideoFields", () => {
  it("componentName을 전달한다", () => {
    const props = createProps();
    render(<EditVideoFields {...props} />);
    expect(screen.getByTestId("component-name-value")).toHaveTextContent(
      "동영상",
    );
  });

  it("컴포넌트 이름 변경을 전달한다", () => {
    const props = createProps();
    render(<EditVideoFields {...props} />);
    fireEvent.click(
      screen.getByRole("button", {
        name: "change-name",
      }),
    );
    expect(props.onComponentNameChange).toHaveBeenCalledTimes(1);
    expect(props.onComponentNameChange).toHaveBeenCalledWith("변경된 동영상");
  });

  it("동영상 URL label을 렌더링한다", () => {
    const props = createProps();
    render(<EditVideoFields {...props} />);
    expect(screen.getByText("동영상 URL")).toBeInTheDocument();
  });

  it("현재 src를 표시한다", () => {
    const props = createProps();
    render(<EditVideoFields {...props} />);
    expect(
      screen.getByDisplayValue("https://example.com/video.mp4"),
    ).toBeInTheDocument();
  });

  it("URL input 속성을 설정한다", () => {
    const props = createProps();
    render(<EditVideoFields {...props} />);
    const input = screen.getByPlaceholderText("https://example.com/video.mp4");
    expect(input).toHaveAttribute("type", "url");
    expect(input).toHaveClass("form-control");
  });

  it("src를 변경한다", () => {
    const props = createProps();
    render(<EditVideoFields {...props} />);
    fireEvent.change(
      screen.getByPlaceholderText("https://example.com/video.mp4"),
      {
        target: {
          value: "https://example.com/new.mp4",
        },
      },
    );
    expect(props.onSrcChange).toHaveBeenCalledTimes(1);
    expect(props.onSrcChange).toHaveBeenCalledWith(
      "https://example.com/new.mp4",
    );
  });

  it("src를 빈 문자열로 변경할 수 있다", () => {
    const props = createProps();
    render(<EditVideoFields {...props} />);
    fireEvent.change(
      screen.getByPlaceholderText("https://example.com/video.mp4"),
      {
        target: {
          value: "",
        },
      },
    );
    expect(props.onSrcChange).toHaveBeenCalledWith("");
  });

  it("빈 src를 표시한다", () => {
    const props = {
      ...createProps(),
      src: "",
    };
    render(<EditVideoFields {...props} />);
    expect(
      screen.getByPlaceholderText("https://example.com/video.mp4"),
    ).toHaveValue("");
  });

  it("모든 체크박스를 렌더링한다", () => {
    const props = createProps();
    render(<EditVideoFields {...props} />);
    expect(screen.getAllByRole("checkbox")).toHaveLength(4);
  });

  it("controls 상태를 표시한다", () => {
    const props = createProps();
    render(<EditVideoFields {...props} />);
    expect(
      screen.getByRole("checkbox", {
        name: "컨트롤 표시",
      }),
    ).toBeChecked();
  });

  it("controls를 변경한다", () => {
    const props = createProps();
    render(<EditVideoFields {...props} />);
    fireEvent.click(
      screen.getByRole("checkbox", {
        name: "컨트롤 표시",
      }),
    );
    expect(props.onControlsChange).toHaveBeenCalledWith(false);
  });

  it("autoplay 상태를 표시한다", () => {
    const props = createProps();
    render(<EditVideoFields {...props} />);
    expect(
      screen.getByRole("checkbox", {
        name: "자동 재생",
      }),
    ).not.toBeChecked();
  });

  it("autoplay를 변경한다", () => {
    const props = createProps();
    render(<EditVideoFields {...props} />);
    fireEvent.click(
      screen.getByRole("checkbox", {
        name: "자동 재생",
      }),
    );
    expect(props.onAutoplayChange).toHaveBeenCalledWith(true);
  });

  it("muted 상태를 표시한다", () => {
    const props = createProps();
    render(<EditVideoFields {...props} />);
    expect(
      screen.getByRole("checkbox", {
        name: "음소거",
      }),
    ).toBeChecked();
  });

  it("muted를 변경한다", () => {
    const props = createProps();
    render(<EditVideoFields {...props} />);
    fireEvent.click(
      screen.getByRole("checkbox", {
        name: "음소거",
      }),
    );
    expect(props.onMutedChange).toHaveBeenCalledWith(false);
  });

  it("loop 상태를 표시한다", () => {
    const props = createProps();
    render(<EditVideoFields {...props} />);
    expect(
      screen.getByRole("checkbox", {
        name: "반복 재생",
      }),
    ).not.toBeChecked();
  });

  it("loop를 변경한다", () => {
    const props = createProps();
    render(<EditVideoFields {...props} />);
    fireEvent.click(
      screen.getByRole("checkbox", {
        name: "반복 재생",
      }),
    );
    expect(props.onLoopChange).toHaveBeenCalledWith(true);
  });

  it("모든 체크박스에 form-check-input 클래스를 적용한다", () => {
    const props = createProps();
    render(<EditVideoFields {...props} />);
    screen.getAllByRole("checkbox").forEach((checkbox) => {
      expect(checkbox).toHaveClass("form-check-input");
    });
  });

  it("모든 체크박스 id가 올바르다", () => {
    const props = createProps();
    render(<EditVideoFields {...props} />);
    expect(
      screen.getByRole("checkbox", {
        name: "컨트롤 표시",
      }),
    ).toHaveAttribute("id", "video-controls");
    expect(
      screen.getByRole("checkbox", {
        name: "자동 재생",
      }),
    ).toHaveAttribute("id", "video-autoplay");
    expect(
      screen.getByRole("checkbox", {
        name: "음소거",
      }),
    ).toHaveAttribute("id", "video-muted");
    expect(
      screen.getByRole("checkbox", {
        name: "반복 재생",
      }),
    ).toHaveAttribute("id", "video-loop");
  });

  it("체크박스의 true false 조합을 그대로 표시한다", () => {
    const props = {
      ...createProps(),
      controls: false,
      autoplay: true,
      muted: false,
      loop: true,
    };
    render(<EditVideoFields {...props} />);
    expect(
      screen.getByRole("checkbox", {
        name: "컨트롤 표시",
      }),
    ).not.toBeChecked();
    expect(
      screen.getByRole("checkbox", {
        name: "자동 재생",
      }),
    ).toBeChecked();
    expect(
      screen.getByRole("checkbox", {
        name: "음소거",
      }),
    ).not.toBeChecked();
    expect(
      screen.getByRole("checkbox", {
        name: "반복 재생",
      }),
    ).toBeChecked();
  });
});
