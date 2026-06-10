import { useCallback, useEffect, useMemo, useState } from "react";
import Globe from "../components/Globe";
import {
  getApprovedComments,
  getPeakDetail,
  submitComment,
  type CommentItem,
  type PeakDetail
} from "../lib/api";

export default function GlobePage() {
  const [selectedPeakId, setSelectedPeakId] = useState<string | null>(null);
  const [peak, setPeak] = useState<PeakDetail | null>(null);
  const [comments, setComments] = useState<CommentItem[]>([]);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [loadingComments, setLoadingComments] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<string | null>(null);

  const onSelectPeakId = useCallback((id: string) => {
    setSelectedPeakId(id);
    setSubmitStatus(null);
  }, []);

  useEffect(() => {
    if (!selectedPeakId) return;

    setLoadingDetail(true);
    void getPeakDetail(selectedPeakId)
      .then((res) => setPeak(res.peak))
      .finally(() => setLoadingDetail(false));
  }, [selectedPeakId]);

  useEffect(() => {
    if (!selectedPeakId) return;
    setLoadingComments(true);
    void getApprovedComments(selectedPeakId, 1, 20)
      .then((res) => setComments(res.items))
      .finally(() => setLoadingComments(false));
  }, [selectedPeakId]);

  const title = useMemo(() => {
    if (!peak) return "地球山峰图谱";
    const ele = peak.ele ? `${Math.round(peak.ele)}m` : "未知海拔";
    return `${peak.name} · ${ele}`;
  }, [peak]);

  return (
    <div className="layout">
      <div className="left">
        <div className="topbar">
          <div className="brand">
            <div className="brandTitle">地球山峰图谱</div>
            <div className="brandHint">点击山峰查看详情与留言</div>
          </div>
          <a className="adminLink" href="/admin">
            管理员审核
          </a>
        </div>
        <Globe onSelectPeakId={onSelectPeakId} />
      </div>

      <aside className="right">
        <div className="panelHeader">
          <div className="panelTitle">{title}</div>
          {peak ? (
            <div className="panelMeta">
              {peak.lat.toFixed(4)}, {peak.lon.toFixed(4)}
            </div>
          ) : (
            <div className="panelMeta">请选择一个山峰</div>
          )}
        </div>

        <div className="panelBody">
          {!selectedPeakId ? (
            <div className="empty">
              在地球上点一个峰点，右侧会显示简介、图片和留言。
            </div>
          ) : loadingDetail ? (
            <div className="empty">加载中…</div>
          ) : (
            <>
              {peak?.imageUrl ? (
                <img className="cover" src={peak.imageUrl} alt={peak.name} />
              ) : (
                <div className="coverPlaceholder">暂无图片</div>
              )}

              <div className="section">
                <div className="sectionTitle">简介</div>
                <div className="sectionText">{peak?.intro ?? "暂无简介"}</div>
              </div>

              <div className="section">
                <div className="sectionTitle">留言（审核后展示）</div>
                {loadingComments ? (
                  <div className="muted">加载留言中…</div>
                ) : comments.length === 0 ? (
                  <div className="muted">暂无留言</div>
                ) : (
                  <div className="comments">
                    {comments.map((c) => (
                      <div key={c.id} className="comment">
                        <div className="commentHead">
                          <span className="commentNick">{c.nickname}</span>
                          <span className="commentTime">
                            {new Date(c.createdAt).toLocaleString()}
                          </span>
                        </div>
                        <div className="commentBody">{c.content}</div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <CommentForm
                disabled={!selectedPeakId}
                onSubmit={async (nickname, content) => {
                  if (!selectedPeakId) return;
                  setSubmitStatus(null);
                  const res = await submitComment(selectedPeakId, { nickname, content });
                  setSubmitStatus(res.message);
                }}
                submitStatus={submitStatus}
              />
            </>
          )}
        </div>
      </aside>
    </div>
  );
}

function CommentForm(props: {
  disabled: boolean;
  onSubmit: (nickname: string, content: string) => Promise<void>;
  submitStatus: string | null;
}) {
  const [nickname, setNickname] = useState("");
  const [content, setContent] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const canSubmit = !props.disabled && nickname.trim() && content.trim() && !submitting;

  return (
    <div className="section">
      <div className="sectionTitle">提交留言</div>
      <div className="formRow">
        <input
          className="input"
          placeholder="昵称"
          value={nickname}
          onChange={(e) => setNickname(e.target.value)}
          maxLength={30}
        />
      </div>
      <div className="formRow">
        <textarea
          className="textarea"
          placeholder="写点什么…（500 字以内）"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          maxLength={500}
          rows={4}
        />
      </div>
      <div className="formRow formRowInline">
        <button
          className="button"
          disabled={!canSubmit}
          onClick={async () => {
            setSubmitting(true);
            try {
              await props.onSubmit(nickname.trim(), content.trim());
              setContent("");
            } finally {
              setSubmitting(false);
            }
          }}
        >
          {submitting ? "提交中…" : "提交"}
        </button>
        {props.submitStatus ? <div className="muted">{props.submitStatus}</div> : null}
      </div>
    </div>
  );
}

