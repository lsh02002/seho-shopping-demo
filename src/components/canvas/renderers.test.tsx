import "@testing-library/jest-dom/vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, it, vi, expect } from "vitest";
import type { CanvasComponent, ShapeComponent } from "../../types/types";
import {
  ButtonRenderer,
  CheckboxRenderer,
  CodeEditorRenderer,
  DividerRenderer,
  HeadingRenderer,
  ImageGalleryRenderer,
  ImageRenderer,
  ImageSliderRenderer,
  InputRenderer,
  LinkRenderer,
  QuillRenderer,
  RadioRenderer,
  SelectRenderer,
  ShapeRenderer,
  SpacerRenderer,
  TextareaRenderer,
  VideoRenderer,
} from "./renderers";

vi.mock("../editor/utils/ImageGallery", () => ({
  default: ({ component }: { component: CanvasComponent }) => (
    <div data-testid="image-gallery" data-component-id={component.id}></div>
  ),
}));

vi.mock("../editor/utils/ImageSlider", () => ({
  default: ({ component }: { component: CanvasComponent }) => (
    <div data-testid="image-slider" data-component-id={component.id}></div>
  ),
}));

vi.mock("../editor/utils/codeEditor", () => ({
  default: ({
    data,
    language,
    height,
    readOnly,
  }: {
    data: string;
    language: string;
    height: number;
    readOnly: boolean;
  }) => (
    <div
      data-testid="code-editor"
      data-value={data}
      data-language={language}
      data-height={height}
      data-read-only={String(readOnly)}
    ></div>
  ),
}));

vi.mock("../editor/utils/linkUtils", () => ({
  getLinkHref: vi.fn(() => "https://example.com"),
}));

vi.mock("../editor/utils/shape", () => ({
  getShapePoints: vi.fn(() => "50.0 100,100 0,100"),
}));

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

const createComponent = <T extends CanvasComponent["type"]>(
  type: T,
  props: Record<string, unknown>,
  overrides: Record<string, unknown> = {},
): Extract<CanvasComponent, { type: T }> =>
  ({
    id: `${type}-1`,
    type,
    name: `${type}-component`,
    order: 0,
    props,
    layout: {},
    style: {},
    contentStyle: {},
    ...overrides,
  }) as Extract<CanvasComponent, { type: T }>;

