import { useEffect, useState, type CSSProperties } from "react";
import { useNavigate } from "react-router-dom";

import {
  getGlobalTemplates,
  createGlobalTemplate,
  saveGlobalTemplate,
  getStoreTemplateSettings,
  saveStoreTemplateSettings,
} from "../../../api/admin-global-template-api";

import type {
  GlobalTemplate,
  GlobalTemplateType,
  StoreTemplateSettings,
} from "../../../types/globalTemplateType";

import type { LayoutComponent } from "../../../types/types";
import type { ComponentRegistry } from "../../editor/registry/componentRegistry";

import { createDefaultHeaderTemplate } from "../template/defaultHeaderTemplate";
import { createDefaultFooterTemplate } from "../template/defaultFooterTemplate";
import GlobalTemplateSelector from "../../editor/template/GlobalTemplateSelector";
import { createDefaultSectionTemplate } from "../template/defaultSectionTemplate";

interface Props {
  storeId: number;
  componentRegistry: ComponentRegistry;
}

const EMPTY_SETTINGS: StoreTemplateSettings = {
  headerTemplateId: null,
  footerTemplateId: null,
};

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
  actions: {
    display: "flex",
    justifyContent: "flex-end",
    flexWrap: "wrap",
    gap: 10,
    marginTop: 24,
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
  editButton: {
    padding: "9px 16px",
    border: "1px solid #cbd5e1",
    borderRadius: 10,
    background: "#fff",
    color: "#475569",
    fontSize: 12,
    fontWeight: 700,
    cursor: "pointer",
  },
  list: {
    display: "flex",
    flexDirection: "column",
    gap: 10,
  },
  listItem: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 16,
    padding: "18px 20px",
    border: "1px solid #e9edf3",
    borderRadius: 12,
    background: "#fff",
  },
  templateName: {
    fontSize: 14,
    fontWeight: 800,
    color: "#172033",
  },
  templateMeta: {
    marginTop: 6,
    fontSize: 12,
    color: "#94a3b8",
  },
  badge: {
    display: "inline-block",
    marginRight: 8,
    padding: "4px 9px",
    borderRadius: 6,
    background: "#f1f5f9",
    color: "#475569",
    fontSize: 11,
    fontWeight: 700,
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
  success: {
    padding: "14px 16px",
    marginBottom: 20,
    border: "1px solid #bbf7d0",
    borderRadius: 10,
    background: "#f0fdf4",
    color: "#166534",
    fontSize: 13,
  },
  message: {
    padding: "60px 20px",
    textAlign: "center",
    fontSize: 14,
    color: "#64748b",
  },
};

