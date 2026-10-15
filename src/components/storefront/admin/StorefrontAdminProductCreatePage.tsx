import { useEffect, useState } from "react";
import type { CSSProperties, FormEvent } from "react";
import { useNavigate, useParams } from "react-router-dom";

import { createAdminProduct } from "../../../api/admin-product-api";
import type {
  StorefrontCategory,
  StorefrontProduct,
} from "../../../types/types";
import { getStorefrontCategories } from "../../../api/category-api";

const styles: Record<string, CSSProperties> = {
  page: {
    width: "100%",
    margin: "0 auto",
    padding: 32,
    boxSizing: "border-box",
    color: "#172033",
  },
  header: {
    marginBottom: 28,
  },
  eyebrow: {
    marginBottom: 8,
    fontSize: 11,
    fontWeight: 800,
    letterSpacing: 1.5,
    color: "#64748b",
  },
  title: {
    margin: 0,
    fontSize: 28,
    fontWeight: 800,
    letterSpacing: -0.8,
  },
  subtitle: {
    margin: "10px 0 0",
    fontSize: 13,
    color: "#64748b",
  },
  card: {
    padding: 28,
    border: "1px solid #e9edf3",
    borderRadius: 16,
    background: "#fff",
    marginBottom: 20,
  },
  sectionTitle: {
    margin: "0 0 8px",
    fontSize: 18,
    fontWeight: 800,
  },
  sectionDescription: {
    margin: "0 0 24px",
    fontSize: 12,
    color: "#94a3b8",
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
    gap: 20,
  },
  field: {
    display: "flex",
    flexDirection: "column",
    gap: 8,
    minWidth: 0,
  },
  label: {
    fontSize: 13,
    fontWeight: 700,
    color: "#334155",
  },
  required: {
    color: "#ef4444",
  },
  input: {
    width: "100%",
    padding: "12px 14px",
    border: "1px solid #e2e8f0",
    borderRadius: 10,
    outlineColor: "#64748b",
    background: "#fff",
    color: "#172033",
    fontSize: 13,
    boxSizing: "border-box",
  },
  textarea: {
    width: "100%",
    minHeight: 140,
    padding: "12px 14px",
    border: "1px solid #e2e8f0",
    borderRadius: 10,
    outlineColor: "#64748b",
    resize: "vertical",
    fontSize: 13,
    fontFamily: "inherit",
    boxSizing: "border-box",
  },
  help: {
    color: "#94a3b8",
    fontSize: 11,
  },
  upload: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "column",
    gap: 12,
    minHeight: 160,
    padding: 20,
    border: "1px dashed #cbd5e1",
    borderRadius: 12,
    background: "#f8fafc",
    cursor: "pointer",
    textAlign: "center",
  },
  uploadTitle: {
    fontSize: 13,
    fontWeight: 700,
    color: "#475569",
  },
  previewGrid: {
    display: "flex",
    flexWrap: "wrap",
    gap: 12,
    marginTop: 16,
  },
  previewItem: {
    position: "relative",
    width: 112,
    height: 112,
    border: "1px solid #e2e8f0",
    borderRadius: 10,
    overflow: "hidden",
    background: "#f8fafc",
  },
  previewImage: {
    width: "100%",
    height: "100%",
    objectFit: "cover",
  },
  removeImage: {
    position: "absolute",
    top: 5,
    right: 5,
    width: 24,
    height: 24,
    border: "none",
    borderRadius: "50%",
    background: "rgba(15,23,42,0.8)",
    color: "#fff",
    cursor: "pointer",
  },
  error: {
    padding: "14px 16px",
    marginBottom: 20,
    border: "1px solid #fecaca",
    borderRadius: 10,
    background: "#fef2f2",
    color: "#b91c1c",
    fontSize: 13,
  },
  actions: {
    display: "flex",
    justifyContent: "flex-end",
    flexWrap: "wrap",
    gap: 10,
    paddingTop: 8,
  },
  cancelButton: {
    padding: "12px 22px",
    border: "1px solid #cbd5e1",
    borderRadius: 10,
    background: "#fff",
    color: "#475569",
    fontSize: 13,
    fontWeight: 700,
    cursor: "pointer",
  },
  submitButton: {
    padding: "12px 24px",
    border: "none",
    borderRadius: 10,
    background: "#111827",
    color: "#fff",
    fontSize: 13,
    fontWeight: 700,
    cursor: "pointer",
  },
};

type FormState = {
  name: string;
  slug: string;
  categoryId: string;
  brand: string;
  description: string;
  basePrice: string;
  currency: string;
};

const initialForm: FormState = {
  name: "",
  slug: "",
  categoryId: "",
  brand: "",
  description: "",
  basePrice: "",
  currency: "KRW",
};

