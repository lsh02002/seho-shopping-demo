import { renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type {
  ComponentLayout,
  LayoutComponent,
  TemplateItem,
} from "../../../types/types";
import { useComponentActions } from "./useComponentActions";

const mocks = vi.hoisted(() => ({
  useCreateActions: vi.fn(),
  useCrudActions: vi.fn(),
  useSelectionActions: vi.fn(),
  useEditSaveActions: vi.fn(),
  useTemplateActions: vi.fn(),
  useLayoutActions: vi.fn(),
  useStyleActions: vi.fn(),
}));

vi.mock("./actions/useCreateActions", () => ({
  useCreateActions: mocks.useCreateActions,
}));

vi.mock("./actions/useCrudActions", () => ({
  useCrudActions: mocks.useCrudActions,
}));

vi.mock("./actions/useSelectionActions", () => ({
  useSelectionActions: mocks.useSelectionActions,
}));

vi.mock("./actions/useEditSaveActions", () => ({
  useEditSaveActions: mocks.useEditSaveActions,
}));

vi.mock("./actions/useTemplateActions", () => ({
  useTemplateActions: mocks.useTemplateActions,
}));

vi.mock("./actions/useLayoutActions", () => ({
  useLayoutActions: mocks.useLayoutActions,
}));

vi.mock("./actions/useStyleActions", () => ({
  useStyleActions: mocks.useStyleActions,
}));

afterEach(() => {
  vi.clearAllMocks();
});

const component = {
  id: "button-1",
  type: "button",
  order: 0,
  props: {
    title: "버튼",
  },
} as LayoutComponent;

const template = {
  id: "template-1",
  name: "템플릿",
  components: [component],
} as TemplateItem;

const createOptions = () => {
  const components = [component];
  const selectedComponentIds = ["button-1"];
  const draftComponent = component;
  const setSelectedComponentIds = vi.fn();
  const setShowEditModal = vi.fn();
  const setShowCreateModal = vi.fn();
  const insertTarget = {
    parentId: null,
    index: 0,
  };
  const setInsertTarget = vi.fn();
  const setNewType = vi.fn();
  const resetCreateForm = vi.fn();
  const makeNewComponent = vi.fn(() => component);
  const loadComponentToEdit = vi.fn();
  const commitHistory = vi.fn();
  const setComponents = vi.fn();
  const setFavoriteComponents = vi.fn();
  const templates = [template];
  const selectedTemplateId = "template-1";
  const setSelectedTemplateId = vi.fn();
  const setEditLayout = vi.fn();
  const snapLayout = vi.fn((layout: Partial<ComponentLayout>) => layout);
  const resetEditForm = vi.fn();
  return {
    components,
    selectedComponentIds,
    setSelectedComponentIds,
    showEditModal: false,
    setShowEditModal,
    setShowCreateModal,
    insertTarget,
    setInsertTarget,
    draftComponent,
    setNewType,
    resetCreateForm,
    makeNewComponent,
    loadComponentToEdit,
    commitHistory,
    setComponents,
    setFavoriteComponents,
    templates,
    selectedTemplateId,
    setSelectedTemplateId,
    setEditLayout,
    snapLayout,
    resetEditForm,
  };
};

const setupActionMocks = () => {
  mocks.useCreateActions.mockReturnValue({
    openCreateModal: vi.fn(),
    closeCreateModal: vi.fn(),
    createComponent: vi.fn(),
  });
  mocks.useCrudActions.mockReturnValue({
    deleteComponent: vi.fn(),
    deleteSelectedComponents: vi.fn(),
    copyComponent: vi.fn(),
  });
  mocks.useSelectionActions.mockReturnValue({
    scrollToCanvasComponent: vi.fn(),
    selectComponent: vi.fn(),
    editComponent: vi.fn(),
    resetEditPanelToSelected: vi.fn(),
  });
  mocks.useEditSaveActions.mockReturnValue({
    saveEditedComponent: vi.fn(),
  });
  mocks.useTemplateActions.mockReturnValue({
    selectTemplate: vi.fn(),
    insertTemplate: vi.fn(),
    handleTemplateDragStart: vi.fn(),
    dropTemplate: vi.fn(),
  });
  mocks.useLayoutActions.mockReturnValue({
    updateLayout: vi.fn(),
    updateSelectedComponentImmediate: vi.fn(),
  });
  mocks.useStyleActions.mockReturnValue({
    handleStyleApply: vi.fn(),
    handleCustomCssApply: vi.fn(),
  });
};

describe("useComponentActions", () => {
  it("create actions에 필요한 값을 전달한다", () => {
    setupActionMocks();
    const options = createOptions();
    renderHook(() => useComponentActions(options));
    expect(mocks.useCreateActions).toHaveBeenCalledWith({
      insertTarget: options.insertTarget,
      setInsertTarget: options.setInsertTarget,
      setShowCreateModal: options.setShowCreateModal,
      setSelectedComponentIds: options.setSelectedComponentIds,
      setNewType: options.setNewType,
      resetCreateForm: options.resetCreateForm,
      makeNewComponent: options.makeNewComponent,
      commitHistory: options.commitHistory,
    });
  });

  it("crud actions에 필요한 값을 전달한다", () => {
    setupActionMocks();
    const options = createOptions();
    renderHook(() => useComponentActions(options));
    expect(mocks.useCrudActions).toHaveBeenCalledWith({
      components: options.components,
      selectedComponentIds: options.selectedComponentIds,
      setSelectedComponentIds: options.setSelectedComponentIds,
      commitHistory: options.commitHistory,
      resetEditForm: options.resetEditForm,
    });
  });

  it("selection actions에 필요한 값을 전달한다", () => {
    setupActionMocks();
    const options = createOptions();
    renderHook(() => useComponentActions(options));
    expect(mocks.useSelectionActions).toHaveBeenCalledWith({
      components: options.components,
      selectedComponentIds: options.selectedComponentIds,
      setSelectedComponentIds: options.setSelectedComponentIds,
      setShowEditModal: options.setShowEditModal,
      loadComponentToEdit: options.loadComponentToEdit,
    });
  });

  it("edit save actions에 필요한 값을 전달한다", () => {
    setupActionMocks();
    const options = createOptions();
    renderHook(() => useComponentActions(options));
    expect(mocks.useEditSaveActions).toHaveBeenCalledWith({
      draftComponent: options.draftComponent,
      setComponents: options.setComponents,
    });
  });

  it("template actions에 필요한 값을 전달한다", () => {
    setupActionMocks();
    const options = createOptions();
    renderHook(() => useComponentActions(options));
    expect(mocks.useTemplateActions).toHaveBeenCalledWith({
      templates: options.templates,
      selectedTemplateId: options.selectedTemplateId,
      setSelectedTemplateId: options.setSelectedTemplateId,
      commitHistory: options.commitHistory,
    });
  });

  it("layout actions에 필요한 값을 전달한다", () => {
    setupActionMocks();
    const options = createOptions();
    renderHook(() => useComponentActions(options));
    expect(mocks.useLayoutActions).toHaveBeenCalledWith({
      selectedComponentIds: options.selectedComponentIds,
      setComponents: options.setComponents,
      setEditLayout: options.setEditLayout,
      snapLayout: options.snapLayout,
    });
  });

  it("style actions에 필요한 값을 전달한다", () => {
    setupActionMocks();
    const options = createOptions();
    renderHook(() => useComponentActions(options));
    expect(mocks.useStyleActions).toHaveBeenCalledWith({
      selectedComponentIds: options.selectedComponentIds,
      setComponents: options.setComponents,
    });
  });

  it("모든 action hook의 반환값을 합쳐서 반환한다", () => {
    setupActionMocks();
    const options = createOptions();
    const { result } = renderHook(() => useComponentActions(options));
    expect(result.current).toEqual(
      expect.objectContaining({
        openCreateModal: expect.any(Function),
        closeCreateModal: expect.any(Function),
        createComponent: expect.any(Function),
        deleteComponent: expect.any(Function),
        deleteSelectedComponents: expect.any(Function),
        copyComponent: expect.any(Function),
        scrollToCanvasComponent: expect.any(Function),
        selectComponent: expect.any(Function),
        editComponent: expect.any(Function),
        resetEditPanelToSelected: expect.any(Function),
        saveEditedComponent: expect.any(Function),
        updateLayout: expect.any(Function),
        updateSelectedComponentImmediate: expect.any(Function),
        handleStyleApply: expect.any(Function),
        handleCustomCssApply: expect.any(Function),
        selectTemplate: expect.any(Function),
        insertTemplate: expect.any(Function),
        handleTemplateDragStart: expect.any(Function),
        dropTemplate: expect.any(Function),
      }),
    );
  });

  it("하위 hook이 반환한 action 함수를 그대로 반환한다", () => {
    const createComponentAction = vi.fn();
    const deleteComponent = vi.fn();
    const selectComponent = vi.fn();
    const saveEditedComponent = vi.fn();
    const updateLayout = vi.fn();
    const handleStyleApply = vi.fn();
    const insertTemplate = vi.fn();
    mocks.useCreateActions.mockReturnValue({
      createComponent: createComponentAction,
    });
    mocks.useCrudActions.mockReturnValue({
      deleteComponent,
    });
    mocks.useSelectionActions.mockReturnValue({
      selectComponent,
    });
    mocks.useEditSaveActions.mockReturnValue({
      saveEditedComponent,
    });
    mocks.useLayoutActions.mockReturnValue({
      updateLayout,
    });
    mocks.useStyleActions.mockReturnValue({
      handleStyleApply,
    });
    mocks.useTemplateActions.mockReturnValue({
      insertTemplate,
    });
    const { result } = renderHook(() => useComponentActions(createOptions()));
    expect(result.current.createComponent).toBe(createComponentAction);
    expect(result.current.deleteComponent).toBe(deleteComponent);
    expect(result.current.selectComponent).toBe(selectComponent);
    expect(result.current.saveEditedComponent).toBe(saveEditedComponent);
    expect(result.current.updateLayout).toBe(updateLayout);
    expect(result.current.handleStyleApply).toBe(handleStyleApply);
    expect(result.current.insertTemplate).toBe(insertTemplate);
  });
});
