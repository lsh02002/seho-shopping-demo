import { useEffect, useId, useState } from "react";

import type {
  ComponentType,
  LayoutComponent,
  ProductCardTemplateItem,
  StorefrontCategory,
  StoreMenuComponent,
} from "../../../types/types";

import EditButtonFields from "./fields/EditButtonFields";
import EditCodeEditorFields from "./fields/EditCodeEditorFields";
import EditContainerFields from "./fields/EditContainerFields";
import EditDividerFields from "./fields/EditDividerFields";
import EditHeadingFields from "./fields/EditHeadingFields";
import EditImageFields from "./fields/EditImageFields";
import EditImageGalleryFields from "./fields/EditImageGalleryFields";
import EditImageSliderFields from "./fields/EditImageSliderFields";
import EditLinkFields from "./fields/EditLinkFields";
import EditQuillFields from "./fields/EditQuillFields";
import EditSpacerFields from "./fields/EditSpacerFields";
import EditTextareaFields from "./fields/EditTextareaFields";
import EditVideoFields from "./fields/EditVideoFields";

import type { EditBasicContext } from "./types/editBasicContext";
import { type ComponentField } from "../registry/componentRegistry";
import EditComponentNameField from "./fields/EditComponentNameField";
import EditFieldFields from "./fields/EditFieldFields";
import { defaultProductCardTemplate } from "../../storefront/template/defaultProductCardTemplate.ts";
import { useStorefrontRuntime } from "../../storefront/context/useStorefrontRuntime.ts";
import { getStorefrontCategories } from "../../../api/category-api";
import { getCachedCategories } from "../../../api/storefront-query-cache";
import type { GlobalTemplate } from "../../../types/types.ts";
import { useParams } from "react-router-dom";
import { getGlobalTemplates } from "../../../api/admin-global-template-api.ts";

import EditSectionContentFields from "./fields/EditSectionContentFields";
import { parseStorefrontContent } from "../../../api/storefrontcontent-api";
import EditStoreMenuLabelFields from "./fields/EditStoreMenuLabelFields.tsx";

type ComponentOf<T extends ComponentType> = Extract<
  LayoutComponent,
  { type: T }
>;

type PropsOf<T extends ComponentType> = ComponentOf<T>["props"];

function updateName(context: EditBasicContext, name: string) {
  context.updateComponent((component) => ({
    ...component,
    name,
  }));
}

function patchProps<T extends ComponentType>(
  context: EditBasicContext,
  type: ComponentType,
  values: Partial<PropsOf<T>>,
) {
  context.updateComponent((component) => {
    if (component.type !== type) {
      return component;
    }

    return {
      ...component,
      props: {
        ...component.props,
        ...values,
      },
    } as LayoutComponent;
  });
}

export function ButtonEditor(context: EditBasicContext) {
  const { component } = context;

  if (component.type !== "button") {
    return null;
  }

  return (
    <EditButtonFields
      componentName={component.name ?? ""}
      title={component.props.title}
      placeholder="버튼"
      onComponentNameChange={(name) => {
        updateName(context, name);
      }}
      onTitleChange={(title) => {
        patchProps(context, "button", {
          title,
        });
      }}
    />
  );
}

export function HeadingEditor(context: EditBasicContext) {
  const { component } = context;

  if (component.type !== "heading") {
    return null;
  }

  return (
    <EditHeadingFields
      value={component.props.text}
      level={component.props.level}
      onValueChange={(text) => {
        patchProps(context, "heading", {
          text,
        });
      }}
      onLevelChange={(level) => {
        patchProps(context, "heading", {
          level,
        });
      }}
    />
  );
}

export function TextareaEditor(context: EditBasicContext) {
  const { component } = context;

  if (component.type !== "textarea") {
    return null;
  }

  return (
    <EditTextareaFields
      componentName={component.name ?? ""}
      value={component.props.value ?? ""}
      placeholder={component.props.placeholder ?? ""}
      contentStyle={component.contentStyle ?? {}}
      onComponentNameChange={(name) => {
        updateName(context, name);
      }}
      onValueChange={(value) => {
        patchProps(context, "textarea", {
          value,
        });
      }}
      onPlaceholderChange={(placeholder) => {
        patchProps(context, "textarea", {
          placeholder,
        });
      }}
    />
  );
}

export function QuillEditor(context: EditBasicContext) {
  const { component } = context;

  if (component.type !== "quill") {
    return null;
  }

  return (
    <EditQuillFields
      componentName={component.name ?? ""}
      value={component.props.value ?? ""}
      placeholder={component.props.placeholder ?? ""}
      onComponentNameChange={(name) => {
        updateName(context, name);
      }}
      onValueChange={(value) => {
        patchProps(context, "quill", {
          value,
        });
      }}
      onPlaceholderChange={(placeholder) => {
        patchProps(context, "quill", {
          placeholder,
        });
      }}
    />
  );
}

type ImageComponent = Extract<LayoutComponent, { type: "image" }>;

type ImageEditorInnerProps = {
  context: EditBasicContext;
  component: ImageComponent;
};

function ImageEditorInner({ context, component }: ImageEditorInnerProps) {
  const imageUrl = component.props.urls?.[0] ?? "";

  const [previewUrl, setPreviewUrl] = useState(imageUrl);

  return (
    <EditImageFields
      componentName={component.name ?? ""}
      imageUrl={imageUrl}
      previewUrl={previewUrl}
      onComponentNameChange={(name) => {
        updateName(context, name);
      }}
      onImageUrlChange={(url) => {
        setPreviewUrl(url);

        patchProps(context, "image", {
          urls: url.trim() ? [url.trim()] : [],
        });
      }}
      onPreviewUrlChange={setPreviewUrl}
    />
  );
}

