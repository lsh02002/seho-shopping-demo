import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { LayoutComponent } from "../../../types/types";
import type { EditBasicContext } from "./types/editBasicContext";
import {
  ButtonEditor,
  HeadingEditor,
  TextareaEditor,
  QuillEditor,
  ImageEditor,
  ImageSliderEditor,
  ImageGalleryEditor,
  VideoEditor,
  LinkEditor,
  DividerEditor,
  SpacerEditor,
  CodeEditorEditor,
  ContainerEditor,
  default as RegistryFieldsEditor,
} from "./componentEditors";

vi.mock("./fields/EditButtonFields", () => ({
  default: ({
    componentName,
    title,
    onComponentNameChange,
    onTitleChange,
  }: {
    componentName: string;
    title: string;
    onComponentNameChange: (value: string) => void;
    onTitleChange: (value: string) => void;
  }) => (
    <div data-testid="button-fields">
      <span>{componentName}</span>
      <span>{title}</span>

      <button type="button" onClick={() => onComponentNameChange("새 버튼")}>
        button-name
      </button>

      <button type="button" onClick={() => onTitleChange("새 제목")}>
        button-title
      </button>
    </div>
  ),
}));

vi.mock("./fields/EditHeadingFields", () => ({
  default: ({
    value,
    level,
    onValueChange,
    onLevelChange,
  }: {
    value: string;
    level: number;
    onValueChange: (value: string) => void;
    onLevelChange: (value: 1 | 2 | 3 | 4 | 5 | 6) => void;
  }) => (
    <div data-testid="heading-fields">
      <span>{value}</span>
      <span>{level}</span>

      <button type="button" onClick={() => onValueChange("새 헤딩")}>
        heading-value
      </button>

      <button type="button" onClick={() => onLevelChange(3)}>
        heading-level
      </button>
    </div>
  ),
}));

vi.mock("./fields/EditTextareaFields", () => ({
  default: ({
    value,
    placeholder,
    onValueChange,
    onPlaceholderChange,
  }: {
    value: string;
    placeholder: string;
    onValueChange: (value: string) => void;
    onPlaceholderChange: (value: string) => void;
  }) => (
    <div data-testid="textarea-fields">
      <span>{value}</span>
      <span>{placeholder}</span>

      <button type="button" onClick={() => onValueChange("새 내용")}>
        textarea-value
      </button>

      <button
        type="button"
        onClick={() => onPlaceholderChange("새 placeholder")}
      >
        textarea-placeholder
      </button>
    </div>
  ),
}));

vi.mock("./fields/EditQuillFields", () => ({
  default: ({
    value,
    onValueChange,
  }: {
    value: string;
    onValueChange: (value: string) => void;
  }) => (
    <div data-testid="quill-fields">
      <span>{value}</span>

      <button type="button" onClick={() => onValueChange("<p>새 내용</p>")}>
        quill-value
      </button>
    </div>
  ),
}));

vi.mock("./fields/EditImageFields", () => ({
  default: ({
    imageUrl,
    previewUrl,
    onImageUrlChange,
    onPreviewUrlChange,
  }: {
    imageUrl: string;
    previewUrl: string;
    onImageUrlChange: (value: string) => void;
    onPreviewUrlChange: (value: string) => void;
  }) => (
    <div data-testid="image-fields">
      <span>{imageUrl}</span>
      <span>{previewUrl}</span>

      <button type="button" onClick={() => onImageUrlChange(" new.png ")}>
        image-url
      </button>

      <button type="button" onClick={() => onPreviewUrlChange("preview.png")}>
        image-preview
      </button>
    </div>
  ),
}));

vi.mock("./fields/EditImageSliderFields", () => ({
  default: ({
    autoplay,
    interval,
    showArrows,
    showDots,
    loop,
    onAutoplayChange,
  }: {
    autoplay: boolean;
    interval: number;
    showArrows: boolean;
    showDots: boolean;
    loop: boolean;
    onAutoplayChange: (value: boolean) => void;
  }) => (
    <div data-testid="slider-fields">
      <span>{String(autoplay)}</span>
      <span>{interval}</span>
      <span>{String(showArrows)}</span>
      <span>{String(showDots)}</span>
      <span>{String(loop)}</span>

      <button type="button" onClick={() => onAutoplayChange(true)}>
        slider-autoplay
      </button>
    </div>
  ),
}));

