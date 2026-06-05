/**
 * 扁平列表→树形结构的通用工具
 *
 * 用于世界观设定、评论楼层等需要邻接表转树结构的场景。
 */

export interface FlatNode {
  id: number;
  parentId: number | null;
}

export type TreeNode<T extends FlatNode> = T & {
  children: TreeNode<T>[];
};

/** 将扁平邻接表数据转换为树形结构 */
export function buildTree<T extends FlatNode>(
  flat: T[],
  extras?: Omit<TreeNode<T>, keyof FlatNode | "children">
): TreeNode<T>[] {
  const map = new Map<number, TreeNode<T>>();
  const roots: TreeNode<T>[] = [];

  for (const item of flat) {
    map.set(item.id, {
      ...item,
      ...extras,
      children: [],
    } as unknown as TreeNode<T>);
  }

  for (const item of flat) {
    const node = map.get(item.id)!;
    if (item.parentId != null && map.has(item.parentId)) {
      map.get(item.parentId)!.children.push(node);
    } else {
      roots.push(node);
    }
  }

  return roots;
}