function ProductImagePreview({
  file,
  index,
  onRemove,
  disabled,
}: {
  file: File;
  index: number;
  onRemove: () => void;
  disabled: boolean;
}) {
  const [url] = useState(() => URL.createObjectURL(file));

  useEffect(() => {
    return () => {
      URL.revokeObjectURL(url);
    };
  }, [url]);

  return (
    <div style={styles.previewItem}>
      <img
        src={url}
        alt={`상품 이미지 ${index + 1}`}
        style={styles.previewImage}
      />

      <button
        type="button"
        style={styles.removeImage}
        onClick={onRemove}
        disabled={disabled}
        aria-label={`이미지 ${index + 1} 제거`}
      >
        ×
      </button>
    </div>
  );
}

const StorefrontAdminProductCreatePage = () => {
  const { storeId } = useParams();
  const navigate = useNavigate();

  const parsedStoreId = Number(storeId);
  const validStoreId = Number.isInteger(parsedStoreId) && parsedStoreId > 0;

  const [form, setForm] = useState<FormState>(initialForm);
  const [categoryOptions, setCategoryOptions] = useState<StorefrontCategory[]>(
    [],
  );
  const [files, setFiles] = useState<File[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const listPath = `/admin/store/${parsedStoreId}/storefront`;

  useEffect(() => {
    if (!validStoreId) return;

    let cancelled = false;

    getStorefrontCategories(parsedStoreId)
      .then((data) => {
        if (cancelled) return;

        setCategoryOptions(data);
      })
      .catch((err) => {
        console.error("카테고리 조회 실패", err);
      });

    return () => {
      cancelled = true;
    };
  }, [parsedStoreId, validStoreId]);

  const updateField = (key: keyof FormState, value: string) => {
    setForm((current) => ({
      ...current,
      [key]: value,
    }));
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = Array.from(event.target.files ?? []);

    if (selectedFiles.length === 0) return;

    const images = selectedFiles.filter((file) =>
      file.type.startsWith("image/"),
    );

    if (images.length !== selectedFiles.length) {
      setError("이미지 파일만 업로드할 수 있습니다.");
    } else {
      setError("");
    }

    setFiles((current) => [...current, ...images]);

    event.target.value = "";
  };

  const removeFile = (index: number) => {
    setFiles((current) =>
      current.filter((_, fileIndex) => fileIndex !== index),
    );
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (submitting || !validStoreId) return;

    if (!form.name.trim()) {
      setError("상품명을 입력해주세요.");
      return;
    }

    if (!form.slug.trim()) {
      setError("슬러그를 입력해주세요.");
      return;
    }

    const categoryId = Number(form.categoryId);

    if (
      !form.categoryId.trim() ||
      !Number.isInteger(categoryId) ||
      categoryId <= 0
    ) {
      setError("올바른 카테고리 ID를 입력해주세요.");
      return;
    }

    const basePrice = Number(form.basePrice);

    if (
      !form.basePrice.trim() ||
      !Number.isFinite(basePrice) ||
      basePrice < 0
    ) {
      setError("올바른 상품 가격을 입력해주세요.");
      return;
    }

    setSubmitting(true);
    setError("");

    try {
      const request = {
        storeId: parsedStoreId,
        categoryId,
        name: form.name.trim(),
        slug: form.slug.trim(),
        brand: form.brand.trim(),
        description: form.description.trim(),
        basePrice,
        currency: form.currency,
      };

      await createAdminProduct<StorefrontProduct>(
        parsedStoreId,
        request,
        files,
      );

      navigate(listPath, { replace: true });
    } catch (err) {
      console.error("상품 등록 실패", err);
      setError("상품 등록에 실패했습니다. 입력값을 확인해주세요.");
    } finally {
      setSubmitting(false);
    }
  };

  if (!validStoreId) {
    return <div style={styles.page}>잘못된 스토어 주소입니다.</div>;
  }

  return (
    <main style={styles.page}>
      <header style={styles.header}>
        <div style={styles.eyebrow}>PRODUCT MANAGEMENT</div>
        <h1 style={styles.title}>상품 등록</h1>
        <p style={styles.subtitle}>
          새로운 상품의 기본 정보와 이미지를 등록하세요.
        </p>
      </header>

      <form onSubmit={handleSubmit}>
        <section style={styles.card}>
          <h2 style={styles.sectionTitle}>기본 정보</h2>
          <p style={styles.sectionDescription}>
            상품명, 브랜드, 슬러그 등 상품 정보를 입력하세요.
          </p>

          <div style={styles.grid}>
            <label style={styles.field}>
              <span style={styles.label}>
                상품명 <span style={styles.required}>*</span>
              </span>
              <input
                style={styles.input}
                type="text"
                value={form.name}
                onChange={(e) => updateField("name", e.target.value)}
                placeholder="예: SEHO 기본 티셔츠"
                disabled={submitting}
                required
              />
            </label>

            <label style={styles.field}>
              <span style={styles.label}>
                슬러그 <span style={styles.required}>*</span>
              </span>
              <input
                style={styles.input}
                type="text"
                value={form.slug}
                onChange={(e) => updateField("slug", e.target.value)}
                placeholder="예: seho-basic-tshirt"
                disabled={submitting}
                required
              />
              <small style={styles.help}>
                상품 상세 페이지 URL에 사용됩니다.
              </small>
            </label>

            <label style={styles.field}>
              <span style={styles.label}>
                카테고리 <span style={styles.required}>*</span>
              </span>
              <select
                style={styles.input}
                value={form.categoryId}
                onChange={(e) => updateField("categoryId", e.target.value)}
                disabled={submitting}
                required
              >
                <option value="">카테고리를 선택하세요</option>
                {categoryOptions.map((category) => (
                  <option key={category.categoryId} value={category.categoryId}>
                    {category.name}
                  </option>
                ))}
              </select>
            </label>

            <label style={styles.field}>
              <span style={styles.label}>브랜드</span>
              <input
                style={styles.input}
                type="text"
                value={form.brand}
                onChange={(e) => updateField("brand", e.target.value)}
                placeholder="예: SEHO"
                disabled={submitting}
              />
            </label>
          </div>

          <div style={{ marginTop: 20 }}>
            <label style={styles.field}>
              <span style={styles.label}>상품 설명</span>
              <textarea
                style={styles.textarea}
                value={form.description}
                onChange={(e) => updateField("description", e.target.value)}
                placeholder="상품의 특징과 상세 정보를 입력하세요."
                disabled={submitting}
              />
            </label>
          </div>
        </section>

        <section style={styles.card}>
          <h2 style={styles.sectionTitle}>가격 정보</h2>
          <p style={styles.sectionDescription}>
            상품의 기본 판매 가격과 통화를 설정하세요.
          </p>

          <div style={styles.grid}>
            <label style={styles.field}>
              <span style={styles.label}>
                기본 가격 <span style={styles.required}>*</span>
              </span>
              <input
                style={styles.input}
                type="number"
                min={0}
                step={1}
                value={form.basePrice}
                onChange={(e) => updateField("basePrice", e.target.value)}
                placeholder="예: 29000"
                disabled={submitting}
                required
              />
            </label>

            <label style={styles.field}>
              <span style={styles.label}>통화</span>
              <select
                style={styles.input}
                value={form.currency}
                onChange={(e) => updateField("currency", e.target.value)}
                disabled={submitting}
              >
                <option value="KRW">KRW - 대한민국 원</option>
                <option value="USD">USD - 미국 달러</option>
                <option value="JPY">JPY - 일본 엔</option>
              </select>
            </label>
          </div>
        </section>

        <section style={styles.card}>
          <h2 style={styles.sectionTitle}>상품 이미지</h2>
          <p style={styles.sectionDescription}>
            상품 이미지를 여러 장 등록할 수 있습니다.
          </p>

          <label style={styles.upload}>
            <span style={{ fontSize: 28 }}>＋</span>
            <span style={styles.uploadTitle}>클릭하여 이미지 업로드</span>
            <span style={styles.help}>JPG, PNG, WEBP 등 이미지 파일</span>

            <input
              type="file"
              accept="image/*"
              multiple
              onChange={handleFileChange}
              disabled={submitting}
              style={{ display: "none" }}
            />
          </label>

          {files.length > 0 && (
            <div style={styles.previewGrid}>
              {files.map((file, index) => (
                <ProductImagePreview
                  key={`${file.name}-${file.lastModified}-${index}`}
                  file={file}
                  index={index}
                  onRemove={() => removeFile(index)}
                  disabled={submitting}
                />
              ))}
            </div>
          )}
        </section>

        {error && (
          <div style={styles.error} role="alert">
            {error}
          </div>
        )}

        <div style={styles.actions}>
          <button
            type="button"
            style={styles.cancelButton}
            onClick={() => navigate(listPath)}
            disabled={submitting}
          >
            취소
          </button>

          <button
            type="submit"
            style={{
              ...styles.submitButton,
              ...(submitting ? { opacity: 0.6, cursor: "not-allowed" } : {}),
            }}
            disabled={submitting}
          >
            {submitting ? "등록 중..." : "상품 등록"}
          </button>
        </div>
      </form>
    </main>
  );
};

export default StorefrontAdminProductCreatePage;