vi.mock("./fields/EditImageGalleryFields", () => ({
  default: ({
    columns,
    gap,
    objectFit,
    borderRadius,
    onColumnsChange,
  }: {
    columns: number;
    gap: number;
    objectFit: string;
    borderRadius: number;
    onColumnsChange: (value: number) => void;
  }) => (
    <div data-testid="gallery-fields">
      <span>{columns}</span>
      <span>{gap}</span>
      <span>{objectFit}</span>
      <span>{borderRadius}</span>

      <button type="button" onClick={() => onColumnsChange(4)}>
        gallery-columns
      </button>
    </div>
  ),
}));

vi.mock("./fields/EditVideoFields", () => ({
  default: ({
    autoplay,
    muted,
    onAutoplayChange,
  }: {
    autoplay: boolean;
    muted: boolean;
    onAutoplayChange: (value: boolean) => void;
  }) => (
    <div data-testid="video-fields">
      <span>{String(autoplay)}</span>
      <span>{String(muted)}</span>

      <button type="button" onClick={() => onAutoplayChange(true)}>
        video-autoplay
      </button>
    </div>
  ),
}));

vi.mock("./fields/EditLinkFields", () => ({
  default: ({
    linkType,
    newWindow,
    onLinkTypeChange,
  }: {
    linkType: "url" | "tel" | "email";
    newWindow: boolean;
    onLinkTypeChange: (value: "url" | "tel" | "email") => void;
  }) => (
    <div data-testid="link-fields">
      <span>{linkType}</span>
      <span>{String(newWindow)}</span>

      <button type="button" onClick={() => onLinkTypeChange("email")}>
        link-email
      </button>
    </div>
  ),
}));

vi.mock("./fields/EditDividerFields", () => ({
  default: ({
    color,
    onColorChange,
    onColorCommit,
  }: {
    color: string;
    onColorChange: (value: string) => void;
    onColorCommit: () => void;
  }) => (
    <div data-testid="divider-fields">
      <span>{color}</span>

      <button type="button" onClick={() => onColorChange("#ff0000")}>
        divider-color
      </button>

      <button type="button" onClick={onColorCommit}>
        divider-commit
      </button>
    </div>
  ),
}));

vi.mock("./fields/EditSpacerFields", () => ({
  default: ({
    height,
    onHeightChange,
  }: {
    height: number;
    onHeightChange: (value: number) => void;
  }) => (
    <div data-testid="spacer-fields">
      <span>{height}</span>

      <button type="button" onClick={() => onHeightChange(64)}>
        spacer-height
      </button>
    </div>
  ),
}));

vi.mock("./fields/EditCodeEditorFields", () => ({
  default: ({
    value,
    language,
    onValueChange,
  }: {
    value: string;
    language: string;
    onValueChange: (value: string) => void;
  }) => (
    <div data-testid="code-fields">
      <span>{value}</span>
      <span>{language}</span>

      <button type="button" onClick={() => onValueChange("const x = 1;")}>
        code-value
      </button>
    </div>
  ),
}));

vi.mock("./fields/EditContainerFields", () => ({
  default: ({
    direction,
    gap,
    onDirectionChange,
  }: {
    direction: string;
    gap: number;
    onDirectionChange: (value: "row" | "column") => void;
  }) => (
    <div data-testid="container-fields">
      <span>{direction}</span>
      <span>{gap}</span>

      <button type="button" onClick={() => onDirectionChange("row")}>
        container-direction
      </button>
    </div>
  ),
}));

vi.mock("./fields/EditComponentNameField", () => ({
  default: ({
    value,
    onChange,
  }: {
    value: string;
    onChange: (value: string) => void;
  }) => (
    <div data-testid="component-name-field">
      <span>{value}</span>

      <button type="button" onClick={() => onChange("새 이름")}>
        registry-name
      </button>
    </div>
  ),
}));

vi.mock("./fields/EditFieldFields", () => ({
  default: ({
    name,
    value,
    onChange,
  }: {
    name: string;
    value: unknown;
    onChange: (value: unknown, recordHistory?: boolean) => void;
  }) => (
    <div data-testid={`field-${name}`}>
      <span>{String(value ?? "")}</span>

      <button type="button" onClick={() => onChange("새 값", false)}>
        change-{name}
      </button>
    </div>
  ),
}));

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

const createContext = (component: LayoutComponent): EditBasicContext => ({
  component,
  updateComponent: vi.fn(),
});

const runUpdater = (
  context: EditBasicContext,
  component: LayoutComponent,
  callIndex = 0,
) => {
  const mock = vi.mocked(context.updateComponent);
  const updater = mock.mock.calls[callIndex][0];
  return updater(component);
};

