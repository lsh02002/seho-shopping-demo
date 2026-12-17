import { useState } from "react";
import { useNavigate } from "react-router-dom";

import { createOrGetCustomPage } from "../template/createCustomPage";

type Props = {
  storeId: number;
  name: string;
  slug: string;
};

export default function CustomPageSetupButton({ storeId, name, slug }: Props) {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  async function handleCreate() {
    if (loading) return;

    setLoading(true);

    try {
      const { page, version } = await createOrGetCustomPage(
        storeId,
        name,
        slug,
      );

      navigate(
        `/builder/store/${storeId}/${page.id}/${version.id}/pageType/CUSTOM`,
      );
    } catch (error) {
      console.error("커스텀 페이지 생성 실패", error);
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
      title={`/store/${storeId}/${slug}`}
    >
      {loading
        ? "생성 중..."
        : `${name} 페이지 만들기`.length > 10
          ? `${name} 페이지 만들기`.slice(0, 10) + "..."
          : `${name} 페이지 만들기`}
    </button>
  );
}
