import { AxiosError, type AxiosAdapter } from "axios";
import type {
  StorefrontProduct,
  StorefrontPage,
  StorefrontPageVersionResponse,
  CartResponse,
  OrderResponse,
  PaymentResponse,
  ReviewResponse,
  AdminCustomerResponse,
  ShipmentResponse,
} from "../types/types";
import type {
  GlobalTemplate,
  StoreTemplateSettings,
} from "../types/globalTemplateType";
const KEY = "seho-mock-db-v1";
const now = () => new Date().toISOString();
const empty = JSON.stringify({ schemaVersion: 1, components: [] });
const productPhotos = [
  [
    "1521572163474-6864f9cf17ab",
    "1542291026-7eec264c27ff",
    "1543076447-215ad9ba6923",
    "1434389677669-e08b4cac3105",
  ],
  [
    "1602143407151-7111542de6e8",
    "1514228742587-6b1558fcca3d",
    "1600210492486-724fe5c67fb0",
    "1603006905003-be475563bc59",
  ],
  [
    "1548036328-c9fa89d128fa",
    "1523275335684-37898b6baf30",
    "1511499767150-a48a237f0083",
    "1553062407-98eeb64c6a62",
  ],
];
const sampleImage = (index: number) => {
  const photos = productPhotos[index % productPhotos.length];
  return `https://images.unsplash.com/photo-${photos[Math.floor(index / productPhotos.length) % photos.length]}?auto=format&fit=crop&w=800&q=85`;
};
const seed = () => ({
  seq: 1000,
  products: Array.from(
    { length: 30 },
    (_, i): StorefrontProduct => ({
      productId: i + 1,
      storeId: 1,
      categoryId: (i % 3) + 1,
      name: `샘플 상품 ${i + 1}`,
      slug: `product-${i + 1}`,
      brand: "SEHO",
      description: "데모 상품입니다.",
      basePrice: 10000 + i * 1000,
      currency: "KRW",
      imageUrls: [sampleImage(i)],
      variants: [
        {
          variantId: i + 1,
          productId: i + 1,
          optionName: "기본",
          optionValue: null,
          sku: `SKU-${i + 1}`,
          price: 10000 + i * 1000,
          availableQuantity: 100,
        },
      ],
    }),
  ),
  pages: [] as StorefrontPage[],
  versions: [] as StorefrontPageVersionResponse[],
  templates: [] as GlobalTemplate[],
  settings: {} as Record<number, StoreTemplateSettings>,
  carts: {} as Record<string, CartResponse>,
  orders: [] as OrderResponse[],
  payments: [] as PaymentResponse[],
  reviews: [] as ReviewResponse[],
  customers: [
    {
      customerId: 1,
      storeId: 1,
      email: "customer@example.com",
      name: "데모 고객",
      status: "ACTIVE",
      createdAt: now(),
    },
  ] as AdminCustomerResponse[],
  shipments: {} as Record<number, ShipmentResponse>,
});
let db = seed();
try {
  const saved = localStorage.getItem(KEY);
  if (saved) db = JSON.parse(saved);
} catch {
  /* storage unavailable */
}
// Fill missing images on existing demo products without resetting saved data.
let imagesUpdated = false;
for (const product of db.products) {
  if (
    product.storeId === 1 &&
    product.productId >= 1 &&
    product.productId <= 30 &&
    product.slug === `product-${product.productId}` &&
    !product.imageUrls?.length
  ) {
    product.imageUrls = [sampleImage(product.productId - 1)];
    imagesUpdated = true;
  }
}
if (imagesUpdated) {
  try {
    localStorage.setItem(KEY, JSON.stringify(db));
  } catch {
    /* storage unavailable */
  }
}
// Add demo commerce data once, without overwriting existing records.
function seedCommerce() {
  const products = db.products.filter(
    (p) => p.storeId === 1 && p.variants.length,
  );
  if (!products.length) return;
  const statuses = [
    "DELIVERED",
    "SHIPPED",
    "PREPARING",
    "PAID",
    "PENDING",
    "CANCELLED",
    "PAYMENT_FAILED",
  ];
  const names = ["김민준", "이서연", "박지우", "최도윤", "정하은", "한유진"];
  const comments = [
    "배송도 빠르고 상품이 사진과 같아요.",
    "가격 대비 품질이 좋아요. 재구매할게요.",
    "포장이 깔끔하고 만족스럽습니다.",
    "생각보다 괜찮네요. 잘 사용하고 있어요.",
    "상품은 좋지만 배송이 조금 늦었어요.",
    "디자인이 마음에 들어요. 추천합니다.",
  ];
  const nextId = () => ++db.seq;
  for (let i = 0; i < 42; i++) {
    const product = products[i % products.length];
    const variant = product.variants[0];
    const orderId = nextId();
    const status = statuses[i % statuses.length];
    const quantity = (i % 3) + 1;
    const createdAt = new Date(Date.now() - (i + 1) * 86400000).toISOString();
    const buyerName = i % 5 === 0 ? "데모 고객" : names[i % names.length];
    const customerId = i % 5 === 0 ? 1 : null;
    const totalAmount = variant.price * quantity;
    db.orders.push({
      orderId,
      orderNumber: `DEMO-${orderId}`,
      storeId: 1,
      customerId,
      buyerName,
      buyerEmail: customerId
        ? "customer@example.com"
        : `guest${i + 1}@example.com`,
      status,
      totalAmount,
      guestOrderToken: `order-${orderId}`,
      items: [
        {
          orderItemId: nextId(),
          variantId: variant.variantId,
          productName: product.name,
          variantName: variant.optionName,
          quantity,
          unitPrice: variant.price,
          totalPrice: totalAmount,
        },
      ],
      createdAt,
    });
    db.payments.push({
      paymentId: nextId(),
      orderId,
      orderNumber: `DEMO-${orderId}`,
      amount: totalAmount,
      status:
        status === "PENDING"
          ? "PENDING"
          : status === "CANCELLED"
            ? "REFUNDED"
            : status === "PAYMENT_FAILED"
              ? "FAILED"
              : "COMPLETED",
      createdAt,
    });
    if (status === "SHIPPED" || status === "DELIVERED")
      db.shipments[orderId] = {
        shipmentId: nextId(),
        carrier: "CJ대한통운",
        trackingNumber: `5800${String(orderId).padStart(8, "0")}`,
        status,
      };
  }
  for (let i = 0; i < 36; i++) {
    const product = products[i % products.length];
    const createdAt = new Date(Date.now() - (i + 1) * 43200000).toISOString();
    db.reviews.push({
      reviewId: nextId(),
      productId: product.productId,
      productName: product.name,
      customerId: 1,
      customerName: "데모 고객",
      rating: [5, 5, 4, 5, 3, 4][i % 6],
      content: comments[i % comments.length],
      createdAt,
      updatedAt: createdAt,
    });
  }
}
const commerceKey = "seho-mock-commerce-seeded-v1";
try {
  if (!localStorage.getItem(commerceKey) || !localStorage.getItem(KEY)) {
    seedCommerce();
    localStorage.setItem(KEY, JSON.stringify(db));
    localStorage.setItem(commerceKey, "true");
  }
} catch {
  /* storage unavailable */
}
export function resetMockDatabase() {
  db = seed();
  seedCommerce();
  localStorage.setItem(KEY, JSON.stringify(db));
  localStorage.setItem(commerceKey, "true");
}
const id = () => ++db.seq;
const stores = [
  {
    id: 1,
    tenantId: 1,
    name: "SEHO 데모 쇼핑몰",
    slug: "demo",
    currency: "KRW",
    status: "ACTIVE",
  },
];
const categories = [
  { categoryId: 1, name: "의류" },
  { categoryId: 2, name: "생활용품" },
  { categoryId: 3, name: "잡화" },
];
class MockError extends Error {
  public status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}
