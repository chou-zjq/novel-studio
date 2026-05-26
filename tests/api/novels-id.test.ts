import { describe, it, expect, vi } from "vitest";
import { GET, PUT, DELETE } from "@/app/api/novels/[id]/route";

vi.mock("@/lib/db", () => ({
  db: {
    novel: {
      findUnique: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    },
  },
}));

import { db } from "@/lib/db";

function mockParams(id: string) {
  return Promise.resolve({ id });
}

describe("GET /api/novels/[id]", () => {
  it("返回指定小说", async () => {
    const novel = { id: 1, title: "三体", description: null, createdAt: new Date(), updatedAt: new Date() };
    vi.mocked(db.novel.findUnique).mockResolvedValue(novel);

    const res = await GET(new Request("http://localhost"), { params: mockParams("1") });
    const data = await res.json();

    expect(res.status).toBe(200);
    expect(data.title).toBe("三体");
  });

  it("小说不存在返回 404", async () => {
    vi.mocked(db.novel.findUnique).mockResolvedValue(null);

    const res = await GET(new Request("http://localhost"), { params: mockParams("999") });
    const data = await res.json();

    expect(res.status).toBe(404);
    expect(data.error).toBe("小说不存在");
  });
});

describe("PUT /api/novels/[id]", () => {
  it("更新小说成功", async () => {
    vi.mocked(db.novel.findUnique).mockResolvedValue({ id: 1, title: "旧名", description: null, createdAt: new Date(), updatedAt: new Date() });
    vi.mocked(db.novel.update).mockResolvedValue({ id: 1, title: "新名", description: "新描述", createdAt: new Date(), updatedAt: new Date() });

    const req = new Request("http://localhost", {
      method: "PUT",
      body: JSON.stringify({ title: "新名", description: "新描述" }),
    });
    const res = await PUT(req, { params: mockParams("1") });
    const data = await res.json();

    expect(res.status).toBe(200);
    expect(data.title).toBe("新名");
    expect(data.description).toBe("新描述");
  });

  it("更新不存在的小说返回 404", async () => {
    vi.mocked(db.novel.findUnique).mockResolvedValue(null);

    const req = new Request("http://localhost", {
      method: "PUT",
      body: JSON.stringify({ title: "新名" }),
    });
    const res = await PUT(req, { params: mockParams("999") });

    expect(res.status).toBe(404);
  });
});

describe("DELETE /api/novels/[id]", () => {
  it("删除小说成功", async () => {
    vi.mocked(db.novel.findUnique).mockResolvedValue({ id: 1, title: "三体", description: null, createdAt: new Date(), updatedAt: new Date() });
    vi.mocked(db.novel.delete).mockResolvedValue({ id: 1, title: "三体", description: null, createdAt: new Date(), updatedAt: new Date() });

    const res = await DELETE(new Request("http://localhost"), { params: mockParams("1") });
    const data = await res.json();

    expect(res.status).toBe(200);
    expect(data.success).toBe(true);
  });

  it("删除不存在的小说返回 404", async () => {
    vi.mocked(db.novel.findUnique).mockResolvedValue(null);

    const res = await DELETE(new Request("http://localhost"), { params: mockParams("999") });

    expect(res.status).toBe(404);
  });
});