export function ImageEditor(context: EditBasicContext) {
  const { component } = context;

  if (component.type !== "image") {
    return null;
  }

  return (
    <ImageEditorInner
      key={component.id}
      context={context}
      component={component}
    />
  );
}

export function ImageSliderEditor(context: EditBasicContext) {
  const { component } = context;

  if (
    component.type !== "imageSlider" &&
    component.type !== "imageSwiperSlider"
  ) {
    return null;
  }

  return (
    <EditImageSliderFields
      componentName={component.name ?? ""}
      urls={component.props.urls}
      autoplay={component.props.autoplay ?? false}
      interval={component.props.interval ?? 3000}
      showArrows={component.props.showArrows ?? true}
      showDots={component.props.showDots ?? true}
      loop={component.props.loop ?? true}
      onComponentNameChange={(name) => {
        updateName(context, name);
      }}
      onUrlsChange={(urls) => {
        patchProps(context, component.type, {
          urls,
        });
      }}
      onAutoplayChange={(autoplay) => {
        patchProps(context, component.type, {
          autoplay,
        });
      }}
      onIntervalChange={(interval) => {
        patchProps(context, component.type, {
          interval,
        });
      }}
      onShowArrowsChange={(showArrows) => {
        patchProps(context, component.type, {
          showArrows,
        });
      }}
      onShowDotsChange={(showDots) => {
        patchProps(context, component.type, {
          showDots,
        });
      }}
      onLoopChange={(loop) => {
        patchProps(context, component.type, {
          loop,
        });
      }}
    />
  );
}

export function ImageGalleryEditor(context: EditBasicContext) {
  const { component } = context;

  if (component.type !== "imageGallery") {
    return null;
  }

  return (
    <EditImageGalleryFields
      componentName={component.name ?? ""}
      urls={component.props.urls}
      columns={component.props.columns ?? 3}
      gap={component.props.gap ?? 8}
      objectFit={component.props.objectFit ?? "cover"}
      borderRadius={component.props.borderRadius ?? 8}
      onComponentNameChange={(name) => {
        updateName(context, name);
      }}
      onUrlsChange={(urls) => {
        patchProps(context, "imageGallery", {
          urls,
        });
      }}
      onColumnsChange={(columns) => {
        patchProps(context, "imageGallery", {
          columns,
        });
      }}
      onGapChange={(gap) => {
        patchProps(context, "imageGallery", {
          gap,
        });
      }}
      onObjectFitChange={(objectFit) => {
        patchProps(context, "imageGallery", {
          objectFit,
        });
      }}
      onBorderRadiusChange={(borderRadius) => {
        patchProps(context, "imageGallery", {
          borderRadius,
        });
      }}
    />
  );
}

export function VideoEditor(context: EditBasicContext) {
  const { component } = context;

  if (component.type !== "video") {
    return null;
  }

  return (
    <EditVideoFields
      componentName={component.name ?? ""}
      src={component.props.src ?? ""}
      controls={component.props.controls ?? true}
      autoplay={component.props.autoplay ?? false}
      muted={component.props.muted ?? false}
      loop={component.props.loop ?? false}
      onComponentNameChange={(name) => {
        updateName(context, name);
      }}
      onSrcChange={(src) => {
        patchProps(context, "video", {
          src,
        });
      }}
      onControlsChange={(controls) => {
        patchProps(context, "video", {
          controls,
        });
      }}
      onAutoplayChange={(autoplay) => {
        context.updateComponent((current) => {
          if (current.type !== "video") {
            return current;
          }

          return {
            ...current,
            props: {
              ...current.props,
              autoplay,
              muted: autoplay ? true : current.props.muted,
            },
          };
        });
      }}
      onMutedChange={(muted) => {
        patchProps(context, "video", {
          muted,
        });
      }}
      onLoopChange={(loop) => {
        patchProps(context, "video", {
          loop,
        });
      }}
    />
  );
}

export function LinkEditor(context: EditBasicContext) {
  const { component } = context;

  if (component.type !== "link") {
    return null;
  }

  return (
    <EditLinkFields
      componentName={component.name ?? ""}
      title={component.props.title ?? ""}
      linkType={component.props.linkType}
      value={component.props.value ?? ""}
      newWindow={component.props.newWindow ?? false}
      onComponentNameChange={(name) => {
        updateName(context, name);
      }}
      onTitleChange={(title) => {
        patchProps(context, "link", {
          title,
        });
      }}
      onValueChange={(value) => {
        patchProps(context, "link", {
          value,
        });
      }}
      onLinkTypeChange={(linkType) => {
        context.updateComponent((current) => {
          if (current.type !== "link") {
            return current;
          }

          return {
            ...current,
            props: {
              ...current.props,
              linkType,
              newWindow: linkType === "url" ? current.props.newWindow : false,
            },
          };
        });
      }}
      onNewWindowChange={(newWindow) => {
        patchProps(context, "link", {
          newWindow,
        });
      }}
    />
  );
}

type DividerComponent = Extract<LayoutComponent, { type: "divider" }>;

type DividerEditorInnerProps = {
  context: EditBasicContext;
  component: DividerComponent;
};

function DividerEditorInner({ context, component }: DividerEditorInnerProps) {
  const [color, setColor] = useState(component.props.color ?? "#dee2e6");

  const commitColor = () => {
    if (!/^#[0-9a-fA-F]{6}$/.test(color)) {
      return;
    }

    if (color === component.props.color) {
      return;
    }

    patchProps(context, "divider", {
      color,
    });
  };

  return (
    <EditDividerFields
      componentName={component.name ?? ""}
      thickness={component.props.thickness ?? 3}
      color={color}
      lineStyle={component.props.lineStyle ?? "solid"}
      onComponentNameChange={(name) => {
        updateName(context, name);
      }}
      onThicknessChange={(thickness) => {
        patchProps(context, "divider", {
          thickness,
        });
      }}
      onColorChange={(value) => {
        setColor(value);
      }}
      onColorCommit={commitColor}
      onLineStyleChange={(lineStyle) => {
        patchProps(context, "divider", {
          lineStyle,
        });
      }}
    />
  );
}

