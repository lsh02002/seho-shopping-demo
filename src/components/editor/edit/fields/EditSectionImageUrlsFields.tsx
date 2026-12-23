type Props = {
  urls: string[];
  onChange: (urls: string[]) => void;
};

export function EditSectionImageUrlsFields({ urls, onChange }: Props) {
  const handleChange = (index: number, url: string) => {
    onChange(urls.map((item, i) => (i === index ? url : item)));
  };

  const handleAdd = () => {
    onChange([...urls, ""]);
  };

  const handleRemove = (index: number) => {
    onChange(urls.filter((_, i) => i !== index));
  };

  const handleMove = (index: number, direction: -1 | 1) => {
    const nextIndex = index + direction;

    if (nextIndex < 0 || nextIndex >= urls.length) {
      return;
    }

    const next = [...urls];

    [next[index], next[nextIndex]] = [next[nextIndex], next[index]];

    onChange(next);
  };

  return (
    <div className="mb-3">
      <label className="form-label small">이미지 목록</label>

      {urls.map((url, index) => (
        <div key={index} className="border rounded p-2 mb-2">
          <div className="d-flex align-items-center gap-2 mb-2">
            {url.trim() ? (
              <img
                src={url}
                alt={`이미지 ${index + 1}`}
                style={{
                  width: 56,
                  height: 56,
                  flexShrink: 0,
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
                  flexShrink: 0,
                }}
              />
            )}

            <input
              type="text"
              className="form-control form-control-sm"
              value={url}
              placeholder="이미지 URL"
              onChange={(event) => handleChange(index, event.target.value)}
              onBlur={(event) => {
                const trimmed = event.target.value.trim();

                if (trimmed !== url) {
                  handleChange(index, trimmed);
                }
              }}
            />
          </div>

          <div className="d-flex justify-content-between">
            <div className="btn-group btn-group-sm">
              <button
                type="button"
                className="btn btn-outline-secondary"
                title="위로 이동"
                disabled={index === 0}
                onClick={() => handleMove(index, -1)}
              >
                ↑
              </button>

              <button
                type="button"
                className="btn btn-outline-secondary"
                title="아래로 이동"
                disabled={index === urls.length - 1}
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
        className="btn btn-outline-secondary btn-sm w-100"
        onClick={handleAdd}
      >
        + 이미지 추가
      </button>
    </div>
  );
}
