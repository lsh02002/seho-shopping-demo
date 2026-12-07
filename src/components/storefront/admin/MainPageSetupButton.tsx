import { useNavigate } from "react-router-dom";
import { useState } from "react";
import type { ComponentRegistry } from "../../editor/registry/componentRegistry";
import { createOrGetHomePage } from "../template/createMainPage";

interface Props {
  storeId: number;
  componentRegistry: ComponentRegistry;
}

function MainPageSetupButton({ storeId, componentRegistry }: Props) {
  const navigate = useNavigate();
  const [creating, setCreating] = useState(false);

  const handleCreate = async () => {
    if (creating) {
      return;
    }

    setCreating(true);

    try {
      const { page, version } = await createOrGetHomePage(
        storeId,
        componentRegistry,
      );

      navigate(
        `/builder/store/${storeId}/${page.id}/${version.id}/pageType/HOME`,
      );
    } catch (error) {
      console.error("메인 페이지 생성 실패", error);
    } finally {
      setCreating(false);
    }
  };

  return (
    <button
      className="w-100 btn btn-secondary btn-sm my-1"
      type="button"
      onClick={handleCreate}
      disabled={creating}
    >
      {creating ? "생성 중..." : "메인 페이지 만들기"}
    </button>
  );
}

export default MainPageSetupButton;