describe("component editors", () => {
  it("ButtonEditor는 button이 아니면 null을 반환한다", () => {
    const context = createContext({
      id: "heading-1",
      type: "heading",
      order: 0,
      props: {
        text: "제목",
        level: 1,
      },
    } as LayoutComponent);
    const { container } = render(<>{ButtonEditor(context)}</>);
    expect(container).toBeEmptyDOMElement();
  });

  it("ButtonEditor가 값을 전달한다", () => {
    const component = {
      id: "button-1",
      type: "button",
      order: 0,
      name: "버튼 이름",
      props: {
        title: "버튼",
      },
    } as LayoutComponent;
    const context = createContext(component);
    render(<>{ButtonEditor(context)}</>);
    expect(screen.getByTestId("button-fields")).toHaveTextContent("버튼 이름");
    expect(screen.getByTestId("button-fields")).toHaveTextContent("버튼");
  });

  it("ButtonEditor가 name을 변경한다", () => {
    const component = {
      id: "button-1",
      type: "button",
      order: 0,
      name: "기존 이름",
      props: {
        title: "버튼",
      },
    } as LayoutComponent;
    const context = createContext(component);
    render(<>{ButtonEditor(context)}</>);
    fireEvent.click(
      screen.getByRole("button", {
        name: "button-name",
      }),
    );
    expect(runUpdater(context, component)).toEqual({
      ...component,
      name: "새 버튼",
    });
  });

  it("ButtonEditor가 title을 변경한다", () => {
    const component = {
      id: "button-1",
      type: "button",
      order: 0,
      props: {
        title: "버튼",
      },
    } as LayoutComponent;
    const context = createContext(component);
    render(<>{ButtonEditor(context)}</>);
    fireEvent.click(
      screen.getByRole("button", {
        name: "button-title",
      }),
    );
    expect(runUpdater(context, component)).toEqual({
      ...component,
      props: {
        ...component.props,
        title: "새 제목",
      },
    });
  });

  it("HeadingEditor가 text와 level을 전달한다", () => {
    const component = {
      id: "heading-1",
      type: "heading",
      order: 0,
      props: {
        text: "기존 제목",
        level: 2,
      },
    } as LayoutComponent;
    const context = createContext(component);
    render(<>{HeadingEditor(context)}</>);
    expect(screen.getByTestId("heading-fields")).toHaveTextContent("기존 제목");
    expect(screen.getByTestId("heading-fields")).toHaveTextContent("2");
  });

  it("HeadingEditor가 text를 변경한다", () => {
    const component = {
      id: "heading-1",
      type: "heading",
      order: 0,
      props: {
        text: "기존 제목",
        level: 2,
      },
    } as LayoutComponent;
    const context = createContext(component);
    render(<>{HeadingEditor(context)}</>);
    fireEvent.click(
      screen.getByRole("button", {
        name: "heading-value",
      }),
    );
    expect(runUpdater(context, component)).toEqual({
      ...component,
      props: {
        ...component.props,
        text: "새 헤딩",
      },
    });
  });

  it("HeadingEditor가 level을 변경한다", () => {
    const component = {
      id: "heading-1",
      type: "heading",
      order: 0,
      props: {
        text: "제목",
        level: 1,
      },
    } as LayoutComponent;
    const context = createContext(component);
    render(<>{HeadingEditor(context)}</>);
    fireEvent.click(
      screen.getByRole("button", {
        name: "heading-level",
      }),
    );
    expect(runUpdater(context, component)).toEqual({
      ...component,
      props: {
        ...component.props,
        level: 3,
      },
    });
  });

  it("TextareaEditor가 value를 변경한다", () => {
    const component = {
      id: "textarea-1",
      type: "textarea",
      order: 0,
      props: {
        value: "기존",
        placeholder: "입력",
      },
    } as LayoutComponent;
    const context = createContext(component);
    render(<>{TextareaEditor(context)}</>);
    fireEvent.click(
      screen.getByRole("button", {
        name: "textarea-value",
      }),
    );
    expect(runUpdater(context, component)).toEqual({
      ...component,
      props: {
        ...component.props,
        value: "새 내용",
      },
    });
  });

  it("QuillEditor가 value를 변경한다", () => {
    const component = {
      id: "quill-1",
      type: "quill",
      order: 0,
      props: {
        value: "<p>기존</p>",
      },
    } as LayoutComponent;
    const context = createContext(component);
    render(<>{QuillEditor(context)}</>);
    fireEvent.click(
      screen.getByRole("button", {
        name: "quill-value",
      }),
    );
    expect(runUpdater(context, component)).toEqual({
      ...component,
      props: {
        ...component.props,
        value: "<p>새 내용</p>",
      },
    });
  });

  it("ImageEditor가 첫 번째 URL을 사용한다", () => {
    const component = {
      id: "image-1",
      type: "image",
      order: 0,
      props: {
        urls: ["first.png", "second.png"],
      },
    } as LayoutComponent;
    const context = createContext(component);
    render(<>{ImageEditor(context)}</>);
    expect(screen.getByTestId("image-fields")).toHaveTextContent("first.png");
  });

  it("ImageEditor가 URL을 trim하여 저장한다", () => {
    const component = {
      id: "image-1",
      type: "image",
      order: 0,
      props: {
        urls: ["old.png"],
      },
    } as LayoutComponent;
    const context = createContext(component);
    render(<>{ImageEditor(context)}</>);
    fireEvent.click(
      screen.getByRole("button", {
        name: "image-url",
      }),
    );
    expect(runUpdater(context, component)).toEqual({
      ...component,
      props: {
        ...component.props,
        urls: ["new.png"],
      },
    });
  });

  it("ImageSliderEditor가 기본값을 전달한다", () => {
    const component = {
      id: "slider-1",
      name: "슬라이더 이름",
      type: "imageSlider",
      order: 0,
      props: {
        urls: [],
      },
    } as LayoutComponent;
    const context = createContext(component);
    render(<>{ImageSliderEditor(context)}</>);
    expect(screen.getByTestId("slider-fields")).toHaveTextContent("false");
    expect(screen.getByTestId("slider-fields")).toHaveTextContent("3000");
  });

  it("ImageGalleryEditor가 기본값을 전달한다", () => {
    const component = {
      id: "gallery-1",
      name: "갤러리 이름",
      type: "imageGallery",
      order: 0,
      props: {
        urls: [],
      },
    } as LayoutComponent;
    const context = createContext(component);
    render(<>{ImageGalleryEditor(context)}</>);
    expect(screen.getByTestId("gallery-fields")).toHaveTextContent("3");
    expect(screen.getByTestId("gallery-fields")).toHaveTextContent("8");
    expect(screen.getByTestId("gallery-fields")).toHaveTextContent("cover");
  });

  it("VideoEditor에서 autoplay를 켜면 muted도 true가 된다", () => {
    const component = {
      id: "video-1",
      type: "video",
      order: 0,
      props: {
        src: "video.mp4",
        controls: true,
        autoplay: false,
        muted: false,
        loop: false,
      },
    } as LayoutComponent;
    const context = createContext(component);
    render(<>{VideoEditor(context)}</>);
    fireEvent.click(
      screen.getByRole("button", {
        name: "video-autoplay",
      }),
    );
    expect(runUpdater(context, component)).toEqual({
      ...component,
      props: {
        ...component.props,
        autoplay: true,
        muted: true,
      },
    });
  });

  it("LinkEditor에서 URL이 아닌 타입으로 변경하면 newWindow를 false로 만든다", () => {
    const component = {
      id: "link-1",
      type: "link",
      order: 0,
      props: {
        title: "링크",
        linkType: "url",
        value: "https://example.com",
        newWindow: true,
      },
    } as LayoutComponent;
    const context = createContext(component);
    render(<>{LinkEditor(context)}</>);
    fireEvent.click(
      screen.getByRole("button", {
        name: "link-email",
      }),
    );
    expect(runUpdater(context, component)).toEqual({
      ...component,
      props: {
        ...component.props,
        linkType: "email",
        newWindow: false,
      },
    });
  });

  it("DividerEditor가 기본 color를 사용한다", () => {
    const component = {
      id: "divider-1",
      type: "divider",
      order: 0,
      props: {},
    } as LayoutComponent;
    const context = createContext(component);
    render(<>{DividerEditor(context)}</>);
    expect(screen.getByTestId("divider-fields")).toHaveTextContent("#dee2e6");
  });

  it("DividerEditor는 유효한 color를 commit한다", () => {
    const component = {
      id: "divider-1",
      type: "divider",
      order: 0,
      props: {
        color: "#000000",
      },
    } as LayoutComponent;
    const context = createContext(component);
    render(<>{DividerEditor(context)}</>);
    fireEvent.click(
      screen.getByRole("button", {
        name: "divider-color",
      }),
    );
    fireEvent.click(
      screen.getByRole("button", {
        name: "divider-commit",
      }),
    );
    expect(runUpdater(context, component)).toEqual({
      ...component,
      props: {
        ...component.props,
        color: "#ff0000",
      },
    });
  });

  it("SpacerEditor가 기본 height 32를 전달한다", () => {
    const component = {
      id: "spacer-1",
      type: "spacer",
      order: 0,
      props: {},
    } as LayoutComponent;
    const context = createContext(component);
    render(<>{SpacerEditor(context)}</>);
    expect(screen.getByTestId("spacer-fields")).toHaveTextContent("32");
  });

  it("CodeEditorEditor가 value를 변경한다", () => {
    const component = {
      id: "code-1",
      type: "codeEditor",
      order: 0,
      props: {
        value: "",
        language: "javascript",
      },
    } as LayoutComponent;
    const context = createContext(component);
    render(<>{CodeEditorEditor(context)}</>);
    fireEvent.click(
      screen.getByRole("button", {
        name: "code-value",
      }),
    );
    expect(runUpdater(context, component)).toEqual({
      ...component,
      props: {
        ...component.props,
        value: "const x = 1;",
      },
    });
  });

  it("ContainerEditor가 기본값을 전달한다", () => {
    const component = {
      id: "container-1",
      name: "컨테이너 이름",
      type: "container",
      order: 0,
      props: {},
      children: [],
    } as LayoutComponent;
    const context = createContext(component);
    render(<>{ContainerEditor(context)}</>);
    expect(screen.getByTestId("container-fields")).toHaveTextContent("column");
    expect(screen.getByTestId("container-fields")).toHaveTextContent("0");
  });
});

