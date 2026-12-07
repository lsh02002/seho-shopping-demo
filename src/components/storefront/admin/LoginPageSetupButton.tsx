import { useState } from "react";
import { useNavigate } from "react-router-dom";

import type { ComponentRegistry } from "../../editor/registry/componentRegistry";
import { createOrGetLoginPage } from "../template/createLoginPage";

type Props = {
  storeId: number;
  componentRegistry: ComponentRegistry;
};

export default function LoginPageSetupButton({
  storeId,
  componentRegistry,
}: Props) {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  async function handleCreate() {
    if (loading) return;

    setLoading(true);

    try {
      const { page, version } = await createOrGetLoginPage(
        storeId,
        componentRegistry,
      );

      navigate(
        `/builder/store/${storeId}/${page.id}/${version.id}/pageType/LOGIN`,
      );
    } catch (error) {
      console.error("로그인 페이지 생성 실패", error);
    } finally {
      setLoading(false);
    }
  }

  return (
    <button
      type="button"
      className="w-100 btn btn-secondary btn-sm my-1"
      onClick={() => void handleCreate()}
      disabled={loading}
    >
      {loading ? "생성 중..." : "로그인 페이지 만들기"}
    </button>
  );
}
