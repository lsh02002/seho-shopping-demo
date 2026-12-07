import { useState } from "react";
import { useNavigate } from "react-router-dom";

import type { ComponentRegistry } from "../../editor/registry/componentRegistry";
import { createOrGetSignupPage } from "../template/createSignupPage";

type Props = {
  storeId: number;
  componentRegistry: ComponentRegistry;
};

export default function SignupPageSetupButton({
  storeId,
  componentRegistry,
}: Props) {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  async function handleCreate() {
    if (loading) return;

    setLoading(true);

    try {
      const { page, version } = await createOrGetSignupPage(
        storeId,
        componentRegistry,
      );

      navigate(
        `/builder/store/${storeId}/${page.id}/${version.id}/pageType/SIGNUP`,
      );
    } catch (error) {
      console.error("회원가입 페이지 생성 실패", error);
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
      {loading ? "생성 중..." : "회원가입 페이지 만들기"}
    </button>
  );
}