export function DividerEditor(context: EditBasicContext) {
  const { component } = context;

  if (component.type !== "divider") {
    return null;
  }

  return (
    <DividerEditorInner
      key={component.id}
      context={context}
      component={component}
    />
  );
}

export function SpacerEditor(context: EditBasicContext) {
  const { component } = context;

  if (component.type !== "spacer") {
    return null;
  }

  return (
    <EditSpacerFields
      componentName={component.name ?? ""}
      height={component.props.height ?? 32}
      onComponentNameChange={(name) => {
        updateName(context, name);
      }}
      onHeightChange={(height) => {
        patchProps(context, "spacer", {
          height,
        });
      }}
    />
  );
}

export function CodeEditorEditor(context: EditBasicContext) {
  const { component } = context;

  if (component.type !== "codeEditor") {
    return null;
  }

  return (
    <EditCodeEditorFields
      componentName={component.name ?? ""}
      value={component.props.value ?? ""}
      language={component.props.language}
      onComponentNameChange={(name) => {
        updateName(context, name);
      }}
      onValueChange={(value) => {
        patchProps(context, "codeEditor", {
          value,
        });
      }}
      onLanguageChange={(language) => {
        patchProps(context, "codeEditor", {
          language,
        });
      }}
    />
  );
}

export function ContainerEditor(context: EditBasicContext) {
  const { component } = context;

  if (component.type !== "container") {
    return null;
  }

  return (
    <EditContainerFields
      componentName={component.name ?? ""}
      direction={component.props.direction ?? "column"}
      gap={component.props.gap ?? 0}
      justifyContent={component.props.justifyContent ?? "flex-start"}
      alignItems={component.props.alignItems ?? "stretch"}
      maxWidth={component.props.maxWidth}
      onComponentNameChange={(name) => {
        updateName(context, name);
      }}
      onDirectionChange={(direction) => {
        patchProps(context, "container", {
          direction,
        });
      }}
      onGapChange={(gap) => {
        patchProps(context, "container", {
          gap,
        });
      }}
      onJustifyContentChange={(justifyContent) => {
        patchProps(context, "container", {
          justifyContent,
        });
      }}
      onAlignItemsChange={(alignItems) => {
        patchProps(context, "container", {
          alignItems,
        });
      }}
      onMaxWidthChange={(maxWidth) => {
        patchProps(context, "container", {
          maxWidth,
        });
      }}
    />
  );
}

export default function RegistryFieldsEditor({
  component,
  updateComponent,
  fields,
}: {
  component: LayoutComponent;
  updateComponent: (
    updater: (current: LayoutComponent) => LayoutComponent,
    recordHistory?: boolean,
  ) => void;
  fields?: Partial<Record<string, ComponentField>>;
}) {
  if (!fields) {
    return null;
  }
  return (
    <>
      <EditComponentNameField
        value={component.name ?? ""}
        onChange={(name) => {
          updateComponent((current) => ({
            ...current,
            name,
          }));
        }}
      />
      {Object.entries(fields).map(([name, field]) => (
        <EditFieldFields
          key={name}
          name={name}
          field={field ?? ({} as ComponentField)}
          value={(component.props as Record<string, unknown>)[name]}
          onChange={(value, recordHistory = true) => {
            updateComponent(
              (current) =>
                ({
                  ...current,
                  props: {
                    ...current.props,
                    [name]: value,
                  },
                }) as LayoutComponent,
              recordHistory,
            );
          }}
        />
      ))}
    </>
  );
}

