import crypto from "node:crypto";
import cors from "cors";
import dotenv from "dotenv";
import express from "express";
import jwt from "jsonwebtoken";
import { z } from "zod";
import { PrismaClient } from "@prisma/client";

dotenv.config();

const prisma = new PrismaClient();

const PORT = Number(process.env.PORT ?? 8787);
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD ?? "admin123";
const JWT_SECRET = process.env.JWT_SECRET ?? "please-change-me";

function sha256(input: string) {
  return crypto.createHash("sha256").update(input).digest("hex");
}

function signAdminToken() {
  return jwt.sign({ role: "admin" }, JWT_SECRET, { expiresIn: "7d" });
}

function getBearerToken(req: express.Request) {
  const header = req.headers.authorization;
  if (!header) return null;
  const match = header.match(/^Bearer\s+(.+)$/i);
  return match?.[1] ?? null;
}

function requireAdmin(
  req: express.Request,
  res: express.Response,
  next: express.NextFunction
) {
  const token = getBearerToken(req);
  if (!token) return res.status(401).json({ error: "未登录" });

  try {
    const payload = jwt.verify(token, JWT_SECRET) as any;
    if (payload?.role !== "admin") {
      return res.status(403).json({ error: "无权限" });
    }
    (req as any).admin = payload;
    return next();
  } catch {
    return res.status(401).json({ error: "登录已过期" });
  }
}

const app = express();
app.use(
  cors({
    origin: true,
    credentials: true
  })
);
app.use(express.json({ limit: "1mb" }));

app.get("/api/health", (_req, res) => {
  res.json({ ok: true });
});

/**
 * 视野加载峰点：使用经纬度矩形框查询
 * 例：/api/peaks?west=...&south=...&east=...&north=...&limit=2000
 */
app.get("/api/peaks", async (req, res) => {
  const schema = z.object({
    west: z.coerce.number(),
    south: z.coerce.number(),
    east: z.coerce.number(),
    north: z.coerce.number(),
    limit: z.coerce.number().min(1).max(5000).optional()
  });

  const parsed = schema.safeParse(req.query);
  if (!parsed.success) {
    return res.status(400).json({ error: "参数不合法", details: parsed.error });
  }

  const { west, south, east, north } = parsed.data;
  const limit = parsed.data.limit ?? 1500;

  // 处理跨越国际日期变更线的情况：east < west 时拆成两段
  const lonRanges: Array<{ gte: number; lte: number }> =
    east >= west
      ? [{ gte: west, lte: east }]
      : [
          { gte: west, lte: 180 },
          { gte: -180, lte: east }
        ];

  const peaks = await prisma.peak.findMany({
    where: {
      lat: { gte: south, lte: north },
      OR: lonRanges.map((r) => ({ lon: r }))
    },
    select: {
      id: true,
      name: true,
      lat: true,
      lon: true,
      ele: true
    },
    take: limit
  });

  return res.json({ peaks });
});

app.get("/api/peaks/:id", async (req, res) => {
  const id = req.params.id;
  const peak = await prisma.peak.findUnique({
    where: { id },
    select: {
      id: true,
      name: true,
      lat: true,
      lon: true,
      ele: true,
      intro: true,
      imageUrl: true,
      source: true,
      updatedAt: true
    }
  });

  if (!peak) return res.status(404).json({ error: "峰点不存在" });
  return res.json({ peak });
});

app.get("/api/peaks/:id/comments", async (req, res) => {
  const id = req.params.id;
  const schema = z.object({
    page: z.coerce.number().min(1).optional(),
    pageSize: z.coerce.number().min(1).max(50).optional()
  });

  const parsed = schema.safeParse(req.query);
  if (!parsed.success) {
    return res.status(400).json({ error: "参数不合法", details: parsed.error });
  }

  const page = parsed.data.page ?? 1;
  const pageSize = parsed.data.pageSize ?? 20;

  const [items, total] = await Promise.all([
    prisma.comment.findMany({
      where: { peakId: id, status: "approved" },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
      select: {
        id: true,
        nickname: true,
        content: true,
        createdAt: true
      }
    }),
    prisma.comment.count({
      where: { peakId: id, status: "approved" }
    })
  ]);

  return res.json({ items, total, page, pageSize });
});

