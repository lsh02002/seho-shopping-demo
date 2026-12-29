import { useEffect, useState } from "react";
import { Outlet, useParams } from "react-router-dom";

import StorefrontRenderer from "./StorefrontRenderer";
import StorefrontRuntimeProvider from "./context/StorefrontRuntimeProvider";
import CartRuntimeProvider from "./context/CartRuntimeProvider";
import MypageTabProvider from "./context/MypageTabProvider";

import {
  getPublishedStoreTemplates,
  type PublishedStoreTemplates,
} from "../../api/global-template-api";

function PublishedLayout({ storeId }: { storeId: number }) {
  const [templates, setTemplates] = useState<PublishedStoreTemplates | null>(
    null,
  );

  const [error, setError] = useState(false);

  useEffect(() => {
    let active = true;

    getPublishedStoreTemplates(storeId)
      .then((data) => {
        if (active) {
          setTemplates(data);
        }
      })
      .catch(() => {
        if (active) {
          setError(true);
        }
      });

    return () => {
      active = false;
    };
  }, [storeId]);

  if (error) {
    return <div>레이아웃을 불러오지 못했습니다.</div>;
  }

  if (!templates) {
    return <div>로딩 중...</div>;
  }

  return (
    <>
      <style>
        {`/* 메뉴가 열린 동안 헤더, 본문, 푸터의 쌓임 순서 분리 */
          [data-storefront-layout]:has(.store-menu-dropdown)
            > :is(header, main, footer) {
            position: relative;
            z-index: 0;
          }

          /* 메뉴가 열려 있는 영역을 가장 앞으로 표시 */
          [data-storefront-layout]
            > :is(header, main, footer):has(.store-menu-dropdown) {
            z-index: 20;
          }

          /* 메뉴 컴포넌트 및 상위 Flex, Grid, Section */
          [data-storefront-layout]
            :is([data-component-id], [data-layout-box]):has(.store-menu-dropdown) {
            z-index: 1100 !important;
          }

          /* 드롭다운 메뉴 */
          [data-storefront-layout] .store-menu-dropdown {
            z-index: 1100 !important;
          }

          [data-storefront-layout]
            :is([data-component-id], [data-layout-box]):has(.store-menu-dropdown) {
            overflow: visible !important;
          }

          /* Quill 메뉴 텍스트 정렬 */
          [data-storefront-layout] .store-menu-label {
            display: flex;
            align-items: center;
            line-height: 1.5;
            margin: 0;
            padding: 0;
          }

          /* Quill의 p 태그 기본 여백 제거 */
          [data-storefront-layout] .store-menu-label p {
            margin: 0 !important;
            padding: 0 !important;
            line-height: inherit;
          }

          /* 상위 메뉴 수직 정렬 */
          [data-storefront-layout] .store-menu-link {
            display: flex;
            align-items: center;
            justify-content: center;
            min-height: 40px;
            line-height: 1.5;
          }
        `}
      </style>
      <div
        data-storefront-layout
        style={{
          display: "flex",
          flexDirection: "column",
          minHeight: "100dvh",
          width: "100%",
        }}
      >
        <header style={{ flexShrink: 0 }}>
          <StorefrontRenderer components={templates.header} />
        </header>

        <main
          style={{
            flex: "1 0 auto",
            width: "100%",
            minWidth: 0,
          }}
        >
          <Outlet />
        </main>

        <footer style={{ flexShrink: 0 }}>
          <StorefrontRenderer components={templates.footer} />
        </footer>
      </div>
    </>
  );
}

export default function StorefrontLayout() {
  const { storeId } = useParams();
  const parsedStoreId = Number(storeId);

  if (!Number.isInteger(parsedStoreId) || parsedStoreId <= 0) {
    return <div>잘못된 스토어 주소입니다.</div>;
  }

  return (
    <StorefrontRuntimeProvider storeId={parsedStoreId} mode="storefront">
      <CartRuntimeProvider>
        <MypageTabProvider>
          <PublishedLayout key={parsedStoreId} storeId={parsedStoreId} />
        </MypageTabProvider>
      </CartRuntimeProvider>
    </StorefrontRuntimeProvider>
  );
}
