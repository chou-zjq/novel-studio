import { describe, it, expect, vi, afterEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import BatchActionBar from "@/components/BatchActionBar";

describe("BatchActionBar", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("selectedCount 为 0 时不渲染任何内容", () => {
    const { container } = render(
      <BatchActionBar
        selectedCount={0}
        onDelete={vi.fn()}
        onClear={vi.fn()}
      />
    );
    expect(container.innerHTML).toBe("");
  });

  it("selectedCount > 0 时显示已选数量和删除按钮", () => {
    render(
      <BatchActionBar
        selectedCount={3}
        onDelete={vi.fn()}
        onClear={vi.fn()}
        label="角色"
      />
    );
    expect(screen.getByText(/已选/)).toBeTruthy();
    expect(screen.getByText(/3/)).toBeTruthy();
    expect(screen.getByText(/批量删除/)).toBeTruthy();
  });

  it("点击批量删除 → confirm 确认 → 触发 onDelete", () => {
    vi.spyOn(window, "confirm").mockReturnValue(true);
    const onDelete = vi.fn();

    render(
      <BatchActionBar
        selectedCount={2}
        onDelete={onDelete}
        onClear={vi.fn()}
        label="章节"
      />
    );

    fireEvent.click(screen.getByText("批量删除"));
    expect(window.confirm).toHaveBeenCalled();
    expect(onDelete).toHaveBeenCalledTimes(1);
  });

  it("点击批量删除 → confirm 取消 → 不触发 onDelete", () => {
    vi.spyOn(window, "confirm").mockReturnValue(false);
    const onDelete = vi.fn();

    render(
      <BatchActionBar
        selectedCount={2}
        onDelete={onDelete}
        onClear={vi.fn()}
      />
    );

    fireEvent.click(screen.getByText("批量删除"));
    expect(onDelete).not.toHaveBeenCalled();
  });

  it("点击 X 按钮触发 onClear", () => {
    const onClear = vi.fn();

    render(
      <BatchActionBar
        selectedCount={1}
        onDelete={vi.fn()}
        onClear={onClear}
      />
    );

    // X 按钮是 title="取消选择" 的 button
    const closeBtn = screen.getByTitle("取消选择");
    fireEvent.click(closeBtn);
    expect(onClear).toHaveBeenCalledTimes(1);
  });
});
