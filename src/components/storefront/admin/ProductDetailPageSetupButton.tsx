import { useState } from "react";
import { useNavigate } from "react-router-dom";
import type { ComponentRegistry } from "../../editor/registry/componentRegistry";
import { createOrGetProductDetailPage } from "../template/createProductDetailPage";

interface Props {
  storeId: number;
  componentRegistry: ComponentRegistry;
}

function ProductDetailPageSetupButton({ storeId, componentRegistry }: Props) {
  const navigate = useNavigate();
  const [creating, setCreating] = useState(false);

  const handleCreate = async () => {
    if (creating) {
      return;
    }

    setCreating(true);

    try {
      const { page, version } = await createOrGetProductDetailPage(
        storeId,
        componentRegistry,
      );

      navigate(
        `/builder/store/${storeId}/${page.id}/${version.id}/pageType/PRODUCT_DETAIL`,
      );
    } catch (error) {
      console.error("상품 상세 페이지 생성 실패", error);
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
      {creating ? "생성 중..." : "상품 상세 페이지 만들기"}
    </button>
  );
}

export default ProductDetailPageSetupButton;
