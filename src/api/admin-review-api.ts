import type { AdminReviewPageResponse } from "../types/types";
import api from "./axios-api";

export async function getAdminStoreReviews(
  storeId: number,
  page = 0,
  size = 20,
): Promise<AdminReviewPageResponse> {
  const response = await api.get<AdminReviewPageResponse>(
    `/admin/stores/${storeId}/reviews`,
    {
      params: {
        page,
        size,
        sort: "createdAt,desc",
      },
    },
  );

  return response.data;
}
