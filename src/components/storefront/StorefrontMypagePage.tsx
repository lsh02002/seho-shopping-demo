import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { useStorefrontRuntime } from "../storefront/context/useStorefrontRuntime";
import type { LayoutComponent } from "../../types/types";
import StorefrontRenderer from "./StorefrontRenderer";
import { getPublicStorefrontPage } from "../../api/storefrontpage-api.ts";
import { parseStorefrontContent } from "../../api/storefrontcontent-api.ts";
import { useLogin } from "../../context/usehooks.ts";
import { getCustomerMe } from "../../api/customer-auth-api";

export default function StorefrontMypagePage() {
  const { mode } = useStorefrontRuntime();
  const { isCustomerLogin } = useLogin();
  const { storeId } = useParams<{ storeId: string }>();

  const [components, setComponents] = useState<LayoutComponent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (mode === "builder") {
      return;
    }

    const parsedStoreId = Number(storeId);

    if (
      !storeId ||
      !Number.isSafeInteger(parsedStoreId) ||
      parsedStoreId <= 0
    ) {
      return;
    }

    let cancelled = false;

    getCustomerMe(parsedStoreId).catch(() => {
      console.error("마이페이지 불러오기 실패");
      setError("마이페이지를 불러오지 못했습니다.");
    });

    getPublicStorefrontPage(parsedStoreId, "mypage")
      .then((result) => {
        if (cancelled) return;

        const content = parseStorefrontContent(result?.contentJson);

        setComponents(content.components);
        setError("");
      })
      .catch((err) => {
        if (cancelled) return;

        console.error("마이페이지 조회 실패:", err);
        setError("마이페이지를 불러오지 못했습니다.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [mode, storeId]);

  if (!isCustomerLogin) {
    return <div>로그인이 필요합니다.</div>;
  }

  if (
    !storeId ||
    !Number.isSafeInteger(Number(storeId)) ||
    Number(storeId) <= 0
  ) {
    return <div>올바르지 않은 스토어입니다.</div>;
  }

  if (loading) {
    return (
      <div
        style={{
          minHeight: "100dvh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <div className="spinner-border text-secondary" role="status">
          <span className="visually-hidden">
            마이페이지를 불러오는 중입니다.
          </span>
        </div>
      </div>
    );
  }

  if (error) {
    return <div role="alert">{error}</div>;
  }

  if (components.length === 0) {
    return <div>게시된 마이페이지가 없습니다.</div>;
  }

  return <StorefrontRenderer components={components} />;
}
