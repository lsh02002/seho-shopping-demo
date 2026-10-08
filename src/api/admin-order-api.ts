import api from "./axios-api";

export type OrderStatus =
  | "PENDING"
  | "PAID"
  | "PAYMENT_FAILED"
  | "CANCELLED"
  | "PREPARING"
  | "SHIPPED"
  | "DELIVERED";

export type AdminOrderSummary = {
  orderId: number;
  orderNumber: string;
  storeId?: number;
  customerId?: number | null;
  buyerName?: string;
  buyerEmail?: string;
  status: OrderStatus;
  totalAmount: number;
  createdAt: string;
};

export type AdminOrderDetail = AdminOrderSummary & {
  items?: {
    orderItemId: number;
    productName?: string;
    quantity?: number;
    unitPrice?: number;
  }[];
};

export type SpringPage<T> = {
  content: T[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
  first: boolean;
  last: boolean;
  empty: boolean;
};

export type ShipmentRequest = {
  carrier: string;
  trackingNumber: string;
};

export type ShipmentResponse = {
  shipmentId?: number;
  carrier?: string;
  trackingNumber?: string;
  status?: string;
};

export async function getAdminOrders(
  storeId: number,
  params: {
    status?: OrderStatus;
    page?: number;
    size?: number;
  } = {},
): Promise<SpringPage<AdminOrderSummary>> {
  const response = await api.get<SpringPage<AdminOrderSummary>>(
    `/admin/stores/${storeId}/orders`,
    { params },
  );

  return response.data;
}

export async function getAdminOrder(
  storeId: number,
  orderId: number,
): Promise<AdminOrderDetail> {
  const response = await api.get<AdminOrderDetail>(
    `/admin/stores/${storeId}/orders/${orderId}`,
  );

  return response.data;
}

export async function startPreparingOrder(
  storeId: number,
  orderId: number,
): Promise<void> {
  await api.patch(`/admin/stores/${storeId}/orders/${orderId}/preparing`);
}

export async function shipAdminOrder(
  storeId: number,
  orderId: number,
  request: ShipmentRequest,
): Promise<ShipmentResponse> {
  const response = await api.patch<ShipmentResponse>(
    `/admin/stores/${storeId}/orders/${orderId}/ship`,
    request,
  );

  return response.data;
}

export async function deliverAdminOrder(
  storeId: number,
  orderId: number,
): Promise<void> {
  await api.patch(`/admin/stores/${storeId}/orders/${orderId}/deliver`);
}

export async function getAdminOrderShipment(
  storeId: number,
  orderId: number,
): Promise<ShipmentResponse> {
  const response = await api.get<ShipmentResponse>(
    `/admin/stores/${storeId}/orders/${orderId}/shipment`,
  );

  return response.data;
}