export function ProductListEditor(context: EditBasicContext) {
  const { component } = context;
  const { storeId } = useStorefrontRuntime();

  const [categories, setCategories] = useState<StorefrontCategory[]>([]);
  const [categoryLoading, setCategoryLoading] = useState(false);

  useEffect(() => {
    let cancelled = false;

    const loadCategories = async () => {
      try {
        setCategoryLoading(true);

        const data = await getCachedCategories(storeId, () =>
          getStorefrontCategories(storeId),
        );

        if (!cancelled) {
          setCategories(data);
        }
      } catch (error) {
        console.error("카테고리 목록 조회 실패", error);

        if (!cancelled) {
          setCategories([]);
        }
      } finally {
        if (!cancelled) {
          setCategoryLoading(false);
        }
      }
    };

    void loadCategories();

    return () => {
      cancelled = true;
    };
  }, [storeId]);

  if (component.type !== "productList") {
    return null;
  }

  const items = component.props.cardTemplate ?? defaultProductCardTemplate;

  const updateItems = (nextItems: ProductCardTemplateItem[]) => {
    patchProps(context, "productList", {
      cardTemplate: nextItems,
    });
  };

  const updateItem = (
    id: string,
    updater: (item: ProductCardTemplateItem) => ProductCardTemplateItem,
  ) => {
    const nextItems = items.map((item) =>
      item.id === id ? updater(item) : item,
    );

    updateItems(nextItems);
  };

  const moveItem = (index: number, direction: -1 | 1) => {
    const targetIndex = index + direction;

    if (targetIndex < 0 || targetIndex >= items.length) {
      return;
    }

    const nextItems = [...items];
    const [movedItem] = nextItems.splice(index, 1);

    if (!movedItem) {
      return;
    }

    nextItems.splice(targetIndex, 0, movedItem);

    updateItems(nextItems);
  };

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        gap: 16,
      }}
    >
      <label className="form-label">
        <div>컴포넌트 이름</div>

        <input
          type="text"
          className="form-control"
          value={component.name ?? ""}
          onChange={(event) => {
            updateName(context, event.target.value);
          }}
        />
      </label>

      <label className="form-label">
        <div>제목</div>

        <input
          type="text"
          className="form-control"
          value={component.props.title}
          onChange={(event) => {
            patchProps(context, "productList", {
              title: event.target.value,
            });
          }}
        />
      </label>

      <label className="form-label">
        <div>상품 개수</div>

        <input
          type="number"
          className="form-control"
          min={1}
          max={100}
          value={component.props.limit}
          onChange={(event) => {
            const limit = Number(event.target.value);

            if (!Number.isInteger(limit) || limit < 1 || limit > 100) {
              return;
            }

            patchProps(context, "productList", {
              limit,
            });
          }}
        />
      </label>

      <div>
        <div
          style={{
            fontWeight: 600,
            marginBottom: 8,
          }}
        >
          상품 카드
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 8,
          }}
        >
          {items.map((item, index) => (
            <ProductCardItemEditor
              key={item.id}
              item={item}
              first={index === 0}
              last={index === items.length - 1}
              onChange={(nextItem) => {
                updateItem(item.id, () => nextItem);
              }}
              onMoveUp={() => {
                moveItem(index, -1);
              }}
              onMoveDown={() => {
                moveItem(index, 1);
              }}
            />
          ))}
        </div>
      </div>
      <div>
        <label className="form-label">
          열 개수
          <input
            type="number"
            className="form-control"
            min={1}
            max={8}
            value={component.props.columns ?? 4}
            onChange={(event) => {
              patchProps(context, "productList", {
                columns: Number(event.target.value),
              });
            }}
          />
        </label>
      </div>

      <div>
        <label className="form-label">
          카드 간격
          <input
            type="number"
            className="form-control"
            min={0}
            max={100}
            value={component.props.gap ?? 16}
            onChange={(event) => {
              patchProps(context, "productList", {
                gap: Number(event.target.value),
              });
            }}
          />
        </label>
      </div>

      <div>
        <label className="form-label">
          카드 내부 여백
          <input
            type="number"
            className="form-control"
            min={0}
            max={100}
            value={component.props.cardPadding ?? 16}
            onChange={(event) => {
              patchProps(context, "productList", {
                cardPadding: Number(event.target.value),
              });
            }}
          />
        </label>
      </div>

      <div>
        <label className="form-label">
          카드 모서리
          <input
            type="number"
            className="form-control"
            min={0}
            max={100}
            value={component.props.cardBorderRadius ?? 8}
            onChange={(event) => {
              patchProps(context, "productList", {
                cardBorderRadius: Number(event.target.value),
              });
            }}
          />
        </label>
      </div>

      <div>
        <label className="form-label">
          상품 정렬
          <select
            className="form-select"
            value={component.props.sort ?? "LATEST"}
            onChange={(event) => {
              patchProps<"productList">(context, "productList", {
                sort: event.target.value as
                  | "LATEST"
                  | "PRICE_ASC"
                  | "PRICE_DESC"
                  | "NAME_ASC",
              });
            }}
          >
            <option value="LATEST">최신순</option>
            <option value="PRICE_ASC">낮은 가격순</option>
            <option value="PRICE_DESC">높은 가격순</option>
            <option value="NAME_ASC">상품명순</option>
          </select>
        </label>
      </div>

      <div>
        <label className="form-label">
          <input
            type="checkbox"
            className="form-check-input"
            checked={component.props.showSoldOut ?? true}
            onChange={(event) => {
              patchProps<"productList">(context, "productList", {
                showSoldOut: event.target.checked,
              });
            }}
          />
          품절 상품 표시
        </label>
      </div>
      <div>
        <label className="form-label">
          카테고리
          <select
            className="form-select"
            value={component.props.categoryId ?? ""}
            disabled={categoryLoading}
            onChange={(event) => {
              const value = event.target.value;

              patchProps<"productList">(context, "productList", {
                categoryId: value === "" ? null : Number(value),
              });
            }}
          >
            <option value="">
              {categoryLoading ? "카테고리 불러오는 중..." : "전체 상품"}
            </option>

            {categories.map((category) => (
              <option key={category.categoryId} value={category.categoryId}>
                {category.name}
              </option>
            ))}
          </select>
        </label>
      </div>
    </div>
  );
}

