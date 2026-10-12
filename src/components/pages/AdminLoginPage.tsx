import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { adminLogin } from "../../api/admin-auth-api";
import { useLogin } from "../../context/usehooks";

function AdminLoginPage() {
  const navigate = useNavigate();
  const { setIsAdminLogin } = useLogin();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();

    if (!email || !password) {
      setError("이메일과 비밀번호를 입력해주세요.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      await adminLogin({
        email,
        password,
      });

      setIsAdminLogin(true);

      navigate("/");
    } catch (error) {
      console.error("관리자 로그인 실패", error);

      setError("이메일 또는 비밀번호를 확인해주세요.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main
      style={{
        maxWidth: 400,
        margin: "80px auto",
        padding: 24,
      }}
    >
      <h1>관리자 로그인</h1>

      <form onSubmit={handleSubmit}>
        <div>
          <label className="w-100 mt-4 form-label">
            이메일
            <input
              type="email"
              className="form-control"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              autoComplete="email"
            />
          </label>
        </div>

        <div>
          <label className="w-100 form-label">
            비밀번호
            <input
              type="password"
              className="form-control"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              autoComplete="current-password"
            />
          </label>
        </div>

        {error && <p>{error}</p>}

        <button
          className="w-100 mt-4 btn btn-primary"
          type="submit"
          disabled={loading}
        >
          {loading ? "로그인 중..." : "로그인"}
        </button>
      </form>
    </main>
  );
}

export default AdminLoginPage;
