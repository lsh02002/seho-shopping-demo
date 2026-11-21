import { useEffect, useState } from "react";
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

interface Props {
  storeId: number;
  componentRegistry: ComponentRegistry;
}

const EMPTY_SETTINGS: StoreTemplateSettings = {
  headerTemplateId: null,
  footerTemplateId: null,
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

      navigate(`/builder/store/${storeId}/template/${created.id}`);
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

  const handleEdit = (templateId: number) => {
    navigate(`/builder/store/${storeId}/template/${templateId}`);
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
    <div className="container py-4">
      <h3 className="mb-4">공통 템플릿 관리</h3>

      <div className="card p-3 mb-4">
        <h5>새 템플릿</h5>

        <input
          className="form-control mb-2"
          placeholder="템플릿 이름"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />

        <select
          className="form-select mb-2"
          value={type}
          onChange={(e) => setType(e.target.value as GlobalTemplateType)}
        >
          <option value="HEADER">헤더</option>
          <option value="FOOTER">푸터</option>
          <option value="SECTION">재사용 섹션</option>
        </select>

        <button
          type="button"
          className="btn btn-primary"
          disabled={saving || !name.trim()}
          onClick={() => void handleCreate()}
        >
          {saving ? "생성 중..." : "템플릿 생성"}
        </button>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      {message && <div className="alert alert-success">{message}</div>}

      {loading ? (
        <p>불러오는 중...</p>
      ) : (
        <>
          <div className="card p-3 mb-4">
            <h5 className="mb-3">쇼핑몰 공통 헤더·푸터</h5>

            <GlobalTemplateSelector
              templates={templates}
              settings={settings}
              onChange={setSettings}
              onEdit={handleEdit}
              onCreate={(selectedType) => {
                void handleCreate(selectedType);
              }}
              creating={saving}
            />

            <button
              type="button"
              className="btn btn-success mt-3"
              disabled={savingSettings}
              onClick={() => void handleSaveSettings()}
            >
              {savingSettings ? "저장 중..." : "헤더·푸터 설정 저장"}
            </button>
          </div>

          <div className="card p-3">
            <h5 className="mb-3">등록된 템플릿</h5>

            <div className="list-group">
              {templates.map((template) => (
                <div
                  key={template.id}
                  className="list-group-item d-flex justify-content-between align-items-center"
                >
                  <div>
                    <strong>{template.name}</strong>
                    <div className="text-muted small">
                      {template.type} · v{template.version}
                    </div>
                  </div>

                  <button
                    type="button"
                    className="btn btn-outline-primary btn-sm"
                    onClick={() => handleEdit(template.id)}
                  >
                    편집
                  </button>
                </div>
              ))}

              {templates.length === 0 && (
                <p className="text-muted p-3">등록된 템플릿이 없습니다.</p>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