export function SwiperProductListEditor(context: EditBasicContext) {
  const { component } = context;
  const { storeId } = useStorefrontRuntime();

  const [categories, setCategories] = useState<StorefrontCategory[]>([]);
  const [categoryLoading, setCategoryLoading] = useState(false);

  useEffect(() => {
    let cancelled = false;

    const loadCategories = async () => {
      try {
        setCategoryLoading(true);

        const data = await getCachedCategories(storeId, () =>
          getStorefrontCategories(storeId),
        );

        if (!cancelled) {
          setCategories(data);
        }
      } catch (error) {
        console.error("카테고리 목록 조회 실패", error);

        if (!cancelled) {
          setCategories([]);
        }
      } finally {
        if (!cancelled) {
          setCategoryLoading(false);
        }
      }
    };

    void loadCategories();

    return () => {
      cancelled = true;
    };
  }, [storeId]);

  if (component.type !== "swiperProductList") {
    return null;
  }

  const items = component.props.cardTemplate ?? defaultProductCardTemplate;

  const updateItems = (nextItems: ProductCardTemplateItem[]) => {
    patchProps(context, "swiperProductList", {
      cardTemplate: nextItems,
    });
  };

  const updateItem = (
    id: string,
    updater: (item: ProductCardTemplateItem) => ProductCardTemplateItem,
  ) => {
    const nextItems = items.map((item) =>
      item.id === id ? updater(item) : item,
    );

    updateItems(nextItems);
  };

  const moveItem = (index: number, direction: -1 | 1) => {
    const targetIndex = index + direction;

    if (targetIndex < 0 || targetIndex >= items.length) {
      return;
    }

    const nextItems = [...items];
    const [movedItem] = nextItems.splice(index, 1);

    if (!movedItem) {
      return;
    }

    nextItems.splice(targetIndex, 0, movedItem);

    updateItems(nextItems);
  };

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        gap: 16,
      }}
    >
      <label className="form-label">
        <div>컴포넌트 이름</div>

        <input
          type="text"
          className="form-control"
          value={component.name ?? ""}
          onChange={(event) => {
            updateName(context, event.target.value);
          }}
        />
      </label>

      <label className="form-label">
        <div>제목</div>

        <input
          type="text"
          className="form-control"
          value={component.props.title}
          onChange={(event) => {
            patchProps(context, "swiperProductList", {
              title: event.target.value,
            });
          }}
        />
      </label>

      <label className="form-label">
        <div>상품 개수</div>

        <input
          type="number"
          className="form-control"
          min={1}
          max={100}
          value={component.props.limit}
          onChange={(event) => {
            const limit = Number(event.target.value);

            if (!Number.isInteger(limit) || limit < 1 || limit > 100) {
              return;
            }

            patchProps(context, "swiperProductList", {
              limit,
            });
          }}
        />
      </label>

      <div>
        <div
          style={{
            fontWeight: 600,
            marginBottom: 8,
          }}
        >
          상품 카드
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 8,
          }}
        >
          {items.map((item, index) => (
            <ProductCardItemEditor
              key={item.id}
              item={item}
              first={index === 0}
              last={index === items.length - 1}
              onChange={(nextItem) => {
                updateItem(item.id, () => nextItem);
              }}
              onMoveUp={() => {
                moveItem(index, -1);
              }}
              onMoveDown={() => {
                moveItem(index, 1);
              }}
            />
          ))}
        </div>
      </div>
      <div>
        <label className="form-label">
          열 개수
          <input
            type="number"
            className="form-control"
            min={1}
            max={8}
            value={component.props.columns ?? 4}
            onChange={(event) => {
              patchProps(context, "swiperProductList", {
                columns: Number(event.target.value),
              });
            }}
          />
        </label>
      </div>

      <div>
        <label className="form-label">
          카드 간격
          <input
            type="number"
            className="form-control"
            min={0}
            max={100}
            value={component.props.gap ?? 16}
            onChange={(event) => {
              patchProps(context, "swiperProductList", {
                gap: Number(event.target.value),
              });
            }}
          />
        </label>
      </div>

      <div>
        <label className="form-label">
          카드 내부 여백
          <input
            type="number"
            className="form-control"
            min={0}
            max={100}
            value={component.props.cardPadding ?? 16}
            onChange={(event) => {
              patchProps(context, "swiperProductList", {
                cardPadding: Number(event.target.value),
              });
            }}
          />
        </label>
      </div>

      <div>
        <label className="form-label">
          카드 모서리
          <input
            type="number"
            className="form-control"
            min={0}
            max={100}
            value={component.props.cardBorderRadius ?? 8}
            onChange={(event) => {
              patchProps(context, "swiperProductList", {
                cardBorderRadius: Number(event.target.value),
              });
            }}
          />
        </label>
      </div>

      <div>
        <label className="form-label">
          상품 정렬
          <select
            className="form-select"
            value={component.props.sort ?? "LATEST"}
            onChange={(event) => {
              patchProps<"swiperProductList">(context, "swiperProductList", {
                sort: event.target.value as
                  | "LATEST"
                  | "PRICE_ASC"
                  | "PRICE_DESC"
                  | "NAME_ASC",
              });
            }}
          >
            <option value="LATEST">최신순</option>
            <option value="PRICE_ASC">낮은 가격순</option>
            <option value="PRICE_DESC">높은 가격순</option>
            <option value="NAME_ASC">상품명순</option>
          </select>
        </label>
      </div>

      <div>
        <label className="form-label">
          <input
            type="checkbox"
            className="form-check-input"
            checked={component.props.showSoldOut ?? true}
            onChange={(event) => {
              patchProps<"swiperProductList">(context, "swiperProductList", {
                showSoldOut: event.target.checked,
              });
            }}
          />
          품절 상품 표시
        </label>
      </div>
      <div>
        <label className="form-label">
          카테고리
          <select
            className="form-select"
            value={component.props.categoryId ?? ""}
            disabled={categoryLoading}
            onChange={(event) => {
              const value = event.target.value;

              patchProps<"swiperProductList">(context, "swiperProductList", {
                categoryId: value === "" ? null : Number(value),
              });
            }}
          >
            <option value="">
              {categoryLoading ? "카테고리 불러오는 중..." : "전체 상품"}
            </option>

            {categories.map((category) => (
              <option key={category.categoryId} value={category.categoryId}>
                {category.name}
              </option>
            ))}
          </select>
        </label>
      </div>
    </div>
  );
}

