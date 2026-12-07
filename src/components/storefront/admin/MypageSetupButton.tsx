import { useState } from "react";
import { useNavigate } from "react-router-dom";
import type { ComponentRegistry } from "../../editor/registry/componentRegistry";
import { createOrGetMypagePage } from "../template/createMypagePage";

interface Props {
  storeId: number;
  componentRegistry: ComponentRegistry;
}

function MypageSetupButton({ storeId, componentRegistry }: Props) {
  const navigate = useNavigate();
  const [creating, setCreating] = useState(false);

  const handleCreate = async () => {
    if (creating) {
      return;
    }

    setCreating(true);

    try {
      const { page, version } = await createOrGetMypagePage(
        storeId,
        componentRegistry,
      );

      navigate(
        `/builder/store/${storeId}/${page.id}/${version.id}/pageType/MYPAGE`,
      );
    } catch (error) {
      console.error("마이 페이지 생성 실패", error);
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
      {creating ? "생성 중..." : "마이 페이지 만들기"}
    </button>
  );
}

export default MypageSetupButton;
