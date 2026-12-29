import {
  memo,
  useEffect,
  useState,
  type CSSProperties,
  type FormEvent,
  type ReactNode,
} from "react";
import CodeEditor from "../editor/utils/codeEditor";
import { getLinkHref, getStoreLogoHref } from "../editor/utils/linkUtils";
import { FAKE_IMAGE_URL } from "../../data/data";
import type {
  CanvasComponent,
  LoginFormComponent,
  ProductCardTemplateItem,
  ShapeType,
  SignupFormComponent,
  StorefrontProduct,
} from "../../types/types";
import { getShapePoints } from "../editor/utils/shape";
import { useStorefrontRuntime } from "../storefront/context/useStorefrontRuntime.ts";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { useProductRuntime } from "../storefront/context/useProductRuntime.ts";
import ProductRuntimeProvider from "../storefront/context/ProductRuntimeProvider.tsx";
import { defaultProductCardTemplate } from "../storefront/template/defaultProductCardTemplate.ts";
import { createCartItem } from "../../api/cart-api";
import { useCartRuntime } from "../storefront/context/useCartRuntime.ts";
import { getCachedProducts } from "../../api/storefront-query-cache";
import { useMediaQuery } from "../editor/hooks/useMediaQuery";
import ProductReviewSection from "../storefront/ProductReviewSection.tsx";
import { useLogin } from "../../context/usehooks.ts";
import { useMypageTab } from "../storefront/context/useMypageTab.ts";
import { getStorefrontProducts } from "../../api/product-api.ts";
import { customerLogin, customerSignup } from "../../api/customer-auth-api.ts";
import { clearCustomerTokens } from "../editor/utils/customer-token.ts";
import { showToast } from "../../api/axios-api.ts";
import {
  getPublishedSectionTemplate,
  type PublishedSectionTemplate,
} from "../../api/global-template-api.ts";
import StorefrontRenderer from "../storefront/StorefrontRenderer.tsx";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, Pagination, A11y, Autoplay } from "swiper/modules";

import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";

import type { SectionOverrides } from "../../types/types";
import { applySectionOverrides } from "../editor/utils/sectionOverrideUtils";
import {
  getMenuLabelKey,
  parseMenuLabelHtml,
  parseStoreMenuItems,
  type StoreMenuItem,
} from "../editor/utils/storeMenuUtils.ts";
import DOMPurify from "dompurify";

export type CanvasComponentType = CanvasComponent["type"];

export type ComponentOf<T extends CanvasComponentType> = Extract<
  CanvasComponent,
  { type: T }
>;

export function ButtonRenderer({
  component,
}: {
  component: ComponentOf<"button">;
}) {
  return (
    <button
      type="button"
      className="btn btn-primary w-100"
      disabled={component.props.disabled ?? false}
      style={{ ...component.contentStyle }}
    >
      {component.props.title}
    </button>
  );
}

export function HeadingRenderer({
  component,
}: {
  component: ComponentOf<"heading">;
}) {
  const Tag = `h${component.props.level}` as
    | "h1"
    | "h2"
    | "h3"
    | "h4"
    | "h5"
    | "h6";

  const defaultFontSize =
    {
      1: "2.5rem",
      2: "2rem",
      3: "1.75rem",
      4: "1.5rem",
      5: "1.25rem",
      6: "1rem",
    }[component.props.level] ?? "1rem";

  return (
    <Tag
      style={{
        margin: 0,
        padding: 0,
        fontFamily: "inherit",
        fontSize: defaultFontSize,
        fontWeight: 700,
        lineHeight: 1.2,
        wordBreak: "break-word",
        ...component.contentStyle,
      }}
    >
      {component.props.text || "제목을 입력하세요"}
    </Tag>
  );
}

export function TextareaRenderer({
  component,
}: {
  component: ComponentOf<"textarea">;
}) {
  return (
    <textarea
      value={component.props.value ?? ""}
      placeholder={component.props.placeholder ?? "내용을 입력하세요."}
      disabled={component.props.disabled ?? false}
      rows={1}
      readOnly
      tabIndex={-1}
      ref={(element) => {
        if (!element) return;

        element.style.height = "auto";
        element.style.height = `${element.scrollHeight}px`;
      }}
      style={{
        display: "block",
        boxSizing: "border-box",
        width: "100%",
        maxWidth: "100%",
        overflow: "hidden",
        resize: "none",

        fontFamily: "inherit",
        fontSize: "inherit",
        fontWeight: "inherit",
        fontStyle: "inherit",
        lineHeight: "inherit",
        letterSpacing: "inherit",
        color: "inherit",

        border: "none",
        wordBreak: "break-word",

        ...component.contentStyle,

        pointerEvents: "none",
      }}
    />
  );
}

export function QuillRenderer({
  component,
}: {
  component: ComponentOf<"quill">;
}) {
  function isQuillEmpty(value: string) {
    return (
      value
        .replace(/<br\s*\/?>/gi, "")
        .replace(/<\/p>/gi, "")
        .replace(/<\/div>/gi, "")
        .replace(/<[^>]*>/g, "")
        .replace(/&nbsp;/gi, " ")
        .replace(/\u00A0/g, " ")
        .trim().length === 0
    );
  }

  const isEmpty = isQuillEmpty(component.props.value ?? "");

  return (
    <>
      <style>{`
        .quill-renderer p,
        .quill-renderer blockquote,
        .quill-renderer ul,
        .quill-renderer ol {
          margin: 0;
        }
    `}</style>
      <div
        className="quill-renderer"
        style={{
          pointerEvents: "none",
          wordBreak: "break-word",
          ...component.contentStyle,
        }}
        dangerouslySetInnerHTML={{
          __html: isEmpty
            ? `<span style="color:#6c757d">${
                component.props.placeholder || "본문을 입력하세요."
              }</span>`
            : component.props.value,
        }}
      />
    </>
  );
}

export function ImageRenderer({
  component,
}: {
  component: ComponentOf<"image">;
}) {
  const imageUrl = component.props.urls?.[0];

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        minWidth: 0,
        minHeight: 0,
        overflow: "hidden",
        ...component.contentStyle,
      }}
    >
      {imageUrl ? (
        <img
          src={imageUrl || FAKE_IMAGE_URL}
          alt=""
          draggable={false}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "fill",
            display: "block",
          }}
        />
      ) : (
        <div className="text-secondary">이미지 없음</div>
      )}
    </div>
  );
}

export function StoreLogoRenderer({
  component,
}: {
  component: ComponentOf<"storeLogo">;
}) {
  const { logoUrl, text, homeUrl } = component.props;
  const runtime = useStorefrontRuntime();

  const href = getStoreLogoHref(
    homeUrl?.trim() || (runtime ? `/store/${runtime.storeId}` : "/"),
  );

  return (
    <a
      href={href}
      aria-label={`${text || "쇼핑몰"} 홈으로 이동`}
      onClick={(event) => {
        // 디자인 편집 중에는 페이지 이동 방지
        if (
          event.currentTarget.closest(
            '[data-builder-canvas][data-preview-mode="false"]',
          )
        ) {
          event.preventDefault();
        }
      }}
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        textDecoration: "none",
        color: "inherit",
        fontSize: 24,
        fontWeight: 700,
        ...component.contentStyle,
      }}
    >
      {logoUrl?.trim() ? (
        <img
          src={logoUrl.trim()}
          alt={text || "쇼핑몰 로고"}
          draggable={false}
          style={{
            display: "block",
            width: "100%",
            height: "100%",
            objectFit: "contain",
          }}
        />
      ) : (
        <span>{text || "SHOP LOGO"}</span>
      )}
    </a>
  );
}

