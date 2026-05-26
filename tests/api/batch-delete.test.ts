import { describe, it, expect, vi } from "vitest";
import { DELETE as deleteCharacters } from "@/app/api/characters/batch/route";

vi.mock("@/lib/db", () => ({
  db: {
    character: {
      deleteMany: vi.fn(),
    },
  },
}));

import { db } from "@/lib/db";

describe("DELETE /api/characters/batch", () => {
  it("批量删除成功返回删除数量", async () => {
    vi.mocked(db.character.deleteMany).mockResolvedValue({ count: 3 });

    const req = new Request("http://localhost/api/characters/batch", {
      method: "DELETE",
      body: JSON.stringify({ ids: [1, 2, 3] }),
    });
    const res = await deleteCharacters(req);
    const data = await res.json();

    expect(res.status).toBe(200);
    expect(data.success).toBe(true);
    expect(data.deleted).toBe(3);
  });

  it("空数组返回 400", async () => {
    const req = new Request("http://localhost/api/characters/batch", {
      method: "DELETE",
      body: JSON.stringify({ ids: [] }),
    });
    const res = await deleteCharacters(req);

    expect(res.status).toBe(400);
  });

  it("缺少 ids 字段返回 400", async () => {
    const req = new Request("http://localhost/api/characters/batch", {
      method: "DELETE",
      body: JSON.stringify({}),
    });
    const res = await deleteCharacters(req);

    expect(res.status).toBe(400);
  });

  it("ids 包含非数字会被过滤", async () => {
    vi.mocked(db.character.deleteMany).mockResolvedValue({ count: 2 });

    const req = new Request("http://localhost/api/characters/batch", {
      method: "DELETE",
      body: JSON.stringify({ ids: [1, "abc", 3] }),
    });
    const res = await deleteCharacters(req);
    const data = await res.json();

    expect(res.status).toBe(200);
    expect(data.deleted).toBe(2);
  });
});
