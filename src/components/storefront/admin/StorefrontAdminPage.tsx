import { useParams } from "react-router-dom";
import ProductDetailPageSetupButton from "../ProductDetailPageSetupButton";
import type { ComponentRegistry } from "../../editor/registry/componentRegistry";
import MainPageSetupButton from "../MainPageSetupButton";
import { useState } from "react";
import StorefrontAdminProductPage from "./StorefrontAdminProductPage";
import StorefrontAdminMembershipPage from "./StorefrontAdminMembershipPage";
import StorefrontAdminOrderPage from "./StorefrontAdminOrderPage";

type MENU_TAB = "member-management" | "product-management" | "order-management";

export default function StorefrontAdminPage({
  componentRegistry,
}: {
  componentRegistry: ComponentRegistry;
}) {
  const { storeId } = useParams();
  const parsedStoreId = Number(storeId);

  const [activeTab, setActiveTab] = useState<{
    value: MENU_TAB;
  } | null>({ value: "product-management" });

  if (!Number.isInteger(parsedStoreId) || parsedStoreId <= 0) {
    return <div>잘못된 스토어입니다.</div>;
  }

  return (
    <div className="d-flex justify-content-center">
      <aside
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          width: "280px",
          height: "100vh",
          padding: "1rem",
          border: "1px solid #ccc",
        }}
      >
        <h4 className="mb-3">스토어프론트 관리</h4>

        <MainPageSetupButton
          storeId={parsedStoreId}
          componentRegistry={componentRegistry}
        />

        <ProductDetailPageSetupButton
          storeId={parsedStoreId}
          componentRegistry={componentRegistry}
        />

        <div className="my-3">
          <button
            className={`w-100 btn ${activeTab?.value === "product-management" ? "btn-primary" : "btn-secondary"} btn-sm my-1`}
            type="button"
            onClick={() => setActiveTab({ value: "product-management" })}
          >
            상품 관리
          </button>
          <button
            className={`w-100 btn ${activeTab?.value === "order-management" ? "btn-primary" : "btn-secondary"} btn-sm my-1`}
            type="button"
            onClick={() => setActiveTab({ value: "order-management" })}
          >
            주문 관리
          </button>
          <button
            className={`w-100 btn ${activeTab?.value === "member-management" ? "btn-primary" : "btn-secondary"} btn-sm my-1`}
            type="button"
            onClick={() => setActiveTab({ value: "member-management" })}
          >
            회원 관리
          </button>
        </div>
      </aside>
      <main style={{ marginLeft: "280px" }}>
        <div className="vh-100">
          {activeTab?.value === "member-management" && (
            <StorefrontAdminMembershipPage />
          )}
          {activeTab?.value === "product-management" && (
            <StorefrontAdminProductPage />
          )}
          {activeTab?.value === "order-management" && (
            <StorefrontAdminOrderPage />
          )}
        </div>
      </main>
    </div>
  );
}
