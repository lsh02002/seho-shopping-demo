import { useCallback } from "react";
import type { LayoutComponent } from "../../../../types/types";
import { insertComponentRecursive } from "../../utils/componentTree";
import type {
  RegistryComponentType,
} from "../../registry/componentRegistry";

import type {
  BooleanSetter,
  CommitHistory,
  InsertTarget,
  InsertTargetSetter,
} from "../../../../types/types";

type Options = {
  insertTarget: InsertTarget;
  setInsertTarget: InsertTargetSetter;
  setShowCreateModal: BooleanSetter;
  setSelectedComponentIds: React.Dispatch<React.SetStateAction<string[]>>;
  setNewType: (type: RegistryComponentType) => void;
  resetCreateForm: () => void;
  makeNewComponent: () => LayoutComponent;
  commitHistory: CommitHistory;
};

export const useCreateActions = ({
  insertTarget,
  setSelectedComponentIds,
  setInsertTarget,
  setShowCreateModal,
  setNewType,
  resetCreateForm,
  makeNewComponent,
  commitHistory,
}: Options) => {
  const closeCreateModal = useCallback(() => {
    setShowCreateModal(false);
    setInsertTarget(null);
  }, [setInsertTarget, setShowCreateModal]);

  const createComponent = useCallback(() => {
    if (!insertTarget) {
      return;
    }

    const newComponent = makeNewComponent();

    commitHistory((prev) =>
      insertComponentRecursive(
        prev,
        insertTarget.parentId,
        insertTarget.index,
        newComponent,
      ),
    );

    closeCreateModal();
    setSelectedComponentIds([newComponent.id]);
  }, [
    closeCreateModal,
    commitHistory,
    insertTarget,
    makeNewComponent,
    setSelectedComponentIds,
  ]);

  const openCreateModal = useCallback(
    (parentId: string | null, index: number, type?: RegistryComponentType) => {
      setInsertTarget({
        parentId,
        index,
      });

      resetCreateForm();

      if (type) {
        setNewType(type);
      }

      setShowCreateModal(true);
    },
    [resetCreateForm, setInsertTarget, setShowCreateModal, setNewType],
  );

  return {
    openCreateModal,
    closeCreateModal,
    createComponent,
  };
};
