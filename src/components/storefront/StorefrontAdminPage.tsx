import { useParams } from "react-router-dom";
import ProductDetailPageSetupButton from "../../components/storefront/ProductDetailPageSetupButton";
import type { ComponentRegistry } from "../editor/registry/componentRegistry";
import MainPageSetupButton from "./MainPageSetupButton";

export default function StorefrontAdminPage({
  componentRegistry,
}: {
  componentRegistry: ComponentRegistry;
}) {
  const { storeId } = useParams();
  const parsedStoreId = Number(storeId);

  if (!Number.isInteger(parsedStoreId) || parsedStoreId <= 0) {
    return <div>잘못된 스토어입니다.</div>;
  }

  return (
    <main>
      <h1>스토어프론트 관리</h1>

      <MainPageSetupButton
        storeId={parsedStoreId}
        componentRegistry={componentRegistry}
      />
      
      <ProductDetailPageSetupButton
        storeId={parsedStoreId}
        componentRegistry={componentRegistry}
      />
    </main>
  );
}