function ProductCardItemEditor({
  item,
  first,
  last,
  onChange,
  onMoveUp,
  onMoveDown,
}: {
  item: ProductCardTemplateItem;
  first: boolean;
  last: boolean;
  onChange: (item: ProductCardTemplateItem) => void;
  onMoveUp: () => void;
  onMoveDown: () => void;
}) {
  return (
    <div
      style={{
        border: "1px solid #ddd",
        borderRadius: 6,
        padding: 10,
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 8,
        }}
      >
        <label className="form-label">
          <input
            type="checkbox"
            className="form-check-input"
            checked={item.enabled !== false}
            onChange={(event) => {
              onChange({
                ...item,
                enabled: event.target.checked,
              });
            }}
          />{" "}
          {getProductCardItemLabel(item.type)}
        </label>

        <div
          style={{
            display: "flex",
            gap: 4,
          }}
        >
          <button
            type="button"
            className="btn btn-outline-secondary btn-sm"
            disabled={first}
            onClick={onMoveUp}
          >
            ↑
          </button>

          <button
            type="button"
            className="btn btn-outline-secondary btn-sm"
            disabled={last}
            onClick={onMoveDown}
          >
            ↓
          </button>
        </div>
      </div>

      {item.enabled !== false && item.type === "productImage" && (
        <ProductImageItemEditor item={item} onChange={onChange} />
      )}

      {item.enabled !== false &&
        (item.type === "productName" ||
          item.type === "productBrand" ||
          item.type === "price") && (
          <ProductTextItemEditor item={item} onChange={onChange} />
        )}

      {item.enabled !== false && item.type === "addToCartButton" && (
        <AddToCartButtonItemEditor item={item} onChange={onChange} />
      )}

      {item.enabled !== false && item.type === "variantSelector" && (
        <VariantSelectorItemEditor item={item} onChange={onChange} />
      )}

      {item.enabled !== false && item.type === "productDetailButton" && (
        <ProductDetailButtonItemEditor item={item} onChange={onChange} />
      )}
    </div>
  );
}

function ProductImageItemEditor({
  item,
  onChange,
}: {
  item: Extract<ProductCardTemplateItem, { type: "productImage" }>;
  onChange: (item: ProductCardTemplateItem) => void;
}) {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        gap: 8,
        marginTop: 10,
      }}
    >
      <label className="form-label">
        <div>이미지 높이</div>

        <input
          type="number"
          className="form-control"
          min={40}
          max={1000}
          value={item.props.height}
          onChange={(event) => {
            onChange({
              ...item,
              props: {
                ...item.props,
                height: Number(event.target.value),
              },
            });
          }}
        />
      </label>

      <label className="form-label">
        <div>이미지 맞춤</div>

        <select
          className="form-select"
          value={item.props.objectFit}
          onChange={(event) => {
            onChange({
              ...item,
              props: {
                ...item.props,
                objectFit: event.target.value as "cover" | "contain",
              },
            });
          }}
        >
          <option value="cover">Cover</option>

          <option value="contain">Contain</option>
        </select>
      </label>

      <label className="form-label">
        <div>모서리</div>

        <input
          className="form-control"
          type="number"
          min={0}
          max={100}
          value={item.props.borderRadius}
          onChange={(event) => {
            onChange({
              ...item,
              props: {
                ...item.props,
                borderRadius: Number(event.target.value),
              },
            });
          }}
        />
      </label>
    </div>
  );
}

type ProductTextTemplateItem = Extract<
  ProductCardTemplateItem,
  {
    type: "productName" | "productBrand" | "price";
  }
>;

function ProductTextItemEditor({
  item,
  onChange,
}: {
  item: ProductTextTemplateItem;
  onChange: (item: ProductCardTemplateItem) => void;
}) {
  const updateFontSize = (fontSize: number) => {
    switch (item.type) {
      case "productName":
        onChange({
          ...item,
          props: {
            ...item.props,
            fontSize,
          },
        });
        break;

      case "productBrand":
        onChange({
          ...item,
          props: {
            ...item.props,
            fontSize,
          },
        });
        break;

      case "price":
        onChange({
          ...item,
          props: {
            ...item.props,
            fontSize,
          },
        });
        break;
    }
  };

  const updateFontWeight = (fontWeight: number) => {
    switch (item.type) {
      case "productName":
        onChange({
          ...item,
          props: {
            ...item.props,
            fontWeight,
          },
        });
        break;

      case "price":
        onChange({
          ...item,
          props: {
            ...item.props,
            fontWeight,
          },
        });
        break;

      case "productBrand":
        break;
    }
  };

  return (
    <div style={{ marginTop: 8, display: "flex", gap: 8 }}>
      <label className="form-label">
        글자 크기
        <input
          className="form-control"
          type="number"
          min={8}
          max={72}
          value={item.props.fontSize}
          onChange={(event) => {
            updateFontSize(Number(event.target.value));
          }}
        />
      </label>

      {(item.type === "productName" || item.type === "price") && (
        <label className="form-label">
          글자 굵기
          <select
            className="form-select"
            value={item.props.fontWeight}
            onChange={(event) => {
              updateFontWeight(Number(event.target.value));
            }}
          >
            <option value={400}>400</option>
            <option value={500}>500</option>
            <option value={600}>600</option>
            <option value={700}>700</option>
            <option value={800}>800</option>
          </select>
        </label>
      )}
    </div>
  );
}

function AddToCartButtonItemEditor({
  item,
  onChange,
}: {
  item: Extract<ProductCardTemplateItem, { type: "addToCartButton" }>;
  onChange: (item: ProductCardTemplateItem) => void;
}) {
  return (
    <div style={{ marginTop: 8 }}>
      <label className="form-label">
        버튼 문구
        <input
          className="form-control"
          type="text"
          value={item.props.label}
          onChange={(event) => {
            onChange({
              ...item,
              props: {
                ...item.props,
                label: event.target.value,
              },
            });
          }}
        />
      </label>
    </div>
  );
}

function VariantSelectorItemEditor({
  item,
  onChange,
}: {
  item: Extract<ProductCardTemplateItem, { type: "variantSelector" }>;
  onChange: (item: ProductCardTemplateItem) => void;
}) {
  return (
    <div style={{ marginTop: 8 }}>
      <label className="form-label">
        안내 문구
        <input
          className="form-control"
          type="text"
          value={item.props.placeholder}
          onChange={(event) => {
            onChange({
              ...item,
              props: {
                ...item.props,
                placeholder: event.target.value,
              },
            });
          }}
        />
      </label>
    </div>
  );
}

