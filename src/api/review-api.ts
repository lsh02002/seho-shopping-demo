import api from "./axios-api";
import type {
  SpringPage,
  ReviewResponse,
  ReviewSummaryResponse,
} from "../types/types";

export async function getReviewsByStore(storeId: number, page = 0) {
  const response = await api.get<SpringPage<ReviewResponse>>(
    `/storefront/stores/${storeId}/reviews`,
    { params: { page, size: 10 } },
  );

  return response.data;
}

export async function getProductReviews(
  storeId: number,
  productId: number,
  page = 0,
) {
  const response = await api.get<SpringPage<ReviewResponse>>(
    `/storefront/stores/${storeId}/products/${productId}/reviews`,
    { params: { page, size: 10 } },
  );

  return response.data;
}

export async function getCustomerReviews(
  page = 0,
): Promise<SpringPage<ReviewResponse>> {
  const response = await api.get<SpringPage<ReviewResponse>>(
    `/customer/reviews`,
    { params: { page, size: 10 } },
  );

  return response.data;
}

export async function createReview(request: {
  orderItemId: number;
  rating: number;
  content: string;
}) {
  const response = await api.post<ReviewResponse>("/customer/reviews", request);

  return response.data;
}

export async function updateReview(
  reviewId: number,
  request: {
    rating: number;
    content: string;
  },
) {
  const response = await api.patch<ReviewResponse>(
    `/customer/reviews/${reviewId}`,
    request,
  );

  return response.data;
}

export async function deleteReview(reviewId: number) {
  await api.delete(`/customer/reviews/${reviewId}`);
}

export async function getReviewSummary(
  storeId: number,
  productId: number,
): Promise<ReviewSummaryResponse> {
  const response = await api.get<ReviewSummaryResponse>(
    `/storefront/stores/${storeId}/products/${productId}/reviews/summary`,
  );

  return response.data;
}