export function ImageGalleryRenderer({
  component,
}: {
  component: ComponentOf<"imageGallery">;
}) {
  const { canvasViewport } = useLogin();
  const {
    urls = [],
    columns = 3,
    gap = 8,
    objectFit = "cover",
    borderRadius = 8,
  } = component.props;

  const isMobile =
    useMediaQuery("(max-width: 420px)") || canvasViewport === "mobile";

  const galleryColumns = isMobile ? 1 : columns;

  if (!urls.length) {
    return (
      <div
        style={{
          width: "100%",
          minHeight: 120,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          border: "1px dashed #ced4da",
          borderRadius: 8,
          color: "#868e96",
          ...component.contentStyle,
        }}
      >
        이미지가 없습니다.
      </div>
    );
  }

  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: `repeat(${Math.max(galleryColumns, 1)}, minmax(0, 1fr))`,
        gap,
        width: "100%",
        ...component.contentStyle,
      }}
    >
      {urls.map((url, index) => (
        <div
          key={`${url}-${index}`}
          style={{
            width: "100%",
            aspectRatio: "1 / 1",
            overflow: "hidden",
            borderRadius,
          }}
        >
          <img
            src={url}
            alt={`${component.name ?? "Gallery"} ${index + 1}`}
            draggable={false}
            style={{
              display: "block",
              width: "100%",
              height: "100%",
              objectFit,
            }}
          />
        </div>
      ))}
    </div>
  );
}