function ProductDetailButtonItemEditor({
  item,
  onChange,
}: {
  item: Extract<ProductCardTemplateItem, { type: "productDetailButton" }>;
  onChange: (item: ProductCardTemplateItem) => void;
}) {
  return (
    <div style={{ marginTop: 8 }}>
      <label className="form-label">
        버튼 문구
        <input
          className="form-control"
          type="text"
          value={item.props.label}
          onChange={(event) => {
            onChange({
              ...item,
              props: {
                ...item.props,
                label: event.target.value,
              },
            });
          }}
        />
      </label>
    </div>
  );
}

function getProductCardItemLabel(type: ProductCardTemplateItem["type"]) {
  switch (type) {
    case "productDetailButton":
      return "상품 상세 버튼";

    case "variantSelector":
      return "상품 옵션";

    case "addToCartButton":
      return "장바구니 버튼";

    case "productImage":
      return "상품 이미지";

    case "productName":
      return "상품명";

    case "productBrand":
      return "브랜드";

    case "price":
      return "가격";
  }
}

type SectionState = {
  storeId: number;
  sections: GlobalTemplate[];
  error: boolean;
};

export function GlobalSectionPropertyEditor({
  component,
  updateComponent,
}: EditBasicContext) {
  const { storeId: storeIdParam } = useParams();
  const storeId = Number(storeIdParam);

  const [state, setState] = useState<SectionState | null>(null);

  const validStoreId = Number.isInteger(storeId) && storeId > 0;

  useEffect(() => {
    if (!validStoreId) return;

    let active = true;

    /* BasicTab 에디터에서 사용하려고 공통 섹션 데이터를 모두 불러오는 것은 불필요할 것 같음
       GlobalTemplate 타입으로 contentJson이나 publishedContentJson
       등의 큰 데이터를 모두 불러오는 것은 비효율적일 수 있음
       나중에 개선이 필요할 것 같음
    */
    getGlobalTemplates(storeId)
      .then((templates) => {
        if (!active) return;

        setState({
          storeId,
          sections: templates.filter(
            (template) =>
              template.type === "SECTION" && !!template.publishedContentJson,
          ),
          error: false,
        });
      })
      .catch((error) => {
        console.error("공통 섹션 목록 조회 실패", error);

        if (!active) return;

        setState({
          storeId,
          sections: [],
          error: true,
        });
      });

    return () => {
      active = false;
    };
  }, [storeId, validStoreId]);

  if (component.type !== "globalSection") {
    return null;
  }

  const currentState = state?.storeId === storeId ? state : null;

  const sections = currentState?.sections ?? [];
  const loading = validStoreId && !currentState;
  const templateId = component.props.templateId;

  const selectedSection = sections.find((section) => section.id === templateId);

  const parsedSectionComponents = parseStorefrontContent(
    selectedSection?.publishedContentJson,
  ).components;

  const templateComponents = Array.isArray(parsedSectionComponents)
    ? parsedSectionComponents
    : [];

  const handleChange = (nextTemplateId: number) => {
    updateComponent((prev) => {
      if (prev.type !== "globalSection") {
        return prev;
      }

      if (prev.props.templateId === nextTemplateId) {
        return prev;
      }

      return {
        ...prev,

        props: {
          ...prev.props,
          templateId: nextTemplateId,
          overrides: {},
        },
      };
    });
  };

  return (
    <div className="mb-3">
      <label className="form-label">공통 섹션</label>

      <select
        className="form-select"
        value={templateId}
        disabled={loading || !validStoreId || !!currentState?.error}
        onChange={(event) => {
          handleChange(Number(event.target.value));
        }}
      >
        <option value={0}>공통 섹션을 선택해주세요.</option>

        {templateId > 0 && !selectedSection && (
          <option value={templateId} disabled>
            공통 섹션 ID: {templateId}
          </option>
        )}

        {sections.map((section) => (
          <option key={section.id} value={section.id}>
            {section.name}
          </option>
        ))}
      </select>

      {loading && (
        <div className="form-text">공통 섹션 목록을 불러오는 중입니다.</div>
      )}

      {(!validStoreId || currentState?.error) && (
        <div className="form-text text-danger">
          공통 섹션 목록을 불러오지 못했습니다.
        </div>
      )}

      {currentState && !currentState.error && sections.length === 0 && (
        <div className="form-text text-warning">
          게시된 공통 섹션이 없습니다.
        </div>
      )}

      {selectedSection && (
        <div className="border rounded p-3 mt-3">
          <div className="fw-bold">{selectedSection.name}</div>

          <div className="small text-muted">
            Template ID: {selectedSection.id}
          </div>

          <span className="badge bg-success mt-2">게시 완료</span>
        </div>
      )}

      <div className="form-text">게시된 공통 섹션을 연결합니다.</div>
      <button
        className="btn btn-sm btn-primary my-3"
        type="button"
        onClick={(event) => {
          event.stopPropagation();

          window.open(
            `/builder/store/${storeId}/templateType/SECTION/template/${templateId}`,
            "_blank",
            "noopener,noreferrer",
          );
        }}
      >
        원본 섹션 편집
      </button>

      {selectedSection && (
        <details>
          <summary className="fw-bold">현재 섹션 내용 편집</summary>
          <EditSectionContentFields
            key={`${component.id}-${templateId}`}
            component={component}
            templateComponents={templateComponents}
            updateComponent={updateComponent}
          />
        </details>
      )}
    </div>
  );
}

