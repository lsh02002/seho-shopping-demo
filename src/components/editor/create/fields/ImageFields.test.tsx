import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { FAKE_IMAGE_URL } from "../../../../data/data";
import ImageFields from "./ImageFields";

const mocks = vi.hoisted(() => ({
  createObjectURL: vi.fn(),
}));

vi.mock("./ComponentNameField", () => ({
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

beforeEach(() => {
  mocks.createObjectURL.mockReset();
  mocks.createObjectURL.mockReturnValue("blob:test-image");
  Object.defineProperty(URL, "createObjectURL", {
    configurable: true,
    writable: true,
    value: mocks.createObjectURL,
  });
});

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

const createProps = () => ({
  componentName: "메인 이미지",
  previewUrl: "https://example.com/image.png",
  onComponentNameChange: vi.fn(),
  onPreviewUrlChange: vi.fn(),
});

describe("ImageFields", () => {
  it("ComponentNameField에 componentName을 전달한다", () => {
    const props = createProps();
    render(<ImageFields {...props} />);
    expect(screen.getByTestId("component-name-value")).toHaveTextContent(
      "메인 이미지",
    );
  });

  it("ComponentNameField 변경 시 onComponentNameChange를 호출한다", () => {
    const props = createProps();
    render(<ImageFields {...props} />);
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
    render(<ImageFields {...props} />);
    expect(screen.getByText("이미지")).toBeInTheDocument();
  });

  it("file input을 렌더링한다", () => {
    const props = createProps();
    const { container } = render(<ImageFields {...props} />);
    const input = container.querySelector('input[type="file"]');
    expect(input).not.toBeNull();
  });

  it("file input은 image 파일만 허용한다", () => {
    const props = createProps();
    const { container } = render(<ImageFields {...props} />);
    const input = container.querySelector('input[type="file"]');
    expect(input).toHaveAttribute("accept", "image/*");
  });

  it("file input에 form-control class를 적용한다", () => {
    const props = createProps();
    const { container } = render(<ImageFields {...props} />);
    const input = container.querySelector('input[type="file"]');
    expect(input).toHaveClass("form-control");
  });

  it("previewUrl이 있으면 해당 이미지를 미리보기로 표시한다", () => {
    const props = createProps();
    render(<ImageFields {...props} />);
    expect(screen.getByAltText("미리보기")).toHaveAttribute(
      "src",
      "https://example.com/image.png",
    );
  });

  it("previewUrl이 빈 문자열이면 FAKE_IMAGE_URL을 표시한다", () => {
    const props = {
      ...createProps(),
      previewUrl: "",
    };
    render(<ImageFields {...props} />);
    expect(screen.getByAltText("미리보기")).toHaveAttribute(
      "src",
      FAKE_IMAGE_URL,
    );
  });

  it("미리보기 이미지 alt를 설정한다", () => {
    const props = createProps();
    render(<ImageFields {...props} />);
    expect(screen.getByAltText("미리보기")).toBeInTheDocument();
  });

  it("파일을 선택하면 object URL을 생성한다", () => {
    const props = createProps();
    const { container } = render(<ImageFields {...props} />);
    const input = container.querySelector(
      'input[type="file"]',
    ) as HTMLInputElement;
    const file = new File(["image-data"], "test.png", {
      type: "image/png",
    });
    fireEvent.change(input, {
      target: {
        files: [file],
      },
    });
    expect(mocks.createObjectURL).toHaveBeenCalledTimes(1);
    expect(mocks.createObjectURL).toHaveBeenCalledWith(file);
  });

  it("파일을 선택하면 생성된 object URL을 onPreviewUrlChange에 전달한다", () => {
    const props = createProps();
    const { container } = render(<ImageFields {...props} />);
    const input = container.querySelector(
      'input[type="file"]',
    ) as HTMLInputElement;
    const file = new File(["image-data"], "test.png", {
      type: "image/png",
    });
    fireEvent.change(input, {
      target: {
        files: [file],
      },
    });
    expect(props.onPreviewUrlChange).toHaveBeenCalledTimes(1);
    expect(props.onPreviewUrlChange).toHaveBeenCalledWith("blob:test-image");
  });

  it("선택된 파일이 없으면 빈 문자열을 onPreviewUrlChange에 전달한다", () => {
    const props = createProps();
    const { container } = render(<ImageFields {...props} />);
    const input = container.querySelector(
      'input[type="file"]',
    ) as HTMLInputElement;
    fireEvent.change(input, {
      target: {
        files: [],
      },
    });
    expect(props.onPreviewUrlChange).toHaveBeenCalledTimes(1);
    expect(props.onPreviewUrlChange).toHaveBeenCalledWith("");
    expect(mocks.createObjectURL).not.toHaveBeenCalled();
  });

  it("files가 null이면 빈 문자열을 onPreviewUrlChange에 전달한다", () => {
    const props = createProps();
    const { container } = render(<ImageFields {...props} />);
    const input = container.querySelector(
      'input[type="file"]',
    ) as HTMLInputElement;
    fireEvent.change(input, {
      target: {
        files: null,
      },
    });
    expect(props.onPreviewUrlChange).toHaveBeenCalledWith("");
    expect(mocks.createObjectURL).not.toHaveBeenCalled();
  });
});
