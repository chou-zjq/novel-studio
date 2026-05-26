import { describe, it, expect, vi, beforeEach } from "vitest";
import { GET, POST } from "@/app/api/novels/route";

// Mock 数据库模块
vi.mock("@/lib/db", () => ({
  db: {
    novel: {
      findMany: vi.fn(),
      create: vi.fn(),
    },
  },
}));

import { db } from "@/lib/db";

describe("GET /api/novels", () => {
  it("返回按更新时间降序排列的小说列表", async () => {
    const mockNovels = [
      { id: 1, title: "三体", description: null, createdAt: new Date(), updatedAt: new Date() },
      { id: 2, title: "流浪地球", description: "科幻", createdAt: new Date(), updatedAt: new Date() },
    ];
    vi.mocked(db.novel.findMany).mockResolvedValue(mockNovels);

    const res = await GET();
    const data = await res.json();

    expect(res.status).toBe(200);
    expect(data).toHaveLength(2);
    expect(data[0].title).toBe("三体");
  });

  it("无小说时返回空数组", async () => {
    vi.mocked(db.novel.findMany).mockResolvedValue([]);

    const res = await GET();
    const data = await res.json();

    expect(res.status).toBe(200);
    expect(data).toEqual([]);
  });
});

describe("POST /api/novels", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("创建小说成功返回 201", async () => {
    const mockNovel = { id: 1, title: "新小说", description: null, createdAt: new Date(), updatedAt: new Date() };
    vi.mocked(db.novel.create).mockResolvedValue(mockNovel);

    const req = new Request("http://localhost/api/novels", {
      method: "POST",
      body: JSON.stringify({ title: "新小说" }),
    });
    const res = await POST(req as unknown as Request);
    const data = await res.json();

    expect(res.status).toBe(201);
    expect(data.title).toBe("新小说");
  });

  it("标题为空返回 400", async () => {
    const req = new Request("http://localhost/api/novels", {
      method: "POST",
      body: JSON.stringify({ title: "" }),
    });
    const res = await POST(req as unknown as Request);
    const data = await res.json();

    expect(res.status).toBe(400);
    expect(data.error).toBe("标题不能为空");
  });

  it("缺少 title 字段返回 400", async () => {
    const req = new Request("http://localhost/api/novels", {
      method: "POST",
      body: JSON.stringify({ description: "描述" }),
    });
    const res = await POST(req as unknown as Request);
    const data = await res.json();

    expect(res.status).toBe(400);
    expect(data.error).toBe("标题不能为空");
  });
});