export function ImageSliderRenderer({
  component,
}: {
  component: ComponentOf<"imageSlider">;
}) {
  const {
    urls = [],
    autoplay = true,
    interval = 3000,
    showArrows = true,
    showDots = true,
    loop = true,
  } = component.props;

  const slideUrls = urls.filter((url) => url.trim());
  const count = slideUrls.length;
  const canLoop = loop && count > 1;
  const displayUrls = canLoop
    ? [slideUrls[count - 1], ...slideUrls, slideUrls[0]]
    : slideUrls;

  const [currentIndex, setCurrentIndex] = useState(canLoop ? 1 : 0);
  const [transitionEnabled, setTransitionEnabled] = useState(true);
  const realIndex =
    count <= 0
      ? 0
      : canLoop
        ? (currentIndex - 1 + count) % count
        : Math.min(currentIndex, count - 1);

  const goPrev = () => {
    if (count <= 1) {
      return;
    }

    setTransitionEnabled(true);
    setCurrentIndex((prev) => {
      if (canLoop) {
        return Math.max(0, prev - 1);
      }

      return Math.max(0, prev - 1);
    });
  };

  const goNext = () => {
    if (count <= 1) {
      return;
    }

    setTransitionEnabled(true);
    setCurrentIndex((prev) => {
      if (canLoop) {
        return Math.min(count + 1, prev + 1);
      }

      return Math.min(count - 1, prev + 1);
    });
  };

  const handleTransitionEnd = () => {
    if (!canLoop) return;

    if (currentIndex === count + 1) {
      setTransitionEnabled(false);
      setCurrentIndex(1);
      return;
    }

    if (currentIndex === 0) {
      setTransitionEnabled(false);

      setCurrentIndex(count);
    }
  };

  useEffect(() => {
    if (!autoplay || count <= 1) {
      return;
    }

    const timer = window.setInterval(
      () => {
        setTransitionEnabled(true);
        setCurrentIndex((prev) => {
          if (canLoop) {
            return prev + 1;
          }
          return prev >= count - 1 ? 0 : prev + 1;
        });
      },
      Math.max(interval, 500),
    );

    return () => {
      window.clearInterval(timer);
    };
  }, [autoplay, interval, count, canLoop]);

  if (!count) {
    return (
      <div
        className="
          d-flex
          align-items-center
          justify-content-center
          text-secondary
          bg-light
        "
        style={{
          width: "100%",
          height: "100%",
          minHeight: 200,
        }}
      >
        슬라이드 이미지 없음
      </div>
    );
  }

  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        overflow: "hidden",
        ...component.contentStyle,
      }}
    >
      <div
        onTransitionEnd={handleTransitionEnd}
        style={{
          display: "flex",
          width: "100%",
          height: "100%",

          transform: `translateX(-${currentIndex * 100}%)`,

          transition: transitionEnabled ? "transform 350ms ease" : "none",
        }}
      >
        {displayUrls.map((url, index) => (
          <div
            key={`${url}-${index}`}
            style={{
              flex: "0 0 100%",
              width: "100%",
              height: "100%",
              minWidth: 0,
            }}
          >
            <img
              src={url}
              alt=""
              draggable={false}
              style={{
                display: "block",
                width: "100%",
                height: "100%",
                objectFit: "cover",
                userSelect: "none",
                pointerEvents: "none",
              }}
            />
          </div>
        ))}
      </div>

      {showArrows && count > 1 && (
        <>
          <button
            type="button"
            aria-label="이전 슬라이드"
            className="
                btn
                btn-dark
                rounded-circle
              "
            onPointerDown={(event) => {
              event.stopPropagation();
            }}
            onClick={(event) => {
              event.preventDefault();
              event.stopPropagation();

              goPrev();
            }}
            style={{
              position: "absolute",
              left: 12,
              top: "50%",
              zIndex: 5,

              width: 36,
              height: 36,
              padding: 0,

              display: "flex",
              alignItems: "center",
              justifyContent: "center",

              transform: "translateY(-50%)",
            }}
          >
            ‹
          </button>

          <button
            type="button"
            aria-label="다음 슬라이드"
            className="
                btn
                btn-dark
                rounded-circle
              "
            onPointerDown={(event) => {
              event.stopPropagation();
            }}
            onClick={(event) => {
              event.preventDefault();
              event.stopPropagation();

              goNext();
            }}
            style={{
              position: "absolute",
              right: 12,
              top: "50%",
              zIndex: 5,

              width: 36,
              height: 36,
              padding: 0,

              display: "flex",
              alignItems: "center",
              justifyContent: "center",

              transform: "translateY(-50%)",
            }}
          >
            ›
          </button>
        </>
      )}

      {showDots && count > 1 && (
        <div
          style={{
            position: "absolute",
            left: "50%",
            bottom: 12,
            zIndex: 5,

            display: "flex",
            alignItems: "center",
            gap: 7,

            transform: "translateX(-50%)",
          }}
        >
          {slideUrls.map((_, index) => (
            <button
              key={index}
              type="button"
              aria-label={`슬라이드 ${index + 1}`}
              onPointerDown={(event) => {
                event.stopPropagation();
              }}
              onClick={(event) => {
                event.preventDefault();
                event.stopPropagation();

                setTransitionEnabled(true);

                setCurrentIndex(canLoop ? index + 1 : index);
              }}
              style={{
                width: 10,
                height: 10,

                padding: 0,
                border: 0,
                borderRadius: "50%",

                background: "#fff",

                opacity: realIndex === index ? 1 : 0.45,

                cursor: "pointer",

                transition: "opacity 150ms ease",
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export function ImageSwiperSliderRenderer({
  component,
}: {
  component: ComponentOf<"imageSwiperSlider">;
}) {
  const {
    urls = [],
    autoplay = true,
    interval = 3000,
    showArrows = true,
    showDots = true,
    loop = true,
  } = component.props;

  const slideUrls = urls.map((url) => url.trim()).filter(Boolean);
  const count = slideUrls.length;
  const canLoop = loop && count > 1;
  const canAutoplay = autoplay && count > 1;

  if (count === 0) {
    return (
      <div
        className="d-flex align-items-center justify-content-center bg-light text-secondary"
        style={{
          width: "100%",
          height: "100%",
          minHeight: 200,
        }}
      >
        슬라이드 이미지 없음
      </div>
    );
  }

  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        minWidth: 0,
        overflow: "hidden",
        ...component.contentStyle,
      }}
    >
      <Swiper
        key={[count, canLoop, canAutoplay, interval, showArrows, showDots].join(
          "-",
        )}
        modules={[Navigation, Pagination, Autoplay, A11y]}
        slidesPerView={1}
        slidesPerGroup={1}
        spaceBetween={0}
        speed={500}
        loop={canLoop}
        navigation={showArrows && count > 1}
        pagination={
          showDots && count > 1
            ? {
                clickable: true,
              }
            : false
        }
        autoplay={
          canAutoplay
            ? {
                delay: Math.max(interval, 500),
                disableOnInteraction: false,
                pauseOnMouseEnter: true,
              }
            : false
        }
        grabCursor={count > 1}
        allowTouchMove={count > 1}
        watchOverflow
        observer
        observeParents
        style={
          {
            width: "100%",
            height: "100%",
            minWidth: 0,
            "--swiper-navigation-color": "#ffffff",
            "--swiper-pagination-color": "#ffffff",
            "--swiper-navigation-size": "28px",
          } as CSSProperties
        }
      >
        {slideUrls.map((url, index) => (
          <SwiperSlide
            key={`${url}-${index}`}
            style={{
              width: "100%",
              height: "100%",
            }}
          >
            <img
              src={url}
              alt={`슬라이드 이미지 ${index + 1}`}
              draggable={false}
              style={{
                display: "block",
                width: "100%",
                height: "100%",
                objectFit: "cover",
                userSelect: "none",
                pointerEvents: "none",
              }}
            />
          </SwiperSlide>
        ))}
      </Swiper>
    </div>
  );
}

export function VideoRenderer({
  component,
}: {
  component: ComponentOf<"video">;
}) {
  const src = component.props.src;

  if (!src) {
    return (
      <div
        className="
          text-secondary
          border
          rounded
          d-flex
          align-items-center
          justify-content-center
        "
        style={{
          width: "100%",
          minHeight: 180,
          ...component.contentStyle,
        }}
      >
        동영상 없음
      </div>
    );
  }

  return (
    <video
      src={src}
      controls={component.props.controls ?? true}
      autoPlay={component.props.autoplay ?? true}
      muted={component.props.muted ?? false}
      loop={component.props.loop ?? false}
      playsInline
      style={{
        display: "block",
        width: "100%",
        height: "auto",
        minHeight: 180,
        objectFit: "contain",
        ...component.contentStyle,
      }}
    />
  );
}

export function LinkRenderer({
  component,
}: {
  component: ComponentOf<"link">;
}) {
  const href = getLinkHref(component);

  const openNewWindow =
    component.props.linkType === "url" && component.props.newWindow;

  return (
    <a
      href={href}
      target={openNewWindow ? "_blank" : undefined}
      rel={openNewWindow ? "noopener noreferrer" : undefined}
      className="text-decoration-none link-underline link-underline-opacity-0"
      style={{
        display: "inline-block",
        pointerEvents: component.props.disabled ? "none" : "auto",
        opacity: component.props.disabled ? 0.5 : 1,
        ...component.contentStyle,
      }}
    >
      {component.props.title || component.props.value || "링크"}
    </a>
  );
}

export function DividerRenderer({
  component,
}: {
  component: ComponentOf<"divider">;
}) {
  return (
    <hr
      style={{
        width: "100%",
        margin: 0,
        border: 0,

        borderTop: `${component.props.thickness ?? 3}px ${
          component.props.lineStyle ?? "solid"
        } ${component.props.color ?? "#dee2e6"}`,

        ...component.contentStyle,
      }}
    />
  );
}

export function SpacerRenderer({
  component,
}: {
  component: ComponentOf<"spacer">;
}) {
  return (
    <div
      style={{
        width: "100%",
        height: component.props.height ?? 32,
        minHeight: component.props.height ?? 32,
        ...component.contentStyle,
      }}
    />
  );
}

export function CodeEditorRenderer({
  component,
}: {
  component: ComponentOf<"codeEditor">;
}) {
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        minWidth: 0,
        overflow: "hidden",
        ...component.contentStyle,
        backgroundColor: "#1f2329",
      }}
    >
      <CodeEditor
        data={String(component.props.value ?? "")}
        setData={() => {}}
        language={component.props.language}
        height="100%"
        readOnly
      />
    </div>
  );
}

export function InputRenderer({
  component,
}: {
  component: ComponentOf<"input">;
}) {
  const valueBinding = component.stateBindings?.find(
    (binding) => binding.target === "value",
  );

  return (
    <input
      className="form-control"
      type={component.props.inputType ?? "text"}
      {...(valueBinding
        ? {
            value: component.props.value ?? "",
            readOnly: true,
          }
        : {
            defaultValue: component.props.value ?? "",
          })}
      placeholder={component.props.placeholder}
      name={component.props.name}
      style={{ ...component.contentStyle }}
      disabled={component.props.disabled}
    />
  );
}

export function SelectRenderer({
  component,
}: {
  component: ComponentOf<"select">;
}) {
  const options = (component.props.options ?? "")
    .split("\n")
    .map((value) => value.trim())
    .filter(Boolean);

  return (
    <select
      defaultValue={component.props.value ?? ""}
      name={component.props.name ?? ""}
      disabled={component.props.disabled ?? false}
      className="form-select"
      style={{
        width: "100%",
        ...component.contentStyle,
      }}
    >
      {options.map((option) => (
        <option key={option} value={option}>
          {option}
        </option>
      ))}
    </select>
  );
}

export function CheckboxRenderer({
  component,
}: {
  component: ComponentOf<"checkbox">;
}) {
  return (
    <label
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 8,
        ...component.contentStyle,
      }}
    >
      <input
        type="checkbox"
        defaultChecked={component.props.checked ?? false}
        name={component.props.name ?? ""}
        value={component.props.value ?? "on"}
        disabled={component.props.disabled ?? false}
      />

      <span>{component.props.label}</span>
    </label>
  );
}

export function RadioRenderer({
  component,
}: {
  component: ComponentOf<"radio">;
}) {
  return (
    <label
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 8,
        ...component.contentStyle,
      }}
    >
      <input
        type="radio"
        defaultChecked={component.props.checked ?? false}
        name={component.props.name ?? ""}
        value={component.props.value ?? "on"}
        disabled={component.props.disabled ?? false}
      />

      <span>{component.props.label}</span>
    </label>
  );
}

export function ShapeRenderer({
  component,
}: {
  component: ComponentOf<"shape">;
}) {
  const { shapeType, fill, stroke, strokeWidth, content, fontSize } =
    component.props;

  const common = {
    fill,
    stroke,
    strokeWidth,
    vectorEffect: "non-scaling-stroke" as const,
  };

  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        ...component.contentStyle,
      }}
    >
      <svg
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        style={{
          position: "absolute",
          inset: 0,
          display: "block",
          width: "100%",
          height: "100%",
          overflow: "visible",
        }}
      >
        {shapeType === "rectangle" && (
          <rect x="1" y="1" width="98" height="98" {...common} />
        )}

        {shapeType === "rounded" && (
          <rect
            x="1"
            y="1"
            width="98"
            height="98"
            rx="12"
            ry="12"
            {...common}
          />
        )}

        {shapeType === "ellipse" && (
          <ellipse cx="50" cy="50" rx="49" ry="49" {...common} />
        )}

        {!["rectangle", "rounded", "ellipse"].includes(
          shapeType as ShapeType,
        ) && (
          <polygon
            points={getShapePoints(shapeType as ShapeType)}
            {...common}
          />
        )}
      </svg>

      <div
        className="ql-editor"
        style={{
          position: "absolute",
          inset: 0,
          zIndex: 1,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: 12,
          overflow: "hidden",
          background: "transparent",
          fontSize: fontSize ?? 16,
          textAlign: "center",
        }}
        dangerouslySetInnerHTML={{
          __html: content ?? "",
        }}
      />
    </div>
  );
}

