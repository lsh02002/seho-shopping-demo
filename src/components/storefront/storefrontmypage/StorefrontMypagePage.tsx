import StorefrontMyOrderPage from "./StorefrontMyOrderPage";
import StorefrontMyReviewPage from "./StorefrontMyReviewPage";

export default function StorefrontMypagePage() {
  return <StorefrontMypageContent />;
}

function StorefrontMypageContent() {
  return (
    <>
      <StorefrontMyOrderPage />
      <StorefrontMyReviewPage />
    </>
  );
}