export function StoreLogoEditor({
  component,
  updateComponent,
  fields,
}: EditBasicContext & {
  fields: Partial<Record<string, ComponentField>>;
}) {
  const { storeId } = useParams<{ storeId: string }>();

  if (component.type !== "storeLogo") {
    return null;
  }

  const defaultHomeUrl = storeId ? `/store/${storeId}` : "/";

  return (
    <RegistryFieldsEditor
      component={{
        ...component,
        props: {
          ...component.props,
          homeUrl: component.props.homeUrl?.trim() || defaultHomeUrl,
        },
      }}
      updateComponent={updateComponent}
      fields={fields}
    />
  );
}

export function StoreMenuEditor({
  component,
  updateComponent,
}: {
  component: LayoutComponent;
  updateComponent: (
    updater: (current: LayoutComponent) => LayoutComponent,
    recordHistory?: boolean,
  ) => void;
}) {
  const fieldId = useId();

  if (component.type !== "storeMenu") {
    return null;
  }

  const {
    items = "",
    labelHtml = "{}",
    direction = "row",
    gap = 24,
  } = component.props;

  const updateProps = (
    patch: Partial<StoreMenuComponent["props"]>,
    recordHistory = true,
  ) => {
    updateComponent((prev) => {
      if (prev.type !== "storeMenu") {
        return prev;
      }

      return {
        ...prev,
        props: {
          ...prev.props,
          ...patch,
        },
      };
    }, recordHistory);
  };

  return (
    <div>
      {/* 컴포넌트 이름 */}
      <div className="mb-3">
        <label className="form-label small" htmlFor={`${fieldId}-name`}>
          컴포넌트 이름
        </label>

        <input
          id={`${fieldId}-name`}
          className="form-control form-control-sm"
          value={component.name}
          onChange={(event) => {
            const name = event.target.value;

            updateComponent((prev) => ({
              ...prev,
              name,
            }));
          }}
        />
      </div>

      {/* 메뉴 구성 */}
      <details className="border rounded mb-3" open>
        <summary className="p-3 fw-semibold small">메뉴 구성</summary>

        <div className="px-3 pb-3">
          <textarea
            aria-label="메뉴 목록"
            className="form-control form-control-sm"
            rows={8}
            value={items}
            placeholder={"HOME|/\nABOUT|/about\n- 회사소개|/about"}
            onChange={(event) => {
              updateProps({
                items: event.target.value,
              });
            }}
            style={{
              fontSize: 13,
              resize: "vertical",
              lineHeight: 1.8,
            }}
          />

          <div className="small text-muted mt-2">메뉴 이름|이동 주소</div>

          <div className="small text-muted">하위 메뉴는 -로 시작합니다.</div>

          <div className="d-flex gap-2 mt-3">
            <button
              type="button"
              className="btn btn-outline-secondary btn-sm flex-fill"
              onClick={() => {
                updateProps({
                  items: [items.trimEnd(), "새 메뉴|/new-page"]
                    .filter(Boolean)
                    .join("\n"),
                });
              }}
            >
              + 상위 메뉴
            </button>

            <button
              type="button"
              className="btn btn-outline-secondary btn-sm flex-fill"
              disabled={!items.trim()}
              onClick={() => {
                updateProps({
                  items: [items.trimEnd(), "- 서브메뉴|/sub-page"].join("\n"),
                });
              }}
            >
              + 하위 메뉴
            </button>
          </div>
        </div>
      </details>

      {/* 배치 설정 */}
      <details className="border rounded mb-3" open>
        <summary className="p-3 fw-semibold small">배치 설정</summary>

        <div className="px-3 pb-3">
          {/* 배치 방향 */}
          <div className="d-flex align-items-center justify-content-between mb-3">
            <label className="small">배치 방향</label>

            <div
              className="btn-group btn-group-sm"
              role="group"
              aria-label="메뉴 배치 방향"
            >
              <button
                type="button"
                className={`btn ${
                  direction === "row"
                    ? "btn-secondary"
                    : "btn-outline-secondary"
                }`}
                aria-pressed={direction === "row"}
                onClick={() => {
                  updateProps({
                    direction: "row",
                  });
                }}
              >
                가로
              </button>

              <button
                type="button"
                className={`btn ${
                  direction === "column"
                    ? "btn-secondary"
                    : "btn-outline-secondary"
                }`}
                aria-pressed={direction === "column"}
                onClick={() => {
                  updateProps({
                    direction: "column",
                  });
                }}
              >
                세로
              </button>
            </div>
          </div>

          {/* 메뉴 간격 */}
          <div className="d-flex align-items-center justify-content-between gap-3">
            <label className="small" htmlFor={`${fieldId}-gap`}>
              메뉴 간격
            </label>

            <div
              className="input-group input-group-sm"
              style={{
                width: 110,
              }}
            >
              <input
                id={`${fieldId}-gap`}
                type="number"
                className="form-control"
                min={0}
                value={gap}
                onChange={(event) => {
                  const value = event.target.valueAsNumber;

                  if (Number.isFinite(value)) {
                    updateProps({
                      gap: Math.max(0, value),
                    });
                  }
                }}
              />

              <span className="input-group-text">px</span>
            </div>
          </div>
        </div>
      </details>

      {/* 메뉴 텍스트 스타일 */}
      <details className="border rounded mb-3" open>
        <summary className="p-3 fw-semibold small">메뉴 텍스트 디자인</summary>

        <div className="px-3 pb-3">
          <EditStoreMenuLabelFields
            key={component.id}
            items={items}
            labelHtml={labelHtml}
            onChange={(labelHtml) => {
              updateProps({
                labelHtml,
              });
            }}
          />

          <button
            type="button"
            className="btn btn-outline-secondary btn-sm w-100"
            disabled={!labelHtml || labelHtml === "{}"}
            onClick={() => {
              updateProps({
                labelHtml: "{}",
              });
            }}
          >
            전체 메뉴 텍스트 초기화
          </button>
        </div>
      </details>
    </div>
  );
}