function required<T>(value: T | undefined | null): T {
  if (value == null) throw new MockError(404, "데이터를 찾을 수 없습니다.");
  return value;
}
type TemplateComponent = {
  type: string;
  props?: {
    templateId?: number;
  };
  children?: TemplateComponent[];
};

function collectSectionIds(components: TemplateComponent[]): number[] {
  const ids: number[] = [];

  for (const component of components) {
    if (
      component.type === "globalSection" &&
      component.props?.templateId != null
    ) {
      ids.push(component.props.templateId);
    }

    if (component.children?.length) {
      ids.push(...collectSectionIds(component.children));
    }
  }

  return ids;
}

function validateGlobalSectionUsage(
  template: GlobalTemplate,
  contentJson: string,
) {
  if (template.type !== "HEADER" && template.type !== "FOOTER") {
    return;
  }

  const components: TemplateComponent[] =
    JSON.parse(contentJson).components ?? [];

  if (collectSectionIds(components).length > 0) {
    throw new MockError(400, "헤더와 푸터에는 공통 섹션을 추가할 수 없습니다.");
  }
}

function validateTemplateCycle(
  storeId: number,
  templateId: number,
  contentJson: string,
) {
  const templates = db.templates.filter(
    (template) => template.storeId === storeId,
  );

  const visited = new Set<number>();
  const visiting = new Set<number>();

  function dfs(currentId: number) {
    if (visiting.has(currentId)) {
      throw new MockError(
        400,
        "공통 컴포넌트의 순환 참조는 허용되지 않습니다.",
      );
    }

    if (visited.has(currentId)) return;

    const template = templates.find((item) => item.id === currentId);

    const json =
      currentId === templateId ? contentJson : template?.publishedContentJson;

    if (!json) return;

    visiting.add(currentId);

    const components: TemplateComponent[] = JSON.parse(json).components ?? [];

    for (const childId of collectSectionIds(components)) {
      dfs(childId);
    }

    visiting.delete(currentId);
    visited.add(currentId);
  }

  dfs(templateId);
}
export const mockAdapter: AxiosAdapter = async (config) => {
  const method = (config.method ?? "get").toUpperCase();
  const url = new URL(config.url ?? "/", "http://mock.local");
  const path = url.pathname;
  const p = path.split("/").filter(Boolean);
  const params = { ...Object.fromEntries(url.searchParams), ...config.params };
  let body = config.data ?? {};
  if (typeof body === "string") body = JSON.parse(body);
  if (body instanceof FormData) {
    const form = body;
    const request = form.get("request");
    body = JSON.parse(
      request instanceof Blob ? await request.text() : String(request),
    );
    body.imageUrls = await Promise.all(
      form
        .getAll("files")
        .filter((f): f is File => f instanceof File)
        .map(
          (f) =>
            new Promise<string>((resolve, reject) => {
              const reader = new FileReader();
              reader.onload = () => resolve(String(reader.result));
              reader.onerror = reject;
              reader.readAsDataURL(f);
            }),
        ),
    );
  }
  const storeId = Number(p[p.indexOf("stores") + 1]) || 1;
  const admin = p[0] === "admin";
  const customer = p[0] === "customer";
  const resource = p[3];
  const n = Number(p[4]);
  const action = p[5];
  const headers: Record<string, string> = {};
  const page = <T>(items: T[]) => {
    const number = Math.max(0, Number(params.page) || 0),
      size = Math.max(1, Number(params.size) || 10),
      totalPages = Math.ceil(items.length / size);
    return {
      content: items.slice(number * size, (number + 1) * size),
      totalElements: items.length,
      totalPages,
      number,
      size,
      first: number === 0,
      last: number + 1 >= totalPages,
      empty: items.length === 0,
    };
  };
  const scoped = <T extends { storeId: number }>(items: T[]) =>
    items.filter((x) => x.storeId === storeId);
  const customerId =
    Number(
      String(config.headers.get("customerAccessToken") ?? "").split(":")[1],
    ) || 1;
  const guest = String(config.headers.get("guestToken") ?? "guest-default");
  const cartKey = `${storeId}:${customer ? "customer-" + customerId : guest}`;
  const cart = () =>
    (db.carts[cartKey] ??= {
      cartId: id(),
      storeId,
      customerId: customer ? customerId : null,
      items: [],
      totalQuantity: 0,
      totalPrice: 0,
    });
  const totals = (c: CartResponse) => {
    c.totalQuantity = c.items.reduce((s, x) => s + x.quantity, 0);
    c.totalPrice = c.items.reduce((s, x) => s + x.totalPrice, 0);
    return c;
  };
  const settings = () =>
    (db.settings[storeId] ??= {
      headerTemplateId: null,
      footerTemplateId: null,
    });
  const components = (json: string | null | undefined) =>
    JSON.parse(json ?? empty).components ?? [];
  function handle(): unknown {
    if (path === "/admin/user/admin-login") {
      headers.adminaccesstoken = "mock-admin";
      headers.adminrefreshtoken = "mock-admin-refresh";
      return { email: body.email, name: "데모 관리자" };
    }
    if (path === "/admin/stores" || path === "/storefront/stores/public")
      return stores;
    if (path.startsWith("/admin/tenants/stores/"))
      return [
        {
          storeId,
          tenantId: 1,
          email: "admin@example.com",
          name: "데모 관리자",
          role: "OWNER",
        },
      ];
    if (resource === "customer-login") {
      const c = required(
        scoped(db.customers).find((x) => x.email === body.email),
      );
      headers.customeraccesstoken = `mock-customer:${c.customerId}`;
      headers.customerrefreshtoken = "mock-refresh";
      return c;
    }
    if (resource === "signup") {
      if (scoped(db.customers).some((x) => x.email === body.email))
        throw new MockError(409, "이미 등록된 이메일입니다.");
      const c = {
        customerId: id(),
        storeId,
        email: body.email,
        name: body.name,
        phone: body.phone,
        status: "ACTIVE",
        createdAt: now(),
      };
      db.customers.push(c);
      return c;
    }
    if (resource === "me")
      return required(
        scoped(db.customers).find((x) => x.customerId === customerId),
      );
    if (resource === "customers") return scoped(db.customers);
    if (resource === "categories") return categories;
    if (resource === "products" && action !== "reviews") {
      const list = scoped(db.products);
      if (p[4] === "slug")
        return required(list.find((x) => x.slug === decodeURIComponent(p[5])));
      if (method === "POST") {
        const productId = id();
        const x = {
          ...body,
          productId,
          storeId,
          imageUrls: body.imageUrls ?? [],
          variants: [
            {
              variantId: id(),
              productId,
              optionName: "기본",
              optionValue: null,
              sku: `SKU-${productId}`,
              price: body.basePrice,
              availableQuantity: 100,
            },
          ],
        };
        db.products.push(x);
        return x;
      }
      if (n) {
        const x = required(list.find((x) => x.productId === n));
        if (method === "DELETE") {
          db.products = db.products.filter((v) => v !== x);
          return null;
        }
        if (method === "PUT") {
          const images = body.imageUrls;
          Object.assign(x, body, {
            imageUrls: images?.length ? images : x.imageUrls,
          });
          x.variants.forEach((v) => (v.price = x.basePrice));
        }
        return x;
      }
      const result = list
        .filter(
          (x) =>
            !params.categoryId || x.categoryId === Number(params.categoryId),
        )
        .filter(
          (x) =>
            params.showSoldOut !== false ||
            x.variants.some((v) => v.availableQuantity > 0),
        );
      if (params.sort === "PRICE_ASC")
        result.sort((a, b) => a.basePrice - b.basePrice);
      else if (params.sort === "PRICE_DESC")
        result.sort((a, b) => b.basePrice - a.basePrice);
      else if (params.sort === "NAME_ASC")
        result.sort((a, b) => a.name.localeCompare(b.name));
      else result.reverse();
      return admin ? result : result.slice(0, Number(params.limit) || 8);
    }
    if (resource === "global-templates") {
      const list = scoped(db.templates);
      if (!n) {
        if (method === "GET") return list;
        const x: GlobalTemplate = {
          id: id(),
          storeId,
          name: body.name,
          type: body.type,
          contentJson: empty,
          publishedContentJson: null,
          version: 0,
          createdAt: now(),
          updatedAt: now(),
          publishedAt: null,
        };
        db.templates.push(x);
        return x;
      }
      const x = required(list.find((x) => x.id === n));
      if (action === "publish") {
        validateGlobalSectionUsage(x, x.contentJson);
        validateTemplateCycle(storeId, x.id, x.contentJson);
        x.publishedContentJson = x.contentJson;
        x.publishedAt = now();
      } else if (method === "PUT") {
        if (body.expectedVersion !== x.version)
          throw new MockError(409, "버전 충돌");
        validateGlobalSectionUsage(x, body.contentJson);
        validateTemplateCycle(storeId, x.id, body.contentJson);
        x.contentJson = body.contentJson;
        x.version++;
        x.updatedAt = now();
      }
      return x;
    }
    if (resource === "template-settings") {
      if (method === "PUT") db.settings[storeId] = body;
      return settings();
    }
    if (p[0] === "stores" && p[2] === "published-templates") {
      const list = scoped(db.templates);
      if (p[3] === "sections") {
        const x = required(
          list.find((x) => x.id === Number(p[4]) && x.publishedContentJson),
        );
        return {
          id: x.id,
          name: x.name,
          components: components(x.publishedContentJson),
        };
      }
      return {
        header: components(
          list.find((x) => x.id === settings().headerTemplateId)
            ?.publishedContentJson,
        ),
        footer: components(
          list.find((x) => x.id === settings().footerTemplateId)
            ?.publishedContentJson,
        ),
      };
    }
    if (admin && resource === "storefront" && p[4] === "pages") {
      const pid = Number(p[5]),
        vid = Number(p[7]);
      const list = scoped(db.pages);
      const versions = (pageId: number) =>
        db.versions.filter((x) => x.pageId === pageId);
      const view = (x: StorefrontPage) => ({
        ...x,
        versions: versions(x.id).map((v) => ({ ...v, versionNo: v.version })),
      });
      if (!pid) {
        if (method === "GET") return list.map(view);
        const x = {
          id: id(),
          storeId,
          name: body.name,
          slug: body.slug,
          pageType: body.pageType,
        };
        db.pages.push(x);
        return view(x);
      }
      const x = required(list.find((x) => x.id === pid));
      if (p[6] !== "versions") {
        if (method === "DELETE") {
          db.pages = db.pages.filter((v) => v !== x);
          db.versions = db.versions.filter((v) => v.pageId !== pid);
          return null;
        }
        if (method === "PUT") Object.assign(x, body);
        return view(x);
      }
      if (!vid) {
        if (method === "GET") return versions(pid);
        const v: StorefrontPageVersionResponse = {
          id: id(),
          pageId: pid,
          version: Math.max(0, ...versions(pid).map((v) => v.version)) + 1,
          publishStatus: "DRAFT",
          contentJson: body.contentJson,
          createdAt: now(),
          updatedAt: now(),
        };
        db.versions.push(v);
        return v;
      }
      const v = required(versions(pid).find((v) => v.id === vid));
      if (method === "DELETE") {
        db.versions = db.versions.filter((x) => x !== v);
        return null;
      }
      if (p[8] === "publish") {
        versions(pid).forEach((x) => {
          if (x.publishStatus === "PUBLISHED") x.publishStatus = "ARCHIVED";
        });
        v.publishStatus = "PUBLISHED";
      } else if (method === "PUT") v.contentJson = body.contentJson;
      v.updatedAt = now();
      return v;
    }
    if (resource === "pages") {
      const x = required(
        scoped(db.pages).find((x) => x.slug === decodeURIComponent(p[4])),
      );
      const v = required(
        db.versions.find(
          (v) => v.pageId === x.id && v.publishStatus === "PUBLISHED",
        ),
      );
      return {
        pageId: x.id,
        storeId,
        slug: x.slug,
        pageType: x.pageType,
        versionId: v.id,
        versionNo: v.version,
        contentJson: v.contentJson,
      };
    }
    if (resource === "cart") {
      if (!customer && method === "POST" && !p[4]) {
        const guestToken = `guest-${id()}`;
        return { id: id(), guestToken };
      }
      const c = cart();
      if (method === "GET") return totals(c);
      if (method === "POST") {
        const product = required(
          scoped(db.products).find((x) =>
            x.variants.some((v) => v.variantId === body.variantId),
          ),
        );
        const v = required(
          product.variants.find((v) => v.variantId === body.variantId),
        );
        let item = c.items.find((x) => x.variantId === v.variantId);
        if (!item) {
          item = {
            itemId: id(),
            variantId: v.variantId,
            productId: product.productId,
            productName: product.name,
            variantName: v.optionName,
            quantity: 0,
            unitPrice: v.price,
            totalPrice: 0,
            availableQuantity: v.availableQuantity,
          };
          c.items.push(item);
        }
        item.quantity += Number(body.quantity);
        item.totalPrice = item.quantity * item.unitPrice;
        totals(c);
        return customer ? c : item;
      }
      const item = required(c.items.find((x) => x.itemId === Number(p[5])));
      if (method === "DELETE") {
        c.items = c.items.filter((x) => x !== item);
        totals(c);
        return null;
      }
      item.quantity = Number(body.quantity);
      item.totalPrice = item.quantity * item.unitPrice;
      totals(c);
      return item;
    }
    if (resource === "orders") {
      const list = scoped(db.orders);
      if (!n) {
        if (method === "GET") {
          const rows = list
            .filter((x) => !params.status || x.status === params.status)
            .filter((x) => !customer || x.customerId === customerId);
          return admin ? page(rows) : rows;
        }
        const c = cart();
        if (!c.items.length)
          throw new MockError(400, "장바구니가 비어 있습니다.");
        const orderId = id();
        const x: OrderResponse = {
          ...body,
          orderId,
          orderNumber: `MOCK-${orderId}`,
          storeId,
          customerId: customer ? customerId : null,
          status: "PENDING",
          totalAmount: c.totalPrice,
          guestOrderToken: `order-${orderId}`,
          items: c.items.map((i) => ({ ...i, orderItemId: id() })),
          createdAt: now(),
        };
        db.orders.push(x);
        c.items = [];
        totals(c);
        return x;
      }
      const x = required(list.find((x) => x.orderId === n));
      if (action === "shipment") return required(db.shipments[n]);
      if (action === "ship") {
        x.status = "SHIPPED";
        return (db.shipments[n] = {
          shipmentId: id(),
          ...body,
          status: "SHIPPED",
        });
      }
      if (action === "deliver") {
        x.status = "DELIVERED";
        if (db.shipments[n]) db.shipments[n].status = "DELIVERED";
      }
      if (action === "preparing") x.status = "PREPARING";
      if (action === "cancel") x.status = "CANCELLED";
      return x;
    }
    if (resource === "payments") {
      if (admin)
        return page(
          db.payments.filter((x) =>
            scoped(db.orders).some((o) => o.orderId === x.orderId),
          ),
        );
      if (p[4] === "orders") {
        const o = required(
          scoped(db.orders).find((x) => x.orderId === Number(p[5])),
        );
        const x = {
          paymentId: id(),
          orderId: o.orderId,
          orderNumber: o.orderNumber,
          amount: o.totalAmount,
          status: "PENDING",
          createdAt: now(),
        };
        db.payments.push(x);
        return x;
      }
      const x = required(db.payments.find((x) => x.paymentId === n));
      x.status = "COMPLETED";
      required(db.orders.find((o) => o.orderId === x.orderId)).status = "PAID";
      return x;
    }
    if (resource === "reviews" || action === "reviews" || p[1] === "reviews") {
      let rows = db.reviews.filter((x) =>
        p[1] === "reviews"
          ? x.customerId === customerId
          : scoped(db.products).some((v) => v.productId === x.productId),
      );
      if (action === "reviews") rows = rows.filter((x) => x.productId === n);
      if (p[6] === "summary")
        return {
          totalReviews: rows.length,
          averageRating: rows.length
            ? rows.reduce((s, x) => s + x.rating, 0) / rows.length
            : 0,
        };
      if (method === "GET") return page(rows);
      if (method === "POST") {
        const item = required(
          db.orders
            .flatMap((o) => o.items)
            .find((i) => i.orderItemId === body.orderItemId),
        );
        const product = required(
          db.products.find((x) =>
            x.variants.some((v) => v.variantId === item.variantId),
          ),
        );
        const x = {
          reviewId: id(),
          productId: product.productId,
          productName: product.name,
          customerId,
          customerName:
            db.customers.find((c) => c.customerId === customerId)?.name ??
            "고객",
          rating: body.rating,
          content: body.content,
          createdAt: now(),
          updatedAt: now(),
        };
        db.reviews.push(x);
        return x;
      }
      const x = required(rows.find((x) => x.reviewId === Number(p[2])));
      if (method === "DELETE") {
        db.reviews = db.reviews.filter((v) => v !== x);
        return null;
      }
      Object.assign(x, body, { updatedAt: now() });
      return x;
    }
    throw new MockError(501, `미구현 Mock API: ${method} ${path}`);
  }
  try {
    const data = handle();
    if (method !== "GET") localStorage.setItem(KEY, JSON.stringify(db));
    return { data, status: 200, statusText: "OK", headers, config };
  } catch (e) {
    const status = e instanceof MockError ? e.status : 500;
    throw new AxiosError(String(e), undefined, config, undefined, {
      data: { detailMessage: e instanceof Error ? e.message : String(e) },
      status,
      statusText: "Mock error",
      headers,
      config,
    });
  }
};