describe("RegistryFieldsEditor", () => {
  it("fields가 없으면 null을 반환한다", () => {
    const component = {
      id: "button-1",
      type: "button",
      order: 0,
      props: {
        title: "버튼",
      },
    } as LayoutComponent;
    const { container } = render(
      <RegistryFieldsEditor component={component} updateComponent={vi.fn()} />,
    );
    expect(container).toBeEmptyDOMElement();
  });

  it("component name을 전달한다", () => {
    const component = {
      id: "button-1",
      type: "button",
      order: 0,
      name: "버튼 이름",
      props: {
        title: "버튼",
      },
    } as LayoutComponent;
    render(
      <RegistryFieldsEditor
        component={component}
        updateComponent={vi.fn()}
        fields={{}}
      />,
    );
    expect(screen.getByTestId("component-name-field")).toHaveTextContent(
      "버튼 이름",
    );
  });

  it("component name을 변경한다", () => {
    const component = {
      id: "button-1",
      type: "button",
      order: 0,
      name: "기존 이름",
      props: {
        title: "버튼",
      },
    } as LayoutComponent;
    const updateComponent = vi.fn();
    render(
      <RegistryFieldsEditor
        component={component}
        updateComponent={updateComponent}
        fields={{}}
      />,
    );
    fireEvent.click(
      screen.getByRole("button", {
        name: "registry-name",
      }),
    );
    const updater = updateComponent.mock.calls[0][0] as (
      current: LayoutComponent,
    ) => LayoutComponent;
    expect(updater(component)).toEqual({
      ...component,
      name: "새 이름",
    });
  });

  it("registry fields를 렌더링한다", () => {
    const component = {
      id: "button-1",
      type: "button",
      order: 0,
      props: {
        title: "버튼",
      },
    } as LayoutComponent;
    render(
      <RegistryFieldsEditor
        component={component}
        updateComponent={vi.fn()}
        fields={{
          title: {
            type: "text",
            label: "제목",
          },
        }}
      />,
    );
    expect(screen.getByTestId("field-title")).toHaveTextContent("버튼");
  });

  it("field 값을 변경한다", () => {
    const component = {
      id: "button-1",
      type: "button",
      order: 0,
      props: {
        title: "버튼",
      },
    } as LayoutComponent;
    const updateComponent = vi.fn();
    render(
      <RegistryFieldsEditor
        component={component}
        updateComponent={updateComponent}
        fields={{
          title: {
            type: "text",
            label: "제목",
          },
        }}
      />,
    );
    fireEvent.click(
      screen.getByRole("button", {
        name: "change-title",
      }),
    );
    const [updater, recordHistory] = updateComponent.mock.calls[0];
    expect(recordHistory).toBe(false);
    expect(
      (updater as (current: LayoutComponent) => LayoutComponent)(component),
    ).toEqual({
      ...component,
      props: {
        ...component.props,
        title: "새 값",
      },
    });
  });
});
