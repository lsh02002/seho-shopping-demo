import { memo, useRef, type ReactNode } from "react";
import type { ComponentField } from "../../registry/componentRegistry";
import CodeEditor from "../../utils/codeEditor";
import type { CodeLanguage } from "../../utils/codeHighlight";
import QuillEditor from "../../utils/quillEditor";

type FieldRowProps = {
  name: string;
  label: string;
  children: ReactNode;
  alignStart?: boolean;
};

function FieldRow({
  name,
  label,
  children,
  alignStart = false,
}: FieldRowProps) {
  return (
    <div
      className={`d-flex gap-2 mb-2 ${
        alignStart ? "align-items-start" : "align-items-center"
      }`}
    >
      <label
        className="form-label small mb-0"
        htmlFor={`field-${name}`}
        style={{
          flex: "0 0 50px",
          width: 90,
          paddingTop: alignStart ? 5 : 0,
          overflowWrap: "anywhere",
        }}
      >
        {label}
      </label>

      <div
        style={{
          flex: "1 1 0",
          minWidth: 0,
        }}
      >
        {children}
      </div>
    </div>
  );
}

type Props = {
  name: string;
  field: ComponentField;
  value: unknown;
  onChange: (value: unknown, recordHistory?: boolean) => void;
};

function EditContentFieldFields({ name, field, value, onChange }: Props) {
  const colorEditingRef = useRef(false);

  /* Text */
  if (field.type === "text") {
    return (
      <FieldRow name={name} label={field.label}>
        <input
          id={`field-${name}`}
          type="text"
          className="form-control form-control-sm"
          value={typeof value === "string" ? value : ""}
          placeholder={field.placeholder}
          onChange={(event) => onChange(event.target.value)}
        />
      </FieldRow>
    );
  }

  /* Textarea */
  if (field.type === "textarea") {
    return (
      <FieldRow name={name} label={field.label} alignStart>
        <textarea
          id={`field-${name}`}
          className="form-control form-control-sm"
          value={typeof value === "string" ? value : ""}
          placeholder={field.placeholder}
          onChange={(event) => onChange(event.target.value)}
          rows={5}
        />
      </FieldRow>
    );
  }

  /* Number */
  if (field.type === "number") {
    return (
      <FieldRow name={name} label={field.label}>
        <input
          id={`field-${name}`}
          type="number"
          className="form-control form-control-sm"
          value={typeof value === "number" ? value : ""}
          min={field.min}
          max={field.max}
          onChange={(event) => onChange(Number(event.target.value))}
        />
      </FieldRow>
    );
  }

  /* Select */
  if (field.type === "select") {
    return (
      <FieldRow name={name} label={field.label}>
        <select
          id={`field-${name}`}
          className="form-select form-select-sm"
          value={String(value ?? "")}
          onChange={(event) => {
            const option = field.options.find(
              (item) => String(item.value) === event.target.value,
            );

            if (option) {
              onChange(option.value);
            }
          }}
        >
          {field.options.map((option) => (
            <option key={String(option.value)} value={String(option.value)}>
              {option.label}
            </option>
          ))}
        </select>
      </FieldRow>
    );
  }

  /* Checkbox */
  if (field.type === "checkbox") {
    return (
      <FieldRow name={name} label={field.label}>
        <input
          id={`field-${name}`}
          type="checkbox"
          className="form-check-input mt-0"
          checked={Boolean(value)}
          onChange={(event) => onChange(event.target.checked)}
        />
      </FieldRow>
    );
  }

  /* Radio */
  if (field.type === "radio") {
    return (
      <FieldRow name={name} label={field.label}>
        <div
          id={`field-${name}`}
          role="radiogroup"
          aria-label={field.label}
          className="d-flex align-items-center flex-wrap gap-2"
        >
          {field.options.map((option) => (
            <div className="form-check mb-0" key={String(option.value)}>
              <input
                id={`field-${name}-${option.value}`}
                type="radio"
                className="form-check-input"
                name={`field-${name}`}
                value={String(option.value)}
                checked={String(value) === String(option.value)}
                onChange={() => onChange(option.value)}
              />

              <label
                className="form-check-label small"
                htmlFor={`field-${name}-${option.value}`}
              >
                {option.label}
              </label>
            </div>
          ))}
        </div>
      </FieldRow>
    );
  }

  /* Quill */
  if (field.type === "quill") {
    return (
      <FieldRow name={name} label={field.label} alignStart>
        <div id={`field-${name}`}>
          <QuillEditor
            data={typeof value === "string" ? value : ""}
            setData={(content) => onChange(content)}
            placeholder={field.placeholder}
          />
        </div>
      </FieldRow>
    );
  }

  /* Code Editor */
  if (field.type === "code") {
    return (
      <FieldRow name={name} label={field.label} alignStart>
        <div id={`field-${name}`}>
          <CodeEditor
            data={typeof value === "string" ? value : ""}
            setData={(code) => onChange(code)}
            language={field.language as CodeLanguage}
            placeholder={field.placeholder}
          />
        </div>
      </FieldRow>
    );
  }

  /* Color */
  if (field.type === "color") {
    const changeColor = (color: string) => {
      if (!colorEditingRef.current) {
        colorEditingRef.current = true;

        onChange(color, true);
        return;
      }

      onChange(color, false);
    };

    const finishColor = () => {
      colorEditingRef.current = false;
    };

    const colorValue =
      typeof value === "string" && /^#[0-9a-fA-F]{6}$/.test(value)
        ? value
        : "#000000";

    return (
      <FieldRow name={name} label={field.label}>
        <div className="d-flex align-items-center gap-2">
          <input
            id={`field-${name}`}
            type="color"
            className="form-control form-control-color form-control-sm"
            style={{
              flex: "0 0 38px",
              width: 38,
              height: 31,
            }}
            value={colorValue}
            onChange={(event) => changeColor(event.target.value)}
            onBlur={finishColor}
          />

          <input
            type="text"
            aria-label={`${field.label} 색상 코드`}
            className="form-control form-control-sm"
            style={{
              flex: "1 1 0",
              minWidth: 0,
            }}
            value={typeof value === "string" ? value : ""}
            placeholder="#000000"
            onChange={(event) => changeColor(event.target.value)}
            onBlur={finishColor}
          />
        </div>
      </FieldRow>
    );
  }

  return null;
}

export default memo(EditContentFieldFields);