app.post("/api/peaks/:id/comments", async (req, res) => {
  const peakId = req.params.id;

  const schema = z.object({
    nickname: z.string().trim().min(1).max(30),
    content: z.string().trim().min(1).max(500)
  });

  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: "内容不合法", details: parsed.error });
  }

  const peak = await prisma.peak.findUnique({ where: { id: peakId } });
  if (!peak) return res.status(404).json({ error: "峰点不存在" });

  const ip =
    (req.headers["x-forwarded-for"] as string | undefined)?.split(",")[0]?.trim() ??
    req.socket.remoteAddress ??
    "unknown";

  const comment = await prisma.comment.create({
    data: {
      peakId,
      nickname: parsed.data.nickname,
      content: parsed.data.content,
      status: "pending",
      ipHash: ip === "unknown" ? null : sha256(ip),
      userAgent: String(req.headers["user-agent"] ?? "")
    },
    select: {
      id: true,
      status: true,
      createdAt: true
    }
  });

  return res.status(201).json({
    comment,
    message: "已提交，等待审核"
  });
});

// -------- 管理端（审核）--------

app.post("/api/admin/login", async (req, res) => {
  const schema = z.object({
    password: z.string().min(1)
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: "参数不合法" });
  }

  if (parsed.data.password !== ADMIN_PASSWORD) {
    return res.status(401).json({ error: "密码错误" });
  }

  return res.json({ token: signAdminToken() });
});

app.get("/api/admin/comments", requireAdmin, async (req, res) => {
  const schema = z.object({
    status: z.enum(["pending", "approved", "rejected"]).optional(),
    page: z.coerce.number().min(1).optional(),
    pageSize: z.coerce.number().min(1).max(50).optional()
  });

  const parsed = schema.safeParse(req.query);
  if (!parsed.success) {
    return res.status(400).json({ error: "参数不合法", details: parsed.error });
  }

  const status = parsed.data.status ?? "pending";
  const page = parsed.data.page ?? 1;
  const pageSize = parsed.data.pageSize ?? 20;

  const [items, total] = await Promise.all([
    prisma.comment.findMany({
      where: { status },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
      select: {
        id: true,
        peakId: true,
        nickname: true,
        content: true,
        status: true,
        rejectReason: true,
        createdAt: true,
        peak: { select: { name: true } }
      }
    }),
    prisma.comment.count({ where: { status } })
  ]);

  return res.json({ items, total, page, pageSize });
});

app.post("/api/admin/comments/:id/approve", requireAdmin, async (req, res) => {
  const id = req.params.id;
  const updated = await prisma.comment.update({
    where: { id },
    data: {
      status: "approved",
      reviewedAt: new Date(),
      reviewedBy: "admin",
      rejectReason: null
    },
    select: { id: true, status: true }
  });
  return res.json({ comment: updated });
});

app.post("/api/admin/comments/:id/reject", requireAdmin, async (req, res) => {
  const id = req.params.id;
  const schema = z.object({
    reason: z.string().trim().min(1).max(200).optional()
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: "参数不合法" });
  }

  const updated = await prisma.comment.update({
    where: { id },
    data: {
      status: "rejected",
      reviewedAt: new Date(),
      reviewedBy: "admin",
      rejectReason: parsed.data.reason ?? "不符合规范"
    },
    select: { id: true, status: true }
  });
  return res.json({ comment: updated });
});

app.listen(PORT, () => {
  // eslint-disable-next-line no-console
  console.log(`[api] listening on http://localhost:${PORT}`);
});