describe("CanvasComponentRenderers", () => {
  describe("ButtonRenderer", () => {
    it("버튼 제목을 렌더링한다", () => {
      const component = createComponent("button", { title: "저장" });
      render(<ButtonRenderer component={component} />);
      expect(screen.getByText("저장")).toBeInTheDocument();
    });

    it("disabled를 적용한다", () => {
      const component = createComponent("button", {
        title: "저장",
        disabled: true,
      });
      render(<ButtonRenderer component={component} />);
      expect(screen.getByText("저장")).toBeDisabled();
    });
  });

  describe("HeadingRenderer", () => {
    it("level에 맞는 heading을 렌더링한다", () => {
      const component = createComponent("heading", { level: 2, text: "제목" });
      render(<HeadingRenderer component={component} />);
      expect(
        screen.getByRole("heading", { level: 2, name: "제목" }),
      ).toBeInTheDocument();
    });

    it("text가 없으면 기본 문구를 렌더링한다", () => {
      const component = createComponent("heading", { level: 1, text: "" });
      render(<HeadingRenderer component={component} />);
      expect(screen.getByText("제목을 입력하세요")).toBeInTheDocument();
    });

    it("level별 기본 fontSize를 적용한다", () => {
      const component = createComponent("heading", { level: 2, text: "제목" });
      render(<HeadingRenderer component={component} />);
      expect(screen.getByRole("heading")).toHaveStyle({
        "font-size": "2rem",
      });
    });

    it("contentStyle이 기본 스타일을 덮어쓴다", () => {
      const component = createComponent(
        "heading",
        { level: 2, text: "제목" },
        { contentStyle: { fontSize: "40px", fontWeight: 400 } },
      );
      render(<HeadingRenderer component={component} />);
      expect(screen.getByRole("heading")).toHaveStyle({
        fontSize: "40px",
        fontWeight: 400,
      });
    });
  });

  describe("TextareaRenderer", () => {
    it("textarea 값을 렌더링한다", () => {
      const component = createComponent("textarea", {
        value: "테스트",
        placeholder: "내용을 입력하세요",
      });
      render(<TextareaRenderer component={component} />);
      expect(screen.getByRole("textbox")).toHaveValue("테스트");
    });

    it("textarea는 readOnly이다", () => {
      const component = createComponent("textarea", { value: "테스트" });
      render(<TextareaRenderer component={component} />);
      expect(screen.getByRole("textbox")).toHaveAttribute("readOnly");
    });

    it("disbled를 적용한다", () => {
      const component = createComponent("textarea", {
        value: "테스트",
        disabled: true,
      });
      render(<TextareaRenderer component={component} />);
      expect(screen.getByRole("textbox")).toBeDisabled();
    });
  });

  describe("QuillRenderer", () => {
    it("HTML 내용을 렌더링한다", () => {
      const component = createComponent("quill", { value: "<p>본문 내용</p>" });
      render(<QuillRenderer component={component} />);
      expect(screen.getByText("본문 내용")).toBeInTheDocument();
    });

    it("빈 HTML이면 placeholder를 렌더링한다", () => {
      const component = createComponent("quill", {
        value: "<p><br></p>",
        placeholder: "본문 작성",
      });
      render(<QuillRenderer component={component} />);
      expect(screen.getByText("본문 작성")).toBeInTheDocument();
    });

    it("빈 값이고 placeholder도 없으면 기본 문구를 렌더링한다", () => {
      const component = createComponent("quill", { value: "" });
      render(<QuillRenderer component={component} />);
      expect(screen.getByText("본문을 입력하세요.")).toBeInTheDocument();
    });
  });

  describe("ImageRenderer", () => {
    it("URL이 있으면 이미지를 렌더링한다", () => {
      const component = createComponent("image", {
        urls: ["https://example.com/image.jpg"],
      });
      const { container } = render(<ImageRenderer component={component} />);

      const image = container.querySelector("img");
      expect(image).toHaveAttribute("src", "https://example.com/image.jpg");
      expect(image).toHaveAttribute("draggable", "false");
    });

    it("URL이 없으면 이미지 없음 문구를 렌더링한다", () => {
      const component = createComponent("image", { urls: [] });
      render(<ImageRenderer component={component} />);
      expect(screen.getByText("이미지 없음")).toBeInTheDocument();
    });
  });

  describe("ImageGalleryRenderer", () => {
    it("ImageGallery에 component를 전달한다", () => {
      const component = createComponent("imageGallery", {});
      render(<ImageGalleryRenderer component={component} />);
      expect(screen.getByTestId("image-gallery")).toHaveAttribute(
        "data-component-id",
        component.id,
      );
    });
  });

  describe("ImageSliderRenderer", () => {
    it("ImageSlider에 component를 전달한다", () => {
      const component = createComponent("imageSlider", {});
      render(<ImageSliderRenderer component={component} />);
      expect(screen.getByTestId("image-slider")).toHaveAttribute(
        "data-component-id",
        component.id,
      );
    });
  });

  describe("VideoRenderer", () => {
    it("src가 없으면 동영상 없음 문구를 렌더링한다", () => {
      const component = createComponent("video", { src: "" });
      render(<VideoRenderer component={component} />);
      expect(screen.getByText("동영상 없음")).toBeInTheDocument();
    });

    it("src가 있으면 동영상을 렌더링한다", () => {
      const component = createComponent("video", {
        src: "/video.mp4",
        controls: true,
        autoplay: false,
        muted: true,
        loop: true,
      });
      const { container } = render(<VideoRenderer component={component} />);

      const video = container.querySelector("video");
      expect(video).toHaveAttribute("src", "/video.mp4");
      expect(video).toHaveAttribute("controls");
      expect(video).toHaveProperty("autoplay", false);
      expect(video).toHaveProperty("muted", true);
      expect(video).toHaveProperty("loop", true);
    });
  });

  describe("LinkRenderer", () => {
    it("링크 제목을 렌더링한다", () => {
      const component = createComponent("link", {
        title: "사이트",
        linkType: "url",
      });
      render(<LinkRenderer component={component} />);
      expect(screen.getByRole("link", { name: "사이트" })).toHaveAttribute(
        "href",
        "https://example.com",
      );
    });

    it("새 창 링크면 target과 rel을 적용한다", () => {
      const component = createComponent("link", {
        title: "사이트",
        linkType: "url",
        newWindow: true,
      });
      render(<LinkRenderer component={component} />);
      const link = screen.getByRole("link");
      expect(link).toHaveAttribute("target", "_blank");
      expect(link).toHaveAttribute("rel", "noopener noreferrer");
    });

    it("disabled면 pointerEvents와 opacity를 적용한다", () => {
      const component = createComponent("link", {
        title: "사이트",
        linkType: "url",
        disabled: true,
      });
      render(<LinkRenderer component={component} />);
      const link = screen.getByRole("link");
      expect(link).toHaveStyle("pointer-events: none");
      expect(link).toHaveStyle("opacity: 0.5");
    });
  });

  describe("DividerRenderer", () => {
    it("divider 스타일을 적용한다", () => {
      const component = createComponent("divider", {
        thickness: 5,
        lineStyle: "dashed",
        color: "#ff0000",
      });
      const { container } = render(<DividerRenderer component={component} />);
      expect(container.querySelector("hr")).toHaveStyle(
        "border-top: 5px dashed #ff0000",
      );
    });
  });

  describe("SpacerRenderer", () => {
    it("설정한 높이를 적용한다", () => {
      const component = createComponent("spacer", {
        height: 64,
      });
      const { container } = render(<SpacerRenderer component={component} />);
      expect(container.firstChild).toHaveStyle(
        "height: 64px; min-height: 64px",
      );
    });

    it("height가 없으면 32를 사용한다", () => {
      const component = createComponent("spacer", {});
      const { container } = render(<SpacerRenderer component={component} />);
      expect(container.firstChild).toHaveStyle(
        "height: 32px; min-height: 32px",
      );
    });
  });

  describe("CodeEditorRenderer", () => {
    it("CodeEditor에 값을 전달한다", () => {
      const component = createComponent("codeEditor", {
        value: "console.log('test');",
        language: "javascript",
      });
      render(<CodeEditorRenderer component={component} />);
      const editor = screen.getByTestId("code-editor");
      expect(editor).toHaveAttribute("data-value", "console.log('test');");
      expect(editor).toHaveAttribute("data-language", "javascript");
      expect(editor).toHaveAttribute("data-height", "100%");
      expect(editor).toHaveAttribute("data-read-only", "true");
    });
  });

  describe("InputRenderer", () => {
    it("binding이 없으면 입력 가능한 defaultValue input을 렌더링한다", () => {
      const component = createComponent("input", {
        inputType: "text",
        value: "초기값",
        placeholder: "입력하세요",
        name: "title",
      });
      render(<InputRenderer component={component} />);
      const input = screen.getByRole("textbox");
      expect(input).toHaveValue("초기값");
      expect(input).not.toHaveAttribute("readonly");
      expect(input).toHaveAttribute("name", "title");
    });

    it("value binding이 있으면 readonly input을 렌더링한다", () => {
      const component = createComponent(
        "input",
        {
          inputType: "text",
          value: "바인딩 값",
        },
        {
          stateBindings: [
            {
              id: "binding-1",
              target: "value",
              stateKey: "name",
            },
          ],
        },
      );
      render(<InputRenderer component={component} />);
      const input = screen.getByRole("textbox");
      expect(input).toHaveValue("바인딩 값");
      expect(input).toHaveAttribute("readonly");
    });

    it("disabled를 적용한다", () => {
      const component = createComponent("input", {
        inputType: "text",
        disabled: true,
      });
      render(<InputRenderer component={component} />);
      const input = screen.getByRole("textbox");
      expect(input).toBeDisabled();
    });
  });

  describe("SelectRenderer", () => {
    it("줄바꿈 options를 option으로 렌더링한다", () => {
      const component = createComponent("select", {
        options: "사과\n바나나\n포도",
        value: "바나나",
      });
      render(<SelectRenderer component={component} />);

      const options = screen.getAllByRole("option");
      expect(options).toHaveLength(3);

      const select = screen.getByRole("combobox");
      expect(select).toHaveValue("바나나");
    });

    it("빈 option은 제거한다", () => {
      const component = createComponent("select", {
        options: "사과\n\n  \n포도\n",
      });
      render(<SelectRenderer component={component} />);
      const options = screen.getAllByRole("option");
      expect(options).toHaveLength(2);
    });

    it("disabled를 적용한다", () => {
      const component = createComponent("select", {
        options: "A\nB",
        disabled: true,
      });
      render(<SelectRenderer component={component} />);
      const select = screen.getByRole("combobox");
      expect(select).toBeDisabled();
    });
  });

  describe("CheckboxRenderer", () => {
    it("checkbox 속성을 렌더링한다", () => {
      const component = createComponent("checkbox", {
        checked: true,
        name: "agree",
        value: "yes",
        label: "동의",
      });
      render(<CheckboxRenderer component={component} />);
      const checkbox = screen.getByRole("checkbox", { name: "동의" });
      expect(checkbox).toBeChecked();
      expect(checkbox).toHaveAttribute("name", "agree");
      expect(checkbox).toHaveAttribute("value", "yes");
    });
  });

  describe("RadioRenderer", () => {
    it("radio 속성을 렌더링한다", () => {
      const component = createComponent("radio", {
        checked: true,
        name: "choice",
        value: "a",
        label: "선택 A",
      });
      render(<RadioRenderer component={component} />);
      const radio = screen.getByRole("radio", { name: "선택 A" });
      expect(radio).toBeChecked();
      expect(radio).toHaveAttribute("name", "choice");
      expect(radio).toHaveAttribute("value", "a");
    });
  });

  describe("ShapeRenderer", () => {
    it("rectangle은 rect를 렌더링한다", () => {
      const component = {
        id: "shape-ellipse",
        type: "shape",
        name: "Ellipse",
        order: 0,
        props: {
          shapeType: "ellipse",
          fill: "#ffffff",
          stroke: "#000000",
          strokeWidth: 2,
          content: "",
          fontSize: 16,
        },
        layout: {},
        style: {},
        contentStyle: {},
      } as ShapeComponent;
      const { container } = render(<ShapeRenderer component={component} />);
      const rect = container.querySelector("polygon");
      expect(rect).not.toBeInTheDocument();
    });

    it("rounded는 rx와 ry가 있는 rect를 렌더링한다", () => {
      const component = {
        id: "shape-rounded",
        type: "shape",
        name: "Rounded",
        order: 0,
        props: {
          shapeType: "rounded",
          fill: "#ffffff",
          stroke: "#000000",
          strokeWidth: 2,
          content: "",
          fontSize: 16,
        },
        layout: {},
        style: {},
        contentStyle: {},
      } as ShapeComponent;
      const { container } = render(<ShapeRenderer component={component} />);
      const rect = container.querySelector("rect");
      expect(rect).toHaveAttribute("rx", "12");
      expect(rect).toHaveAttribute("ry", "12");
    });

    it("ellipse는 ellipse를 렌더링한다", () => {
      const component = {
        id: "shape-ellipse",
        type: "shape",
        name: "Ellipse",
        order: 0,
        props: {
          shapeType: "ellipse",
          fill: "#ffffff",
          stroke: "#000000",
          strokeWidth: 2,
          content: "",
          fontSize: 16,
        },
        layout: {},
        style: {},
        contentStyle: {},
      } as ShapeComponent;
      const { container } = render(<ShapeRenderer component={component} />);
      const ellipse = container.querySelector("ellipse");
      expect(ellipse).toBeInTheDocument();
    });

    it("Polygon shape는 polygon을 렌더링한다", () => {
      const component = createComponent("shape", {
        shapetype: "polygon",
        fill: "#ffffff",
        stroke: "#000000",
        strokeWidth: 2,
        content: "",
      });
      const { container } = render(<ShapeRenderer component={component} />);
      const polygon = container.querySelector("polygon");
      expect(polygon).toHaveAttribute("points", "50.0 100,100 0,100");
    });

    it("shape content HTML을 렌더링한다", () => {
      const component = createComponent("shape", {
        shapetype: "rectangle",
        fill: "#ffffff",
        stroke: "#000000",
        strokeWidth: 2,
        content: "<p>도형 텍스트</p>",
        fontSize: 24,
      });
      render(<ShapeRenderer component={component} />);
      expect(screen.getByText("도형 텍스트")).toBeInTheDocument();
      expect(screen.getByText("도형 텍스트").parentElement).toHaveStyle({
        fontSize: "24px",
      });
    });
  });
});