export default function StorefrontAdminGlobalTemplateManager({
  storeId,
  componentRegistry,
}: Props) {
  const navigate = useNavigate();

  const [templates, setTemplates] = useState<GlobalTemplate[]>([]);
  const [settings, setSettings] =
    useState<StoreTemplateSettings>(EMPTY_SETTINGS);

  const [name, setName] = useState("");
  const [type, setType] = useState<GlobalTemplateType>("HEADER");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savingSettings, setSavingSettings] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    let cancelled = false;

    Promise.all([
      getGlobalTemplates(storeId),
      getStoreTemplateSettings(storeId),
    ])
      .then(([templateResult, settingsResult]) => {
        if (cancelled) return;

        setTemplates(templateResult);
        setSettings(settingsResult);
      })
      .catch((err) => {
        console.error("템플릿 조회 실패:", err);

        if (!cancelled) {
          setError("템플릿 데이터를 불러오지 못했습니다.");
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [storeId]);

  const handleCreate = async (selectedType: GlobalTemplateType = type) => {
    if (saving) return;

    const templateName =
      selectedType === type && name.trim()
        ? name.trim()
        : selectedType === "HEADER"
          ? "기본 헤더"
          : selectedType === "FOOTER"
            ? "기본 푸터"
            : selectedType === "SECTION"
              ? "기본 섹션"
              : "재사용 섹션";

    setSaving(true);
    setError("");
    setMessage("");

    try {
      const created = await createGlobalTemplate(
        storeId,
        templateName,
        selectedType,
      );

      let components: LayoutComponent[] = [];

      if (selectedType === "HEADER") {
        components = createDefaultHeaderTemplate(componentRegistry, storeId);
      } else if (selectedType === "FOOTER") {
        components = createDefaultFooterTemplate(componentRegistry, storeId);
      } else if (selectedType === "SECTION") {
        components = createDefaultSectionTemplate(componentRegistry);
      }

      let savedTemplate = created;

      // 에디터로 이동하기 전에 기본 디자인 저장
      if (components.length > 0) {
        savedTemplate = await saveGlobalTemplate(
          storeId,
          created.id,
          components,
          created.version,
        );
      }

      setTemplates((prev) => [...prev, savedTemplate]);
      setName("");

      navigate(
        `/builder/store/${storeId}/templateType/${type}/template/${created.id}`,
      );
    } catch (err) {
      console.error("템플릿 생성 오류:", err);
      setError("템플릿 생성 또는 초기 디자인 저장에 실패했습니다.");

      // 생성은 성공하고 저장만 실패했을 수 있으므로 목록 재조회
      try {
        const refreshed = await getGlobalTemplates(storeId);
        setTemplates(refreshed);
      } catch {
        // 기존 목록 유지
      }
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (templateId: number, templateType: GlobalTemplateType) => {
    navigate(
      `/builder/store/${storeId}/templateType/${templateType}/template/${templateId}`,
    );
  };

  const handleSaveSettings = async () => {
    if (savingSettings) return;

    setSavingSettings(true);
    setError("");
    setMessage("");

    try {
      await saveStoreTemplateSettings(storeId, settings);
      setMessage("헤더·푸터 설정이 저장되었습니다.");
    } catch (err) {
      console.error(err);
      setError("헤더·푸터 설정 저장에 실패했습니다.");
    } finally {
      setSavingSettings(false);
    }
  };

  return (
    <main style={styles.page}>
      <header style={styles.header}>
        <div style={styles.eyebrow}>TEMPLATE MANAGEMENT</div>
        <h1 style={styles.title}>공통 템플릿 관리</h1>
        <p style={styles.subtitle}>
          쇼핑몰의 공통 헤더, 푸터 및 재사용 섹션을 관리합니다.
        </p>
      </header>

      {/* 새 템플릿 생성 */}
      <section style={styles.card}>
        <h2 style={styles.sectionTitle}>새 템플릿</h2>
        <p style={styles.sectionDescription}>
          템플릿을 생성하면 에디터에서 디자인을 편집할 수 있습니다.
        </p>

        <div style={styles.grid}>
          <label style={styles.field}>
            <span style={styles.label}>템플릿 이름</span>
            <input
              style={styles.input}
              placeholder="템플릿 이름을 입력하세요"
              value={name}
              onChange={(e) => setName(e.target.value)}
              disabled={saving}
            />
          </label>

          <label style={styles.field}>
            <span style={styles.label}>템플릿 유형</span>
            <select
              style={styles.input}
              value={type}
              onChange={(e) => setType(e.target.value as GlobalTemplateType)}
              disabled={saving}
            >
              <option value="HEADER">헤더</option>
              <option value="FOOTER">푸터</option>
              <option value="SECTION">재사용 섹션</option>
            </select>
          </label>
        </div>

        <div style={styles.actions}>
          <button
            type="button"
            style={{
              ...styles.submitButton,
              ...(saving || !name.trim()
                ? { opacity: 0.6, cursor: "not-allowed" }
                : {}),
            }}
            disabled={saving || !name.trim()}
            onClick={() => void handleCreate()}
          >
            {saving ? "생성 중..." : "템플릿 생성"}
          </button>
        </div>
      </section>

      {error && (
        <div style={styles.error} role="alert">
          {error}
        </div>
      )}

      {message && (
        <div style={styles.success} role="status">
          {message}
        </div>
      )}

      {loading ? (
        <div style={styles.message}>템플릿 정보를 불러오는 중...</div>
      ) : (
        <>
          {/* 헤더·푸터 선택 */}
          <section style={styles.card}>
            <h2 style={styles.sectionTitle}>쇼핑몰 공통 헤더·푸터</h2>
            <p style={styles.sectionDescription}>
              쇼핑몰 전체 페이지에 적용할 헤더와 푸터를 선택하세요.
            </p>

            <GlobalTemplateSelector
              templates={templates}
              settings={settings}
              onChange={setSettings}
              onEdit={handleEdit}
            />

            <div style={styles.actions}>
              <button
                type="button"
                style={{
                  ...styles.submitButton,
                  ...(savingSettings
                    ? { opacity: 0.6, cursor: "not-allowed" }
                    : {}),
                }}
                disabled={savingSettings}
                onClick={() => void handleSaveSettings()}
              >
                {savingSettings ? "저장 중..." : "헤더·푸터 설정 저장"}
              </button>
            </div>
          </section>

          {/* 등록된 템플릿 */}
          <section style={styles.card}>
            <h2 style={styles.sectionTitle}>등록된 템플릿</h2>
            <p style={styles.sectionDescription}>
              생성한 템플릿을 확인하고 에디터에서 수정할 수 있습니다.
            </p>

            {templates.length === 0 ? (
              <div style={styles.message}>등록된 템플릿이 없습니다.</div>
            ) : (
              <div style={styles.list}>
                {templates.map((template) => (
                  <div key={template.id} style={styles.listItem}>
                    <div>
                      <div style={styles.templateName}>{template.name}</div>

                      <div style={styles.templateMeta}>
                        <span style={styles.badge}>
                          {template.type === "HEADER"
                            ? "헤더"
                            : template.type === "FOOTER"
                              ? "푸터"
                              : "재사용 섹션"}
                        </span>
                        버전 {template.version}
                      </div>
                    </div>

                    <button
                      type="button"
                      style={styles.editButton}
                      onClick={() => handleEdit(template.id, template.type)}
                    >
                      템플릿 편집
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>
        </>
      )}
    </main>
  );
}
