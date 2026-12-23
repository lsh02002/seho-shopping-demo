let hoveredElements: HTMLElement[] = [];

export const getGlobalSectionHoverKey = (
  sectionPath: string[],
  componentId: string,
): string => {
  return JSON.stringify([...sectionPath, componentId]);
};

// 캔버스에서 공통 섹션 인스턴스 경로 추출
export const getGlobalSectionPath = (element: HTMLElement): string[] => {
  const path: string[] = [];

  let globalArea: string | null = null;

  let current = element.parentElement;

  while (current) {
    const instanceId = current.dataset.sectionInstanceId;

    if (current.hasAttribute("data-shared-preview-content") && instanceId) {
      path.unshift(instanceId);
    }

    const componentId = current.dataset.componentId;

    if (componentId === "global-HEADER" || componentId === "global-FOOTER") {
      globalArea = componentId;
    }

    current = current.parentElement;
  }

  if (path.length === 0) {
    return [];
  }

  return globalArea ? [globalArea, ...path] : path;
};

// 세 영역의 호버 초기화
export const clearGlobalSectionHover = () => {
  hoveredElements.forEach((element) => {
    delete element.dataset.globalSectionHover;
  });

  hoveredElements = [];
};

// 세 영역의 호버 동기화
export const setGlobalSectionHover = (
  sectionPath: string[],
  componentId: string,
) => {
  if (sectionPath.length === 0) {
    clearGlobalSectionHover();
    return;
  }

  const hoverKey = getGlobalSectionHoverKey(sectionPath, componentId);

  // 레이어 패널 + 오른쪽 에디터
  const panelElements = Array.from(
    document.querySelectorAll<HTMLElement>("[data-global-section-hover-key]"),
  ).filter((element) => element.dataset.globalSectionHoverKey === hoverKey);

  // 캔버스 컴포넌트 검색
  const canvasElements = Array.from(
    document.querySelectorAll<HTMLElement>(
      `:is([data-builder-page-preview], .builder-preview)
       [data-component-id="${CSS.escape(componentId)}"]`,
    ),
  )
    .filter((element) => {
      const path = getGlobalSectionPath(element);

      return getGlobalSectionHoverKey(path, componentId) === hoverKey;
    })
    .map(
      (element) =>
        element.querySelector<HTMLElement>(":scope > [data-layout-box]") ??
        element,
    );

  const nextElements = [...canvasElements, ...panelElements];

  // 동일한 대상이면 중복 처리하지 않음
  if (
    hoveredElements.length === nextElements.length &&
    nextElements.every((element, index) => element === hoveredElements[index])
  ) {
    return;
  }

  clearGlobalSectionHover();

  nextElements.forEach((element) => {
    element.dataset.globalSectionHover = "true";
  });

  hoveredElements = nextElements;
};
