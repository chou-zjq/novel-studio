import { describe, it, expect } from "vitest";

// buildTree 是 WorldTreeView 内部函数，这里复制一份用于测试
// 生产代码中可考虑导出该函数，但目前保持组件内聚性
interface FlatSetting {
  id: number;
  name: string;
  description: string | null;
  parentId: number | null;
}

interface TreeNode {
  id: number;
  name: string;
  description: string | null;
  children: TreeNode[];
}

function buildTree(flat: FlatSetting[]): TreeNode[] {
  const map = new Map<number, TreeNode>();
  const roots: TreeNode[] = [];

  for (const s of flat) {
    map.set(s.id, { id: s.id, name: s.name, description: s.description, children: [] });
  }
  for (const s of flat) {
    const node = map.get(s.id)!;
    if (s.parentId && map.has(s.parentId)) {
      map.get(s.parentId)!.children.push(node);
    } else {
      roots.push(node);
    }
  }
  return roots;
}

describe("buildTree — 世界观邻接表转树形结构", () => {
  it("空数组返回空数组", () => {
    expect(buildTree([])).toEqual([]);
  });

  it("单个根节点", () => {
    const flat: FlatSetting[] = [
      { id: 1, name: "大陆", description: null, parentId: null },
    ];
    const tree = buildTree(flat);
    expect(tree).toHaveLength(1);
    expect(tree[0].name).toBe("大陆");
    expect(tree[0].children).toEqual([]);
  });

  it("两层树结构：根 → 子节点", () => {
    const flat: FlatSetting[] = [
      { id: 1, name: "大陆", description: null, parentId: null },
      { id: 2, name: "东方王国", description: null, parentId: 1 },
      { id: 3, name: "西方帝国", description: null, parentId: 1 },
    ];
    const tree = buildTree(flat);
    expect(tree).toHaveLength(1);
    expect(tree[0].children).toHaveLength(2);
    expect(tree[0].children[0].name).toBe("东方王国");
    expect(tree[0].children[1].name).toBe("西方帝国");
  });

  it("三层嵌套结构", () => {
    const flat: FlatSetting[] = [
      { id: 1, name: "大陆", description: null, parentId: null },
      { id: 2, name: "王国", description: null, parentId: 1 },
      { id: 3, name: "城市", description: null, parentId: 2 },
    ];
    const tree = buildTree(flat);
    expect(tree[0].children[0].children[0].name).toBe("城市");
  });

  it("多个根节点", () => {
    const flat: FlatSetting[] = [
      { id: 1, name: "种族", description: null, parentId: null },
      { id: 2, name: "地理", description: null, parentId: null },
    ];
    const tree = buildTree(flat);
    expect(tree).toHaveLength(2);
  });

  it("孤儿节点（parentId 指向不存在的父节点）视为根节点", () => {
    const flat: FlatSetting[] = [
      { id: 1, name: "孤儿", description: null, parentId: 999 },
    ];
    const tree = buildTree(flat);
    expect(tree).toHaveLength(1);
    expect(tree[0].name).toBe("孤儿");
  });
});
