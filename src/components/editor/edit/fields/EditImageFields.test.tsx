import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import EditImageFields from "./EditImageFields";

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

      <button type="button" onClick={() => onChange("변경된 이미지")}>
        change-name
      </button>
    </div>
  ),
}));

const createObjectURLMock = vi.fn();

beforeEach(() => {
  createObjectURLMock.mockReset();

  Object.defineProperty(URL, "createObjectURL", {
    configurable: true,
    writable: true,
    value: createObjectURLMock,
  });
});

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

const createProps = () => ({
  componentName: "메인 이미지",
  imageUrl: "existing-image.png",
  previewUrl: "",
  onComponentNameChange: vi.fn(),
  onImageUrlChange: vi.fn(),
  onPreviewUrlChange: vi.fn(),
});

describe("EditImageFields", () => {
  it("componentName을 전달한다", () => {
    const props = createProps();
    render(<EditImageFields {...props} />);
    expect(screen.getByTestId("component-name-value")).toHaveTextContent(
      "메인 이미지",
    );
  });

  it("컴포넌트 이름 변경을 전달한다", () => {
    const props = createProps();
    render(<EditImageFields {...props} />);
    fireEvent.click(
      screen.getByRole("button", {
        name: "change-name",
      }),
    );
    expect(props.onComponentNameChange).toHaveBeenCalledTimes(1);
    expect(props.onComponentNameChange).toHaveBeenCalledWith("변경된 이미지");
  });

  it("이미지 label을 렌더링한다", () => {
    const props = createProps();
    render(<EditImageFields {...props} />);
    expect(screen.getByText("이미지")).toBeInTheDocument();
  });

  it("file input을 렌더링한다", () => {
    const props = createProps();
    const { container } = render(<EditImageFields {...props} />);
    const input = container.querySelector('input[type="file"]');
    expect(input).toBeInTheDocument();
    expect(input).toHaveClass("form-control");
  });

  it("image 파일만 허용한다", () => {
    const props = createProps();
    const { container } = render(<EditImageFields {...props} />);
    expect(container.querySelector('input[type="file"]')).toHaveAttribute(
      "accept",
      "image/*",
    );
  });

  it("파일을 선택하면 object URL을 생성한다", () => {
    const props = createProps();
    createObjectURLMock.mockReturnValue("blob:test-image");
    const { container } = render(<EditImageFields {...props} />);
    const file = new File(["image"], "test.png", {
      type: "image/png",
    });
    const input = container.querySelector(
      'input[type="file"]',
    ) as HTMLInputElement;
    fireEvent.change(input, {
      target: {
        files: [file],
      },
    });
    expect(createObjectURLMock).toHaveBeenCalledTimes(1);
    expect(createObjectURLMock).toHaveBeenCalledWith(file);
  });

  it("파일을 선택하면 생성된 URL을 imageUrl로 전달한다", () => {
    const props = createProps();
    createObjectURLMock.mockReturnValue("blob:test-image");
    const { container } = render(<EditImageFields {...props} />);
    const file = new File(["image"], "test.png", {
      type: "image/png",
    });
    fireEvent.change(
      container.querySelector('input[type="file"]') as HTMLInputElement,
      {
        target: {
          files: [file],
        },
      },
    );
    expect(props.onImageUrlChange).toHaveBeenCalledTimes(1);
    expect(props.onImageUrlChange).toHaveBeenCalledWith("blob:test-image");
  });

  it("파일을 선택하면 생성된 URL을 previewUrl로 전달한다", () => {
    const props = createProps();
    createObjectURLMock.mockReturnValue("blob:test-image");
    const { container } = render(<EditImageFields {...props} />);
    const file = new File(["image"], "test.png", {
      type: "image/png",
    });
    fireEvent.change(
      container.querySelector('input[type="file"]') as HTMLInputElement,
      {
        target: {
          files: [file],
        },
      },
    );
    expect(props.onPreviewUrlChange).toHaveBeenCalledTimes(1);
    expect(props.onPreviewUrlChange).toHaveBeenCalledWith("blob:test-image");
  });

  it("imageUrl과 previewUrl에 같은 object URL을 전달한다", () => {
    const props = createProps();
    createObjectURLMock.mockReturnValue("blob:same-image");
    const { container } = render(<EditImageFields {...props} />);
    const file = new File(["image"], "test.png", {
      type: "image/png",
    });
    fireEvent.change(
      container.querySelector('input[type="file"]') as HTMLInputElement,
      {
        target: {
          files: [file],
        },
      },
    );
    expect(props.onImageUrlChange).toHaveBeenCalledWith("blob:same-image");
    expect(props.onPreviewUrlChange).toHaveBeenCalledWith("blob:same-image");
  });

  it("파일이 없으면 imageUrl을 빈 문자열로 초기화한다", () => {
    const props = createProps();
    const { container } = render(<EditImageFields {...props} />);
    fireEvent.change(
      container.querySelector('input[type="file"]') as HTMLInputElement,
      {
        target: {
          files: [],
        },
      },
    );
    expect(props.onImageUrlChange).toHaveBeenCalledWith("");
  });

  it("파일이 없으면 previewUrl을 빈 문자열로 초기화한다", () => {
    const props = createProps();
    const { container } = render(<EditImageFields {...props} />);
    fireEvent.change(
      container.querySelector('input[type="file"]') as HTMLInputElement,
      {
        target: {
          files: [],
        },
      },
    );
    expect(props.onPreviewUrlChange).toHaveBeenCalledWith("");
  });

  it("파일이 없으면 object URL을 생성하지 않는다", () => {
    const props = createProps();
    const { container } = render(<EditImageFields {...props} />);
    fireEvent.change(
      container.querySelector('input[type="file"]') as HTMLInputElement,
      {
        target: {
          files: [],
        },
      },
    );
    expect(createObjectURLMock).not.toHaveBeenCalled();
  });

  it("previewUrl이 있으면 미리보기 이미지를 렌더링한다", () => {
    const props = {
      ...createProps(),
      previewUrl: "blob:preview-image",
    };
    render(<EditImageFields {...props} />);
    const image = screen.getByAltText("미리보기");
    expect(image).toBeInTheDocument();
    expect(image).toHaveAttribute("src", "blob:preview-image");
  });

  it("previewUrl이 있으면 기존 이미지 안내를 표시하지 않는다", () => {
    const props = {
      ...createProps(),
      imageUrl: "existing.png",
      previewUrl: "blob:preview-image",
    };
    render(<EditImageFields {...props} />);
    expect(
      screen.queryByText("기존 이미지가 설정되어 있습니다."),
    ).not.toBeInTheDocument();
  });

  it("previewUrl은 없고 imageUrl이 있으면 기존 이미지 안내를 표시한다", () => {
    const props = {
      ...createProps(),
      imageUrl: "existing.png",
      previewUrl: "",
    };
    render(<EditImageFields {...props} />);
    expect(
      screen.getByText("기존 이미지가 설정되어 있습니다."),
    ).toBeInTheDocument();
    expect(screen.queryByAltText("미리보기")).not.toBeInTheDocument();
  });

  it("previewUrl과 imageUrl이 모두 없으면 미리보기와 안내를 표시하지 않는다", () => {
    const props = {
      ...createProps(),
      imageUrl: "",
      previewUrl: "",
    };
    render(<EditImageFields {...props} />);
    expect(screen.queryByAltText("미리보기")).not.toBeInTheDocument();
    expect(
      screen.queryByText("기존 이미지가 설정되어 있습니다."),
    ).not.toBeInTheDocument();
  });
});
