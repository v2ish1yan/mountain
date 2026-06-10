import { useEffect, useState } from "react";
import {
  adminApprove,
  adminListComments,
  adminLogin,
  adminReject,
  type AdminCommentItem
} from "../lib/api";

const TOKEN_KEY = "earth-peaks-admin-token";

export default function AdminPage() {
  const [password, setPassword] = useState("");
  const [token, setToken] = useState<string | null>(() => localStorage.getItem(TOKEN_KEY));
  const [items, setItems] = useState<AdminCommentItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function refresh() {
    if (!token) return;
    setLoading(true);
    setError(null);
    try {
      const res = await adminListComments(token, "pending");
      setItems(res.items);
    } catch (e: any) {
      setError(e?.message ?? "加载失败");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  if (!token) {
    return (
      <div className="adminWrap">
        <div className="adminCard">
          <div className="adminTitle">管理员审核</div>
          <div className="muted">请输入管理员密码登录。</div>
          <div className="formRow">
            <input
              className="input"
              type="password"
              placeholder="管理员密码"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          <div className="formRow">
            <button
              className="button"
              disabled={!password.trim()}
              onClick={async () => {
                setError(null);
                try {
                  const res = await adminLogin(password.trim());
                  localStorage.setItem(TOKEN_KEY, res.token);
                  setToken(res.token);
                } catch (e: any) {
                  setError(e?.message ?? "登录失败");
                }
              }}
            >
              登录
            </button>
            <a className="adminBack" href="/">
              返回地球
            </a>
          </div>
          {error ? <div className="error">{error}</div> : null}
        </div>
      </div>
    );
  }

  return (
    <div className="adminWrap">
      <div className="adminCard adminCardWide">
        <div className="adminHead">
          <div>
            <div className="adminTitle">待审核留言</div>
            <div className="muted">通过后才会在用户端展示。</div>
          </div>
          <div className="adminActions">
            <button className="button" onClick={() => void refresh()} disabled={loading}>
              {loading ? "刷新中…" : "刷新"}
            </button>
            <button
              className="button buttonGhost"
              onClick={() => {
                localStorage.removeItem(TOKEN_KEY);
                setToken(null);
              }}
            >
              退出
            </button>
            <a className="adminBack" href="/">
              返回地球
            </a>
          </div>
        </div>

        {error ? <div className="error">{error}</div> : null}

        {loading ? (
          <div className="muted">加载中…</div>
        ) : items.length === 0 ? (
          <div className="muted">暂无待审核留言</div>
        ) : (
          <div className="adminList">
            {items.map((c) => (
              <div key={c.id} className="adminItem">
                <div className="adminItemHead">
                  <div className="adminPeak">{c.peak?.name ?? c.peakId}</div>
                  <div className="adminMeta">
                    {c.nickname} · {new Date(c.createdAt).toLocaleString()}
                  </div>
                </div>
                <div className="adminContent">{c.content}</div>
                <div className="adminButtons">
                  <button
                    className="button"
                    onClick={async () => {
                      await adminApprove(token, c.id);
                      await refresh();
                    }}
                  >
                    通过
                  </button>
                  <button
                    className="button buttonDanger"
                    onClick={async () => {
                      const reason = window.prompt("请输入拒绝原因（可留空）") ?? undefined;
                      await adminReject(token, c.id, reason || undefined);
                      await refresh();
                    }}
                  >
                    拒绝
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