export function YouTubeRenderer({
  component,
}: {
  component: ComponentOf<"youtube">;
}) {
  const { url, autoplay, loop } = component.props;

  function getYoutubeId(value: string): string | null {
    try {
      const parsed = new URL(value.trim());
      const host = parsed.hostname.replace(/^www\./, "");
      let id: string | null = null;

      if (host === "youtu.be") {
        id = parsed.pathname.split("/")[1];
      } else if (host === "youtube.com" || host === "m.youtube.com") {
        id = parsed.searchParams.get("v");

        if (!id && /^\/(shorts|embed|live)\//.test(parsed.pathname)) {
          id = parsed.pathname.split("/")[2];
        }
      }

      return id && /^[a-zA-Z0-9_-]{11}$/.test(id) ? id : null;
    } catch {
      return null;
    }
  }

  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        ...component.contentStyle,
      }}
    >
      <iframe
        src={`https://www.youtube.com/embed/${getYoutubeId(url)}?autoplay=${autoplay ? 1 : 0}&loop=${loop ? 1 : 0}`}
        title={`유튜브 ${url}`}
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        referrerPolicy="strict-origin-when-cross-origin"
        allowFullScreen
        loading="lazy"
        width="100%"
        height="100%"
      />
    </div>
  );
}

export function ProductListRenderer({
  component,
}: {
  component: ComponentOf<"productList">;
}) {
  const { canvasViewport } = useLogin();
  const { storeId } = useStorefrontRuntime();

  const [products, setProducts] = useState<StorefrontProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const {
    title,
    limit,
    categoryId,
    columns = 4,
    gap = 16,
    cardPadding = 16,
    cardBorderRadius = 8,
    sort = "LATEST",
    showSoldOut = true,
    cardTemplate,
  } = component.props;

  const isMobile =
    useMediaQuery("(max-width: 420px)") || canvasViewport === "mobile";
  const isTablet =
    useMediaQuery("(min-width: 421px) and (max-width: 769px)") ||
    canvasViewport === "tablet";

  const responsiveColumns = isMobile
    ? Math.min(columns, 1)
    : isTablet
      ? Math.min(columns, 2)
      : Math.max(columns, 4);

  const responsiveGap = isMobile ? Math.min(gap, 12) : gap;
  const responsiveCardPadding = isMobile
    ? Math.min(cardPadding, 12)
    : cardPadding;

  useEffect(() => {
    let cancelled = false;

    const loadProducts = async () => {
      try {
        setLoading(true);
        setError(false);

        const query = {
          categoryId,
          sort,
          limit,
          showSoldOut,
        };

        const data = await getCachedProducts(storeId, query, () =>
          getStorefrontProducts(storeId, query),
        );

        if (!cancelled) {
          setProducts(data);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    void loadProducts();

    return () => {
      cancelled = true;
    };
  }, [storeId, limit, showSoldOut, sort, categoryId]);

  if (loading) {
    return <div>상품을 불러오는 중입니다.</div>;
  }

  if (error) {
    return <div>상품을 불러올 수 없습니다.</div>;
  }

  return (
    <section
      style={{
        width: "100%",
        ...component.contentStyle,
      }}
    >
      {title && (
        <h2
          style={{
            margin: "0 0 16px",
          }}
        >
          {title}
        </h2>
      )}

      {products.length === 0 ? (
        <div>등록된 상품이 없습니다.</div>
      ) : (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: `repeat(${responsiveColumns}, minmax(0, 1fr))`,
            gap: responsiveGap,
          }}
        >
          {products.slice(0, columns).map((product) => (
            <ProductRuntimeProvider key={product.productId} product={product}>
              <article
                style={{
                  minWidth: 0,
                  maxWidth: !isMobile && !isTablet ? "280px" : "100%",
                  padding: responsiveCardPadding,
                  borderRadius: cardBorderRadius,
                  border: "1px solid #e5e7eb",
                }}
              >
                <ProductCardTemplateRenderer
                  items={cardTemplate ?? defaultProductCardTemplate}
                />
              </article>
            </ProductRuntimeProvider>
          ))}
        </div>
      )}
    </section>
  );
}

export function SwiperProductListRenderer({
  component,
}: {
  component: ComponentOf<"swiperProductList">;
}) {
  const { canvasViewport } = useLogin();
  const { storeId } = useStorefrontRuntime();

  const [products, setProducts] = useState<StorefrontProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const {
    title,
    limit,
    categoryId,
    columns = 4,
    gap = 16,
    cardPadding = 16,
    cardBorderRadius = 8,
    sort = "LATEST",
    showSoldOut = true,
    cardTemplate,
  } = component.props;

  const isMobile =
    useMediaQuery("(max-width: 420px)") || canvasViewport === "mobile";
  const isTablet =
    useMediaQuery("(min-width: 421px) and (max-width: 769px)") ||
    canvasViewport === "tablet";

  const responsiveColumns = isMobile
    ? 1
    : isTablet
      ? Math.min(columns, 2)
      : Math.max(1, columns);

  const responsiveGap = isMobile ? Math.min(gap, 12) : gap;
  const responsiveCardPadding = isMobile
    ? Math.min(cardPadding, 12)
    : cardPadding;

  useEffect(() => {
    let cancelled = false;

    const loadProducts = async () => {
      try {
        setLoading(true);
        setError(false);

        const query = {
          categoryId,
          sort,
          limit,
          showSoldOut,
        };

        const data = await getCachedProducts(storeId, query, () =>
          getStorefrontProducts(storeId, query),
        );

        if (!cancelled) {
          setProducts(data);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    void loadProducts();

    return () => {
      cancelled = true;
    };
  }, [storeId, limit, showSoldOut, sort, categoryId]);

  if (loading) {
    return <div>상품을 불러오는 중입니다.</div>;
  }

  if (error) {
    return <div>상품을 불러올 수 없습니다.</div>;
  }

  return (
    <section
      style={{
        width: "100%",
        ...component.contentStyle,
      }}
    >
      {title && (
        <h2
          style={{
            margin: "0 0 16px",
          }}
        >
          {title}
        </h2>
      )}

      {products.length === 0 ? (
        <div>등록된 상품이 없습니다.</div>
      ) : (
        <Swiper
          modules={[Navigation, Pagination, A11y]}
          slidesPerView={responsiveColumns}
          slidesPerGroup={1}
          spaceBetween={responsiveGap}
          navigation={!isMobile}
          pagination={{
            clickable: true,
            dynamicBullets: true,
          }}
          watchOverflow
          grabCursor
          observer
          observeParents
          style={{
            width: "100%",
            minWidth: 0,
            paddingBottom: 36,
          }}
        >
          {products.map((product) => (
            <SwiperSlide
              key={product.productId}
              style={{
                height: "auto",
                display: "flex",
              }}
            >
              <ProductRuntimeProvider product={product}>
                <article
                  style={{
                    width: "100%",
                    minWidth: 0,
                    padding: responsiveCardPadding,
                    borderRadius: cardBorderRadius,
                    border: "1px solid #e5e7eb",
                    boxSizing: "border-box",
                    overflow: "hidden",
                  }}
                >
                  <ProductCardTemplateRenderer
                    items={cardTemplate ?? defaultProductCardTemplate}
                  />
                </article>
              </ProductRuntimeProvider>
            </SwiperSlide>
          ))}
        </Swiper>
      )}
    </section>
  );
}

export function CartButtonRenderer({
  component,
}: {
  component: ComponentOf<"cartButton">;
}) {
  const navigate = useNavigate();

  const { storeId, mode } = useStorefrontRuntime();
  const { totalQuantity } = useCartRuntime();

  const handleClick = () => {
    if (mode === "builder") {
      showToast("빌더 모드입니다.", "info", "builder");
      return;
    }

    navigate(`/store/${storeId}/cart`);
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      className="btn btn-outline-primary btn-sm"
      style={{
        width: "100%",
        height: "100%",
        cursor: mode === "builder" ? "default" : "pointer",
        ...component.contentStyle,
      }}
    >
      {component.props.title}

      {totalQuantity > 0 && (
        <span style={{ marginLeft: 6 }}>({totalQuantity})</span>
      )}
    </button>
  );
}

export function ProductCardRenderer({ children }: { children: ReactNode }) {
  const navigate = useNavigate();

  const { product } = useProductRuntime();
  const { storeId, mode } = useStorefrontRuntime();

  const handleClick = () => {
    if (mode === "builder") {
      showToast("빌더 모드입니다.", "info", "builder");
      return;
    }

    navigate(`/store/${storeId}/products/${product.slug}`);
  };

  return (
    <article
      onClick={handleClick}
      style={{
        minWidth: 0,
        cursor: mode === "storefront" ? "pointer" : "default",
      }}
    >
      {children}
    </article>
  );
}

function PriceRenderer({
  fontSize = 16,
  fontWeight = 700,
}: {
  fontSize?: number;
  fontWeight?: number;
}) {
  const { product } = useProductRuntime();

  return (
    <div
      style={{
        fontSize,
        fontWeight,
      }}
    >
      {product.basePrice.toLocaleString()} {product.currency}
    </div>
  );
}

export function ProductCardTemplateRenderer({
  items,
}: {
  items: ProductCardTemplateItem[];
}) {
  const { product } = useProductRuntime();

  return (
    <>
      {items.map((item) => {
        if (item.enabled === false) {
          return null;
        }

        switch (item.type) {
          case "productDetailButton":
            return (
              <ProductDetailButtonRenderer
                key={item.id}
                label={item.props.label}
              />
            );
          case "variantSelector":
            return (
              <ProductVariantSelectorRenderer
                key={item.id}
                placeholder={item.props.placeholder}
              />
            );
          case "addToCartButton":
            return (
              <AddToCartButtonRenderer key={item.id} label={item.props.label} />
            );

          case "productImage":
            return (
              <div
                key={item.id}
                style={{
                  width: "100%",
                  height: item.props.height,
                  marginBottom: 10,
                  overflow: "hidden",
                  borderRadius: item.props.borderRadius,
                }}
              >
                {product.imageUrls ? (
                  <img
                    src={product.imageUrls?.at(-1)}
                    alt={product.name}
                    draggable={false}
                    style={{
                      display: "block",
                      width: "100%",
                      height: "100%",
                      objectFit: item.props.objectFit,
                    }}
                  />
                ) : (
                  <div
                    style={{
                      width: "100%",
                      height: "100%",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      background: "#f3f4f6",
                      fontSize: 13,
                    }}
                  >
                    이미지 없음
                  </div>
                )}
              </div>
            );

          case "productName":
            return (
              <div
                key={item.id}
                style={{
                  fontSize: item.props.fontSize,
                  fontWeight: item.props.fontWeight,
                  marginBottom: 6,
                }}
              >
                {product.name}
              </div>
            );

          case "productBrand":
            if (!product.brand) {
              return null;
            }

            return (
              <div
                key={item.id}
                style={{
                  fontSize: item.props.fontSize,
                  marginBottom: 6,
                }}
              >
                {product.brand}
              </div>
            );

          case "price":
            return (
              <PriceRenderer
                key={item.id}
                fontSize={item.props.fontSize}
                fontWeight={item.props.fontWeight}
              />
            );

          default:
            return null;
        }
      })}
    </>
  );
}

export function AddToCartButtonRenderer({
  style,
  label,
}: {
  style?: React.CSSProperties;
  label: string;
}) {
  const { isCustomerLogin } = useLogin();
  const { selectedVariant, quantity, setQuantity } = useProductRuntime();
  const { refreshCart } = useCartRuntime();
  const { storeId, mode } = useStorefrontRuntime();

  const [adding, setAdding] = useState(false);
  const [message, setMessage] = useState("");

  const soldOut =
    selectedVariant != null && selectedVariant.availableQuantity <= 0;

  const disabled =
    !selectedVariant ||
    soldOut ||
    quantity <= 0 ||
    quantity > selectedVariant.availableQuantity;

  const handleClick = async (event: React.MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();

    if (mode === "builder") {
      showToast("빌더 모드입니다.", "info", "builder");
      return;
    }

    if (adding) {
      return;
    }

    if (!isCustomerLogin) {
      setMessage("로그인이 필요합니다.");
      return;
    }

    if (!selectedVariant) {
      setMessage("옵션을 선택해주세요.");
      return;
    }

    if (selectedVariant.availableQuantity <= 0) {
      setMessage("품절된 옵션입니다.");
      return;
    }

    if (quantity <= 0 || quantity > selectedVariant.availableQuantity) {
      setMessage("구매 가능한 수량을 확인해주세요.");
      return;
    }

    setAdding(true);
    setMessage("");

    try {
      await createCartItem(storeId, {
        variantId: selectedVariant.variantId,
        quantity,
      });

      setQuantity(1);
      setMessage("장바구니에 담았습니다.");

      await refreshCart();
    } catch (error) {
      console.error("장바구니 추가 실패", error);
      setMessage("장바구니 추가에 실패했습니다.");
    } finally {
      setAdding(false);
    }
  };

  const buttonLabel = soldOut ? "품절" : adding ? "담는 중..." : label;

  return (
    <div>
      <button
        type="button"
        onClick={handleClick}
        disabled={adding || disabled || soldOut}
        className="btn btn-outline-primary btn-sm"
        style={{
          width: "100%",
          padding: "5px 14px",
          margin: "5px 0",
          borderRadius: 6,
          cursor: "pointer",
          opacity: adding || disabled || soldOut ? 0.8 : 1,
          ...style,
        }}
      >
        {buttonLabel}
      </button>

      {message && (
        <div
          style={{
            marginTop: 6,
            fontSize: 12,
          }}
        >
          {message}
        </div>
      )}
    </div>
  );
}

export function ProductVariantSelectorRenderer({
  placeholder,
}: {
  placeholder: string;
}) {
  const { product, selectedVariant, setSelectedVariant } = useProductRuntime();

  const { mode } = useStorefrontRuntime();

  if (!product.variants?.length) {
    return null;
  }

  const selectedIndex = selectedVariant
    ? product.variants.findIndex(
        (variant) =>
          variant === selectedVariant ||
          (variant.variantId != null &&
            variant.variantId === selectedVariant.variantId) ||
          (variant.optionName === selectedVariant.optionName &&
            variant.optionValue === selectedVariant.optionValue),
      )
    : -1;

  return (
    <select
      value={selectedIndex >= 0 ? String(selectedIndex) : ""}
      onClick={(event) => {
        event.stopPropagation();
      }}
      onChange={(event) => {
        event.stopPropagation();

        if (mode === "builder") {
          return;
        }

        if (event.target.value === "") {
          setSelectedVariant(null);
          return;
        }

        const index = Number(event.target.value);

        const variant = product.variants[index] ?? null;

        setSelectedVariant(variant);
      }}
      style={{
        width: "100%",
        padding: "5px 10px",
        margin: "5px 0",
      }}
    >
      <option key="placeholder" value="">
        {placeholder}
      </option>

      {product.variants.map((variant, index) => {
        const soldOut = variant.availableQuantity <= 0;

        return (
          <option
            key={
              variant.variantId != null
                ? `variant-${variant.variantId}`
                : `temp-${variant.optionName}-${variant.optionValue}-${index}`
            }
            value={String(index)}
            disabled={soldOut}
          >
            {variant.optionName}
            {variant.optionValue ? ` - ${variant.optionValue}` : ""}
            {soldOut ? " (품절)" : ""}
          </option>
        );
      })}
    </select>
  );
}

export function ProductDetailButtonRenderer({ label }: { label: string }) {
  const navigate = useNavigate();
  const { product } = useProductRuntime();
  const { storeId, mode } = useStorefrontRuntime();

  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();

    if (mode === "builder") {
      showToast("빌더 모드입니다.", "info", "builder");
      return;
    }

    navigate(`/store/${storeId}/products/${product.slug}`);
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      className="btn btn-success btn-sm"
      style={{
        width: "100%",
        padding: "5px 14px",
        margin: "5px 0",
        cursor: mode === "builder" ? "default" : "pointer",
      }}
    >
      {label}
    </button>
  );
}

export function ProductNameRenderer({
  component,
}: {
  component: ComponentOf<"productName">;
}) {
  const { product } = useProductRuntime();

  return (
    <div
      style={{
        fontSize: component.props.fontSize,
        fontWeight: component.props.fontWeight,
        ...component.contentStyle,
      }}
    >
      {product.name}
    </div>
  );
}

export function ProductDescriptionRenderer({
  component,
}: {
  component: ComponentOf<"productDescription">;
}) {
  const { product } = useProductRuntime();

  if (!product.description) {
    return null;
  }

  return (
    <div
      style={{
        fontSize: component.props.fontSize,
        whiteSpace: "pre-wrap",
        ...component.contentStyle,
      }}
    >
      {product.description}
    </div>
  );
}

export function ProductPriceRenderer({
  component,
}: {
  component: ComponentOf<"productPrice">;
}) {
  const { product, selectedVariant } = useProductRuntime();

  const price = selectedVariant?.price ?? product.basePrice;

  return (
    <div
      style={{
        fontSize: component.props.fontSize,
        fontWeight: component.props.fontWeight,
        ...component.contentStyle,
      }}
    >
      {price.toLocaleString()} {product.currency}
    </div>
  );
}

export function ProductImageRenderer({
  component,
}: {
  component: ComponentOf<"productImage">;
}) {
  const { product } = useProductRuntime();

  return (
    <div
      style={{
        width: "100%",
        overflow: "hidden",
        height: component.props.height,
        borderRadius: component.props.borderRadius,
        ...component.contentStyle,
      }}
    >
      {product.imageUrls ? (
        <img
          src={product.imageUrls?.at(-1)}
          alt={product.name}
          draggable={false}
          style={{
            display: "block",
            width: "100%",
            height: "100%",
            objectFit: component.props.objectFit,
          }}
        />
      ) : (
        <div
          style={{
            width: "100%",
            height: "100%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: "#f3f4f6",
          }}
        >
          이미지 없음
        </div>
      )}
    </div>
  );
}

export function ProductVariantSelectorComponentRenderer({
  component,
}: {
  component: ComponentOf<"productVariantSelector">;
}) {
  return (
    <div style={{ ...component.contentStyle }}>
      <ProductVariantSelectorRenderer
        placeholder={component.props.placeholder}
      />
    </div>
  );
}

export function ProductQuantityRenderer({
  component,
}: {
  component: ComponentOf<"productQuantity">;
}) {
  const { selectedVariant, quantity, setQuantity } = useProductRuntime();
  const { mode } = useStorefrontRuntime();
  const maxQuantity = selectedVariant?.availableQuantity ?? 1;

  return (
    <label
      style={{
        display: "flex",
        alignItems: "center",
        gap: "12px",
      }}
    >
      <div
        style={{
          fontWeight: 600,
          ...component.contentStyle,
        }}
      >
        {component.props.label}
      </div>

      <input
        type="number"
        min={1}
        max={maxQuantity || undefined}
        value={quantity}
        disabled={mode === "builder" || !selectedVariant || maxQuantity <= 0}
        onChange={(event) => {
          const value = Number(event.target.value);

          if (!Number.isInteger(value)) {
            return;
          }

          const nextQuantity = Math.max(1, Math.min(value, maxQuantity));

          setQuantity(nextQuantity);
        }}
      />
    </label>
  );
}

export function ProductAddToCartRenderer({
  component,
}: {
  component: ComponentOf<"productAddToCart">;
}) {
  return (
    <AddToCartButtonRenderer
      style={{ ...component.contentStyle }}
      label={component.props.label}
    />
  );
}

export default function ProductReviewListRenderer({
  component,
}: {
  component: ComponentOf<"productReviewList">;
}) {
  const { product } = useProductRuntime();
  const { storeId, mode } = useStorefrontRuntime();

  const { title, showSummary, showDate } = component.props;

  if (mode === "builder") {
    return (
      <section
        style={{
          padding: 24,
          ...component.contentStyle,
        }}
      >
        <h2 style={{ marginTop: 0 }}>{title || "상품 리뷰"}</h2>

        {showSummary && (
          <div style={{ marginBottom: 20 }}>
            <strong style={{ fontSize: 26 }}>4.8</strong>
            <span style={{ color: "#f59e0b", marginLeft: 12 }}>★★★★★</span>
            <span style={{ marginLeft: 12, color: "#6b7280" }}>리뷰 24개</span>
          </div>
        )}

        <div
          style={{
            border: "1px solid #e5e7eb",
            borderRadius: 10,
            padding: 18,
          }}
        >
          <div style={{ color: "#f59e0b" }}>★★★★★</div>

          <p>상품 리뷰가 표시되는 영역입니다.</p>

          {showDate && (
            <span style={{ color: "#9ca3af", fontSize: 12 }}>2026.10.10</span>
          )}
        </div>
      </section>
    );
  }

  if (!product.productId || !storeId) {
    return null;
  }

  return (
    <ProductReviewSection
      key={`${storeId}-${product.productId}`}
      contentStyle={component.contentStyle}
      storeId={storeId}
      productId={product.productId}
      title={title}
      showSummary={showSummary}
      showDate={showDate}
    />
  );
}

export function MypageTabButtonRenderer({
  component,
}: {
  component: ComponentOf<"mypageTabButton">;
}) {
  const { activeTab, setActiveTab } = useMypageTab();
  const { tabId, label } = component.props;
  const isActive = activeTab === tabId;

  const buttonStyle: CSSProperties = {
    display: "flex",
    alignItems: "center",
    width: "100%",
    padding: "14px 16px",
    border: "none",
    borderRadius: 10,
    background: isActive ? "#eff6ff" : "transparent",
    color: isActive ? "#2563eb" : "#475569",
    fontSize: 14,
    fontWeight: isActive ? 700 : 500,
    textAlign: "left",
    cursor: "pointer",
    transition: "background 0.2s, color 0.2s",
    ...component.contentStyle,
  };

  return (
    <button
      type="button"
      style={buttonStyle}
      onClick={() => setActiveTab(tabId)}
      aria-pressed={isActive}
    >
      {label}
    </button>
  );
}

export function LoginFormRenderer({
  component,
}: {
  component: LoginFormComponent;
}) {
  const { storeId } = useParams<{ storeId: string }>();
  const location = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const { title, emailLabel, passwordLabel, submitLabel } = component.props;

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const id = Number(storeId);
    if (!Number.isSafeInteger(id) || id <= 0) {
      setError("잘못된 스토어 주소입니다.");
      return;
    }
    if (!email.trim() || !password) {
      setError("이메일과 비밀번호를 입력해주세요.");
      return;
    }
    setLoading(true);
    setError("");
    try {
      await customerLogin(id, { email: email.trim(), password });

      const from = new URLSearchParams(location.search).get("from");
      const safeFrom =
        from?.startsWith("/") &&
        !from.startsWith("//") &&
        !from.startsWith("/\\")
          ? from
          : null;
      window.location.replace(safeFrom ?? "/store/" + id);
    } catch (err) {
      console.error("고객 로그인 실패", err);
      setError("이메일 또는 비밀번호를 확인해주세요.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section
      style={{
        width: "100%",
        maxWidth: 420,
        margin: "0 auto",
        padding: 24,
        background: "#fff",
        borderRadius: 16,
        boxShadow: "0 8px 32px #00000012",
        ...component.contentStyle,
      }}
    >
      <h2 style={{ textAlign: "center", marginBottom: 24 }}>{title}</h2>
      <form
        onSubmit={(event) => {
          void submit(event);
        }}
      >
        <label style={{ display: "block", marginBottom: 16 }}>
          {emailLabel}
          <input
            type="email"
            className="form-control"
            autoComplete="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            style={{
              display: "block",
              width: "100%",
              padding: 12,
              marginTop: 8,
              boxSizing: "border-box",
            }}
          />
        </label>
        <label style={{ display: "block", marginBottom: 16 }}>
          {passwordLabel}
          <input
            type="password"
            className="form-control"
            autoComplete="current-password"
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            style={{
              display: "block",
              width: "100%",
              padding: 12,
              marginTop: 8,
              boxSizing: "border-box",
            }}
          />
        </label>
        {error && (
          <p role="alert" style={{ color: "#b91c1c" }}>
            {error}
          </p>
        )}
        <button type="submit" className="w-100 btn btn-primary">
          {loading ? "로그인 중..." : submitLabel}
        </button>
      </form>
    </section>
  );
}

export function SignupFormRenderer({
  component,
}: {
  component: SignupFormComponent;
}) {
  const { storeId } = useParams<{ storeId: string }>();
  const location = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [passwordConfirm, setPasswordConfirm] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const {
    title,
    emailLabel,
    passwordLabel,
    passwordConfirmLabel,
    nameLabel,
    phoneLabel,
    submitLabel,
  } = component.props;

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const id = Number(storeId);
    if (!Number.isSafeInteger(id) || id <= 0) {
      setError("잘못된 스토어 주소입니다.");
      return;
    }
    if (
      !email.trim() ||
      !password ||
      !passwordConfirm ||
      !name.trim() ||
      !phone.trim()
    ) {
      setError(
        "이메일, 비밀번호, 비밀번호 확인, 이름, 전화번호를 입력해주세요.",
      );
      return;
    }
    setLoading(true);
    setError("");
    try {
      await customerSignup(id, {
        email: email.trim(),
        password,
        passwordConfirm,
        name: name.trim(),
        phone: phone.trim(),
      });

      const from = new URLSearchParams(location.search).get("from");
      const safeFrom =
        from?.startsWith("/") &&
        !from.startsWith("//") &&
        !from.startsWith("/\\")
          ? from
          : null;
      window.location.replace(safeFrom ?? "/store/" + id);
    } catch (err) {
      console.error("고객 회원가입 실패", err);
      setError(
        "회원가입에 실패했습니다. 이메일, 비밀번호, 비밀번호 확인, 이름, 전화번호를 확인해주세요.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <section
      style={{
        width: "100%",
        maxWidth: 420,
        margin: "0 auto",
        padding: 24,
        background: "#fff",
        borderRadius: 16,
        boxShadow: "0 8px 32px #00000012",
        ...component.contentStyle,
      }}
    >
      <h2 style={{ textAlign: "center", marginBottom: 24 }}>{title}</h2>
      <form
        onSubmit={(event) => {
          void submit(event);
        }}
      >
        <label style={{ display: "block", marginBottom: 16 }}>
          {emailLabel}
          <input
            type="email"
            className="form-control"
            autoComplete="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            style={{
              display: "block",
              width: "100%",
              padding: 12,
              marginTop: 8,
              boxSizing: "border-box",
            }}
          />
        </label>
        <label style={{ display: "block", marginBottom: 16 }}>
          {passwordLabel}
          <input
            type="password"
            className="form-control"
            autoComplete="current-password"
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            style={{
              display: "block",
              width: "100%",
              padding: 12,
              marginTop: 8,
              boxSizing: "border-box",
            }}
          />
        </label>
        <label style={{ display: "block", marginBottom: 16 }}>
          {passwordConfirmLabel}
          <input
            type="password"
            className="form-control"
            autoComplete="new-password"
            required
            value={passwordConfirm}
            onChange={(event) => setPasswordConfirm(event.target.value)}
            style={{
              display: "block",
              width: "100%",
              padding: 12,
              marginTop: 8,
              boxSizing: "border-box",
            }}
          />
        </label>
        <label style={{ display: "block", marginBottom: 16 }}>
          {nameLabel}
          <input
            type="text"
            className="form-control"
            autoComplete="name"
            required
            value={name}
            onChange={(event) => setName(event.target.value)}
            style={{
              display: "block",
              width: "100%",
              padding: 12,
              marginTop: 8,
              boxSizing: "border-box",
            }}
          />
        </label>
        <label style={{ display: "block", marginBottom: 16 }}>
          {phoneLabel}
          <input
            type="tel"
            className="form-control"
            autoComplete="tel"
            required
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
            style={{
              display: "block",
              width: "100%",
              padding: 12,
              marginTop: 8,
              boxSizing: "border-box",
            }}
          />
        </label>
        {error && (
          <p role="alert" style={{ color: "#b91c1c" }}>
            {error}
          </p>
        )}
        <button type="submit" className="w-100 btn btn-primary">
          {loading ? "회원가입 등록 중..." : submitLabel}
        </button>
      </form>
    </section>
  );
}

export function CustomerLoginLogoutButtonRenderer({
  component,
}: {
  component: ComponentOf<"customerLoginLogoutButton">;
}) {
  const { storeId, mode } = useStorefrontRuntime();
  const { isCustomerLogin, setIsCustomerLogin } = useLogin();
  const { setCart } = useCartRuntime();

  const handleClick = () => {
    if (mode === "builder") {
      showToast("빌더 모드입니다.", "info", "builder");
      return;
    }

    if (isCustomerLogin) {
      if (window.confirm("로그아웃 하시겠습니까?")) {
        clearCustomerTokens();
        setIsCustomerLogin(false);
        setCart(null);
        return;
      }
    }
    if (!isCustomerLogin) {
      window.location.replace("/store/" + storeId + "/login");
      return;
    }
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      className="btn btn-outline-primary btn-sm"
      style={{
        width: "100%",
        height: "100%",
        cursor: mode === "builder" ? "default" : "pointer",
        ...component.contentStyle,
      }}
    >
      {isCustomerLogin ? "로그아웃" : "로그인"}
    </button>
  );
}

function SectionContent({
  instanceId,
  templateId,
  contentStyle,
  overrides,
}: {
  instanceId: string;
  templateId: number;
  contentStyle?: React.CSSProperties;
  overrides?: SectionOverrides;
}) {
  const { storeId, mode } = useStorefrontRuntime();

  const [template, setTemplate] = useState<PublishedSectionTemplate | null>(
    null,
  );

  const [error, setError] = useState(false);

  useEffect(() => {
    let active = true;

    getPublishedSectionTemplate(storeId, templateId)
      .then((data) => {
        if (active) setTemplate(data);
      })
      .catch(() => {
        if (active) setError(true);
      });

    return () => {
      active = false;
    };
  }, [storeId, templateId]);

  const components = applySectionOverrides(
    template?.components ?? [],
    overrides,
  );

  if (error) {
    return mode === "builder" ? (
      <div>공통 섹션을 불러오지 못했습니다.</div>
    ) : null;
  }

  if (!template) {
    return <div>섹션 로딩 중...</div>;
  }

  if (mode === "builder") {
    return (
      <div
        style={{
          border: "1px dashed #8b5cf6",
          borderRadius: 6,
          padding: 12,
          ...contentStyle,
        }}
      >
        <div
          style={{
            color: "#8b5cf6",
            fontSize: 12,
            fontWeight: 700,
          }}
        >
          공통 섹션 · {template.name}
        </div>

        <div
          data-shared-preview-content
          data-section-instance-id={instanceId}
          style={{ pointerEvents: "none" }}
        >
          <StorefrontRenderer components={components} />
        </div>
      </div>
    );
  }

  return (
    <section data-template-id={templateId} style={{ ...contentStyle }}>
      <StorefrontRenderer components={components} />
    </section>
  );
}

export function ReusableSectionRenderer({
  component,
}: {
  component: ComponentOf<"globalSection">;
}) {
  const { storeId, mode } = useStorefrontRuntime();

  if (
    !Number.isInteger(component.props.templateId) ||
    component.props.templateId <= 0
  ) {
    return mode === "builder" ? (
      <div
        style={{
          padding: 24,
          border: "1px dashed #94a3b8",
          borderRadius: 8,
          color: "#64748b",
          textAlign: "center",
          backgroundColor: "#f8fafc",
        }}
      >
        연결된 공통 섹션이 없습니다.
        <br />
        오른쪽 에디터에서 공통 섹션을 선택해주세요.
      </div>
    ) : null;
  }

  return (
    <SectionContent
      key={`${storeId}:${component.props.templateId}`}
      instanceId={component.id}
      templateId={component.props.templateId}
      contentStyle={{ ...component.contentStyle }}
      overrides={component.props.overrides}
    />
  );
}

export const StoreMenuRenderer = memo(
  ({ component }: { component: ComponentOf<"storeMenu"> }) => {
    const runtime = useStorefrontRuntime();
    const [openedIndex, setOpenedIndex] = useState<number | null>(null);
    const { items = "", direction = "row", gap = 24 } = component.props;

    const baseUrl = runtime ? `/store/${runtime.storeId}` : "";
    const menus = parseStoreMenuItems(items);

    const resolveHref = (path: string) => {
      if (/^https?:\/\//i.test(path)) {
        return path;
      }

      if (path === "/") {
        return baseUrl || "/";
      }

      if (
        !path.startsWith("/") ||
        path.startsWith("//") ||
        /[\s\\]/.test(path) ||
        path.split("/").some((segment) => segment === ".." || segment === ".")
      ) {
        return "#";
      }

      return `${baseUrl}${path}`;
    };

    const labels = parseMenuLabelHtml(component.props.labelHtml);

    const renderMenuLabel = (menu: StoreMenuItem, parent?: StoreMenuItem) => {
      const key = getMenuLabelKey(menu, parent);
      const html = labels[key];

      if (html === undefined) {
        return <div className="store-menu-label">{menu.label}</div>;
      }

      return (
        <div
          className="store-menu-label"
          dangerouslySetInnerHTML={{
            __html: DOMPurify.sanitize(html, {
              ALLOWED_TAGS: [
                "p",
                "span",
                "strong",
                "b",
                "em",
                "i",
                "u",
                "s",
                "br",
                "sub",
                "sup",
              ],
              ALLOWED_ATTR: ["class", "style"],
            }),
          }}
        />
      );
    };

    return (
      <nav
        aria-label="쇼핑몰 메뉴"
        style={{
          display: "flex",
          flexDirection: direction,
          alignItems: "center",
          justifyContent: "center",
          flexWrap: "wrap",
          gap,
          width: "100%",
          ...component.contentStyle,
          pointerEvents: "auto",
        }}
      >
        {menus.map((menu, index) => {
          const hasChildren = menu.children.length > 0;

          const isOpened = openedIndex === index;

          return (
            <div
              key={`${menu.label}-${index}`}
              style={{
                position: "relative",
              }}
              onPointerEnter={(event) => {
                if (event.pointerType === "mouse") {
                  setOpenedIndex(index);
                }
              }}
              onPointerLeave={(event) => {
                if (event.pointerType === "mouse") {
                  setOpenedIndex(null);
                }
              }}
              onBlur={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget)) {
                  setOpenedIndex(null);
                }
              }}
              onKeyDown={(event) => {
                if (event.key === "Escape") {
                  event.currentTarget.querySelector("button")?.focus();

                  setOpenedIndex(null);
                }
              }}
            >
              {/* 상위 메뉴 */}
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 4,
                }}
              >
                <a
                  className="store-menu-link"
                  href={resolveHref(menu.path)}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    padding: "10px 0",
                    color: "inherit",
                    textDecoration: "none",
                    whiteSpace: "nowrap",
                    lineHeight: 1.5,
                  }}
                >
                  {renderMenuLabel(menu)}
                </a>

                {/* 서브메뉴 열기 버튼 */}
                {hasChildren && (
                  <button
                    type="button"
                    aria-label={`${menu.label} 서브메뉴`}
                    aria-expanded={isOpened}
                    onClick={() => {
                      setOpenedIndex(isOpened ? null : index);
                    }}
                    style={{
                      border: "none",
                      background: "transparent",
                      color: "inherit",
                      padding: "6px",
                      cursor: "pointer",
                      fontSize: 11,
                      transform: isOpened ? "rotate(180deg)" : "rotate(0deg)",
                      transition: "transform 150ms ease",
                    }}
                  >
                    ▼
                  </button>
                )}
              </div>

              {/* 드롭다운 서브메뉴 */}
              {hasChildren && isOpened && (
                <div
                  className="store-menu-dropdown"
                  style={{
                    position: "absolute",
                    top: "100%",
                    left: 0,
                    minWidth: 180,
                    padding: "6px 0",
                    backgroundColor: "#ffffff",
                    border: "1px solid #e5e7eb",
                    borderRadius: 8,
                    boxShadow: "0 8px 24px rgba(0, 0, 0, 0.12)",
                    zIndex: 1100,
                    pointerEvents: "auto",
                  }}
                >
                  {menu.children.map((child, childIndex) => (
                    <a
                      key={`${child.label}-${childIndex}`}
                      className="store-menu-dropdown-item"
                      href={resolveHref(child.path)}
                      onClick={(event) => {
                        if (runtime?.mode === "builder") {
                          event.preventDefault();
                        }

                        setOpenedIndex(null);
                      }}
                      style={{
                        display: "block",
                        padding: "10px 16px",
                        color: "#343a40",
                        fontSize: 14,
                        fontWeight: 400,
                        textDecoration: "none",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {renderMenuLabel(child, menu)}
                    </a>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </nav>
    );
  },
);
