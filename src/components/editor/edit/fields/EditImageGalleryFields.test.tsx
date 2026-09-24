import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import EditImageGalleryFields from "./EditImageGalleryFields";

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

      <button type="button" onClick={() => onChange("변경된 갤러리")}>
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
  componentName: "메인 갤러리",
  urls: ["image-1.jpg", "image-2.jpg", "image-3.jpg"],
  columns: 3,
  gap: 12,
  objectFit: "cover" as const,
  borderRadius: 8,
  onComponentNameChange: vi.fn(),
  onUrlsChange: vi.fn(),
  onColumnsChange: vi.fn(),
  onGapChange: vi.fn(),
  onObjectFitChange: vi.fn(),
  onBorderRadiusChange: vi.fn(),
});

describe("EditImageGalleryFields", () => {
  it("componentName을 전달한다", () => {
    const props = createProps();
    render(<EditImageGalleryFields {...props} />);
    expect(screen.getByTestId("component-name-value")).toHaveTextContent(
      "메인 갤러리",
    );
  });

  it("컴포넌트 이름 변경을 전달한다", () => {
    const props = createProps();
    render(<EditImageGalleryFields {...props} />);
    fireEvent.click(
      screen.getByRole("button", {
        name: "change-name",
      }),
    );
    expect(props.onComponentNameChange).toHaveBeenCalledWith("변경된 갤러리");
  });

  it("모든 이미지 URL input을 렌더링한다", () => {
    const props = createProps();
    render(<EditImageGalleryFields {...props} />);
    const inputs = screen.getAllByPlaceholderText("이미지 URL");
    expect(inputs).toHaveLength(3);
    expect(inputs[0]).toHaveValue("image-1.jpg");
    expect(inputs[1]).toHaveValue("image-2.jpg");
    expect(inputs[2]).toHaveValue("image-3.jpg");
  });

  it("이미지 번호를 렌더링한다", () => {
    const props = createProps();
    render(<EditImageGalleryFields {...props} />);
    expect(screen.getByText("이미지 1")).toBeInTheDocument();
    expect(screen.getByText("이미지 2")).toBeInTheDocument();
    expect(screen.getByText("이미지 3")).toBeInTheDocument();
  });

  it("URL을 변경하면 해당 위치만 변경한다", () => {
    const props = createProps();
    render(<EditImageGalleryFields {...props} />);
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

  it("이미지 추가 시 빈 URL을 마지막에 추가한다", () => {
    const props = createProps();
    render(<EditImageGalleryFields {...props} />);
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

  it("이미지를 삭제하면 해당 URL을 제거한다", () => {
    const props = createProps();
    render(<EditImageGalleryFields {...props} />);
    const deleteButtons = screen.getAllByRole("button", {
      name: "삭제",
    });
    fireEvent.click(deleteButtons[1]);
    expect(props.onUrlsChange).toHaveBeenCalledWith([
      "image-1.jpg",
      "image-3.jpg",
    ]);
  });

  it("첫 번째 이미지의 위 이동 버튼은 비활성화된다", () => {
    const props = createProps();
    render(<EditImageGalleryFields {...props} />);
    const buttons = screen.getAllByRole("button", {
      name: "↑",
    });
    expect(buttons[0]).toBeDisabled();
    expect(buttons[1]).not.toBeDisabled();
  });

  it("마지막 이미지의 아래 이동 버튼은 비활성화된다", () => {
    const props = createProps();
    render(<EditImageGalleryFields {...props} />);
    const buttons = screen.getAllByRole("button", {
      name: "↓",
    });
    expect(buttons[0]).not.toBeDisabled();
    expect(buttons[2]).toBeDisabled();
  });

  it("이미지를 위로 이동한다", () => {
    const props = createProps();
    render(<EditImageGalleryFields {...props} />);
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
    render(<EditImageGalleryFields {...props} />);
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
    const { container } = render(<EditImageGalleryFields {...props} />);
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
    const { container } = render(<EditImageGalleryFields {...props} />);
    expect(container.getElementsByTagName("img")).toHaveLength(1);
  });

  it("열 개수를 표시한다", () => {
    const props = createProps();
    render(<EditImageGalleryFields {...props} />);
    expect(screen.getByDisplayValue("3")).toHaveAttribute("min", "1");
    expect(screen.getByDisplayValue("3")).toHaveAttribute("max", "12");
  });

  it("열 개수를 변경한다", () => {
    const props = createProps();
    render(<EditImageGalleryFields {...props} />);
    fireEvent.change(screen.getByDisplayValue("3"), {
      target: {
        value: "6",
      },
    });
    expect(props.onColumnsChange).toHaveBeenCalledWith(6);
  });

  it("열 개수가 12보다 크면 12로 제한한다", () => {
    const props = createProps();
    render(<EditImageGalleryFields {...props} />);
    fireEvent.change(screen.getByDisplayValue("3"), {
      target: {
        value: "20",
      },
    });
    expect(props.onColumnsChange).toHaveBeenCalledWith(12);
  });

  it("열 개수가 1보다 작으면 1로 제한한다", () => {
    const props = createProps();
    render(<EditImageGalleryFields {...props} />);
    fireEvent.change(screen.getByDisplayValue("3"), {
      target: {
        value: "0",
      },
    });
    expect(props.onColumnsChange).toHaveBeenCalledWith(1);
  });

  it("열 개수를 비우면 1을 전달한다", () => {
    const props = createProps();
    render(<EditImageGalleryFields {...props} />);
    fireEvent.change(screen.getByDisplayValue("3"), {
      target: {
        value: "",
      },
    });
    expect(props.onColumnsChange).toHaveBeenCalledWith(1);
  });

  it("이미지 간격을 변경한다", () => {
    const props = createProps();
    render(<EditImageGalleryFields {...props} />);
    fireEvent.change(screen.getByDisplayValue("12"), {
      target: {
        value: "24",
      },
    });
    expect(props.onGapChange).toHaveBeenCalledWith(24);
  });

  it("이미지 간격에 음수를 입력하면 0으로 제한한다", () => {
    const props = createProps();
    render(<EditImageGalleryFields {...props} />);
    fireEvent.change(screen.getByDisplayValue("12"), {
      target: {
        value: "-10",
      },
    });
    expect(props.onGapChange).toHaveBeenCalledWith(0);
  });

  it("현재 objectFit을 표시한다", () => {
    const props = {
      ...createProps(),
      objectFit: "contain" as const,
    };
    render(<EditImageGalleryFields {...props} />);
    expect(screen.getByRole("combobox")).toHaveValue("contain");
  });

  it("objectFit 옵션을 모두 렌더링한다", () => {
    const props = createProps();
    render(<EditImageGalleryFields {...props} />);
    expect(screen.getAllByRole("option")).toHaveLength(3);
    expect(
      screen.getByRole("option", {
        name: "Cover",
      }),
    ).toHaveValue("cover");
    expect(
      screen.getByRole("option", {
        name: "Contain",
      }),
    ).toHaveValue("contain");
    expect(
      screen.getByRole("option", {
        name: "Fill",
      }),
    ).toHaveValue("fill");
  });

  it.each(["cover", "contain", "fill"] as const)(
    "objectFit을 %s로 변경한다",
    (objectFit) => {
      const props = createProps();
      render(<EditImageGalleryFields {...props} />);
      fireEvent.change(screen.getByRole("combobox"), {
        target: {
          value: objectFit,
        },
      });
      expect(props.onObjectFitChange).toHaveBeenCalledWith(objectFit);
    },
  );

  it("모서리 둥글기를 변경한다", () => {
    const props = createProps();
    render(<EditImageGalleryFields {...props} />);
    fireEvent.change(screen.getByDisplayValue("8"), {
      target: {
        value: "20",
      },
    });
    expect(props.onBorderRadiusChange).toHaveBeenCalledWith(20);
  });

  it("모서리 둥글기에 음수를 입력하면 0으로 제한한다", () => {
    const props = createProps();
    render(<EditImageGalleryFields {...props} />);
    fireEvent.change(screen.getByDisplayValue("8"), {
      target: {
        value: "-5",
      },
    });
    expect(props.onBorderRadiusChange).toHaveBeenCalledWith(0);
  });

  it("모서리 둥글기를 비우면 0을 전달한다", () => {
    const props = createProps();
    render(<EditImageGalleryFields {...props} />);
    fireEvent.change(screen.getByDisplayValue("8"), {
      target: {
        value: "",
      },
    });
    expect(props.onBorderRadiusChange).toHaveBeenCalledWith(0);
  });

  it("urls가 비어 있어도 이미지 추가 버튼을 렌더링한다", () => {
    const props = {
      ...createProps(),
      urls: [],
    };
    render(<EditImageGalleryFields {...props} />);
    expect(screen.queryByPlaceholderText("이미지 URL")).not.toBeInTheDocument();
    fireEvent.click(
      screen.getByRole("button", {
        name: "+ 이미지 추가",
      }),
    );
    expect(props.onUrlsChange).toHaveBeenCalledWith([""]);
  });
});
