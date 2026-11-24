import { useState } from "react";

import {
  CSS_LENGTH_UNITS,
  type CSSLengthUnit,
  type CSSSizeMode,
} from "../../../../types/types";

import { isCSSLengthUnit, isCSSSizeMode } from "../../utils/cssSizeUtils";

export type CSSSizeValue = {
  mode: CSSSizeMode;
  value?: number;
  unit?: CSSLengthUnit;
};

type Props = {
  label: string;
  mode: CSSSizeMode;
  value?: number;
  unit?: CSSLengthUnit;
  defaultValue?: number;
  onChange: (size: CSSSizeValue) => void;
};

function CSSSizeInput({
  label,
  mode,
  value,
  unit = "px",
  defaultValue = 300,
  onChange,
}: Props) {
  const [draft, setDraft] = useState<string | null>(null);

  const resolvedValue =
    typeof value === "number" && Number.isFinite(value) && value >= 0
      ? value
      : defaultValue;

  const displayValue = mode === "fixed" ? String(value ?? defaultValue) : mode;

  const commitValue = (input: string) => {
    const text = input.trim().toLowerCase();

    // auto, fill, min-content 등 직접 입력
    if (isCSSSizeMode(text) && text !== "fixed") {
      onChange({
        mode: text,
        value,
        unit,
      });

      return;
    }

    // 300, 300px, 50%, 20rem 등
    const match = text.match(/^(\d*\.?\d+)\s*([a-z%]*)$/);

    if (!match) return;

    const nextValue = Number(match[1]);

    const rawUnit = match[2];

    const nextUnit = rawUnit === "q" ? "Q" : rawUnit || unit;

    if (
      !Number.isFinite(nextValue) ||
      nextValue < 0 ||
      !isCSSLengthUnit(nextUnit)
    ) {
      return;
    }

    onChange({
      mode: "fixed",
      value: nextValue,
      unit: nextUnit,
    });
  };

  return (
    <div>
      <label className="form-label">{label}</label>

      <div className="input-group input-group-sm">
        {/* Size Mode */}
        <select
          className="form-select"
          style={{ maxWidth: 120 }}
          value={mode}
          onChange={(event) => {
            const nextMode = event.target.value;

            if (!isCSSSizeMode(nextMode)) {
              return;
            }

            setDraft(null);

            onChange({
              mode: nextMode,
              value: resolvedValue,
              unit,
            });
          }}
        >
          <option value="auto">Auto</option>
          <option value="fill">Fill</option>
          <option value="fixed">Fixed</option>

          <option value="min-content">Min Content</option>

          <option value="max-content">Max Content</option>

          <option value="fit-content">Fit Content</option>
        </select>

        {/* 직접 입력 */}
        <input
          type="text"
          className="form-control"
          style={{ minWidth: 0, textAlign: "right" }}
          value={draft ?? displayValue}
          placeholder="Auto / 100px"
          onFocus={(event) => {
            event.currentTarget.select();
          }}
          onChange={(event) => {
            setDraft(event.target.value);
          }}
          onBlur={() => {
            if (draft !== null) {
              commitValue(draft);
            }

            setDraft(null);
          }}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              event.currentTarget.blur();
            }

            if (event.key === "Escape") {
              event.preventDefault();
              setDraft(null);
            }
          }}
        />

        {/* CSS Unit */}
        {mode === "fixed" && (
          <select
            className="form-select"
            style={{ maxWidth: 85 }}
            value={unit}
            onChange={(event) => {
              const nextUnit = event.target.value;

              if (!isCSSLengthUnit(nextUnit)) {
                return;
              }

              setDraft(null);

              onChange({
                mode: "fixed",
                value: value ?? defaultValue,
                unit: nextUnit,
              });
            }}
          >
            {CSS_LENGTH_UNITS.map((lengthUnit) => (
              <option key={lengthUnit} value={lengthUnit}>
                {lengthUnit}
              </option>
            ))}
          </select>
        )}
      </div>
    </div>
  );
}

export default CSSSizeInput;
