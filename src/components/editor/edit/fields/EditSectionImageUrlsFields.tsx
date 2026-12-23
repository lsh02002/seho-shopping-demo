import { useState } from "react";

export function EditSectionImageUrlsFields({
  urls,
  onChange,
}: {
  urls: string[];
  onChange: (urls: string[]) => void;
}) {
  return (
    <SectionImageUrlsFieldsEditor
      key={JSON.stringify(urls)}
      urls={urls}
      onChange={onChange}
    />
  );
}

function SectionImageUrlsFieldsEditor({
  urls,
  onChange,
}: {
  urls: string[];
  onChange: (urls: string[]) => void;
}) {
  const savedUrlsJson = JSON.stringify(urls);

  const [draftUrls, setDraftUrls] = useState<string[]>(() => [...urls]);

  const handleChange = (index: number, url: string) => {
    setDraftUrls((prev) => prev.map((item, i) => (i === index ? url : item)));
  };

  const handleRemove = (index: number) => {
    setDraftUrls((prev) => prev.filter((_, i) => i !== index));
  };

  const handleMove = (index: number, direction: -1 | 1) => {
    setDraftUrls((prev) => {
      const nextIndex = index + direction;

      if (nextIndex < 0 || nextIndex >= prev.length) {
        return prev;
      }

      const next = [...prev];

      [next[index], next[nextIndex]] = [next[nextIndex], next[index]];

      return next;
    });
  };

  const handleApply = () => {
    onChange(draftUrls.map((url) => url.trim()).filter(Boolean));
  };

  const isDirty = JSON.stringify(draftUrls) !== savedUrlsJson;

  return (
    <div className="mb-3">
      <label className="form-label small">이미지 목록</label>

      {draftUrls.map((url, index) => (
        <div key={index} className="border rounded p-2 mb-2">
          <div className="d-flex align-items-center gap-2 mb-2">
            {url ? (
              <img
                src={url}
                alt={`이미지 ${index + 1}`}
                style={{
                  width: 56,
                  height: 56,
                  objectFit: "cover",
                  borderRadius: 4,
                }}
              />
            ) : (
              <div
                className="bg-light border rounded"
                style={{
                  width: 56,
                  height: 56,
                }}
              />
            )}

            <input
              type="text"
              className="form-control form-control-sm"
              value={url}
              placeholder="이미지 URL"
              onChange={(event) => handleChange(index, event.target.value)}
            />
          </div>

          <div className="d-flex justify-content-between">
            <div className="btn-group btn-group-sm">
              <button
                type="button"
                className="btn btn-outline-secondary"
                disabled={index === 0}
                onClick={() => handleMove(index, -1)}
              >
                ↑
              </button>

              <button
                type="button"
                className="btn btn-outline-secondary"
                disabled={index === draftUrls.length - 1}
                onClick={() => handleMove(index, 1)}
              >
                ↓
              </button>
            </div>

            <button
              type="button"
              className="btn btn-outline-danger btn-sm"
              onClick={() => handleRemove(index)}
            >
              삭제
            </button>
          </div>
        </div>
      ))}

      <button
        type="button"
        className="btn btn-outline-secondary btn-sm w-100 mb-2"
        onClick={() => setDraftUrls((prev) => [...prev, ""])}
      >
        + 이미지 추가
      </button>

      <div className="d-flex justify-content-end gap-2">
        <button
          type="button"
          className="btn btn-outline-secondary btn-sm"
          disabled={!isDirty}
          onClick={() => setDraftUrls(JSON.parse(savedUrlsJson))}
        >
          취소
        </button>

        <button
          type="button"
          className="btn btn-primary btn-sm"
          disabled={!isDirty}
          onClick={handleApply}
        >
          적용
        </button>
      </div>
    </div>
  );
}
