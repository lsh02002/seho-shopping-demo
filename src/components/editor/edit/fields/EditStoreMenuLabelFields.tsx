import QuillEditor from "../../utils/quillEditor";

import {
  parseStoreMenuItems,
  parseMenuLabelHtml,
  getMenuLabelKey,
  escapeMenuLabel,
  type StoreMenuItem,
} from "../../utils/storeMenuUtils";

type Props = {
  items: string;
  labelHtml?: string;
  onChange: (value: string) => void;
};

function EditStoreMenuLabelFields({ items, labelHtml, onChange }: Props) {
  const menus = parseStoreMenuItems(items);
  const labels = parseMenuLabelHtml(labelHtml);

  const renderField = (menu: StoreMenuItem, parent?: StoreMenuItem) => {
    const key = getMenuLabelKey(menu, parent);

    return (
      <div key={key} className="mb-3">
        <label className="form-label small fw-semibold">
          {parent ? `${parent.label} / ` : ""}
          {menu.label}
        </label>

        <QuillEditor
          data={labels[key] ?? `<p>${escapeMenuLabel(menu.label)}</p>`}
          setData={(html) => {
            onChange(
              JSON.stringify({
                ...labels,
                [key]: html,
              }),
            );
          }}
        />

        <button
          type="button"
          className="btn btn-outline-secondary btn-sm mt-2"
          disabled={labels[key] === undefined}
          onClick={() => {
            const next = { ...labels };

            delete next[key];

            onChange(JSON.stringify(next));
          }}
        >
          원본 텍스트로 초기화
        </button>
      </div>
    );
  };

  return (
    <div>
      {menus.map((menu, index) => (
        <div key={index} className="border rounded p-2 mb-3">
          {renderField(menu)}

          {menu.children.map((child) => renderField(child, menu))}
        </div>
      ))}
    </div>
  );
}

export default EditStoreMenuLabelFields;
