import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import type { EditorConfig } from "../../components/editor/registry/componentRegistry";
import { getCustomerMe } from "../../api/customer-auth-api";

import { getPublicStorefrontPage } from "../../api/storefrontpage-api";
import { parseStorefrontContent } from "../../api/storefrontcontent-api";

import type { LayoutComponent } from "../../types/types";

import StorefrontRenderer from "./StorefrontRenderer";
import { EditorConfigProvider } from "../../context/EditorConfigContext";
import { useLogin } from "../../context/usehooks";

function StorefrontMainPage({ config }: { config: EditorConfig }) {
  const { storeId } = useParams<{ storeId: string }>();
  const { isCustomerLogin } = useLogin();

  const parsedStoreId = Number(storeId);

  const invalidParams = !Number.isInteger(parsedStoreId) || parsedStoreId <= 0;

  const [components, setComponents] = useState<LayoutComponent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (invalidParams) {
      return;
    }

    let cancelled = false;

    const load = async () => {
      setLoading(true);
      setError(false);

      try {
        if (isCustomerLogin) {
          getCustomerMe(parsedStoreId).catch(() => {
            setError(true);
          });
        }

        const pageData = await getPublicStorefrontPage(parsedStoreId, "home");

        if (cancelled) {
          return;
        }

        const content = parseStorefrontContent(pageData.contentJson);

        setComponents(content.components);
      } catch (error) {
        if (cancelled) {
          return;
        }

        console.error("스토어 메인 페이지 조회 실패", error);
        setError(true);
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    void load();

    return () => {
      cancelled = true;
    };
  }, [invalidParams, isCustomerLogin, parsedStoreId]);

  if (invalidParams) {
    return <div>잘못된 스토어 주소입니다.</div>;
  }

  if (loading) {
    return <div>메인 페이지를 불러오는 중입니다.</div>;
  }

  if (error) {
    return <div>메인 페이지를 불러올 수 없습니다.</div>;
  }

  return (
    <EditorConfigProvider config={config}>
      <StorefrontRenderer components={components} />
    </EditorConfigProvider>
  );
}

export default StorefrontMainPage;
