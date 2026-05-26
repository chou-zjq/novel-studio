import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, act } from "@testing-library/react";
import ThemeProvider, { useTheme } from "@/components/ThemeProvider";

// 辅助组件：读取 theme context 并在 UI 中展示
function ThemeConsumer() {
  const { theme, toggleTheme } = useTheme();
  return (
    <div>
      <span data-testid="theme-value">{theme}</span>
      <button onClick={toggleTheme} data-testid="toggle-btn">
        切换
      </button>
    </div>
  );
}

describe("ThemeProvider", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("默认主题为 dark（写作工具场景）", () => {
    render(
      <ThemeProvider>
        <ThemeConsumer />
      </ThemeProvider>
    );
    expect(screen.getByTestId("theme-value").textContent).toBe("dark");
  });

  it("toggleTheme 从 dark 切换到 light", () => {
    render(
      <ThemeProvider>
        <ThemeConsumer />
      </ThemeProvider>
    );

    fireEvent.click(screen.getByTestId("toggle-btn"));
    expect(screen.getByTestId("theme-value").textContent).toBe("light");
  });

  it("toggleTheme 从 light 切换回 dark", () => {
    render(
      <ThemeProvider>
        <ThemeConsumer />
      </ThemeProvider>
    );

    const btn = screen.getByTestId("toggle-btn");
    fireEvent.click(btn); // dark → light
    fireEvent.click(btn); // light → dark
    expect(screen.getByTestId("theme-value").textContent).toBe("dark");
  });

  it("切换时更新 localStorage", () => {
    render(
      <ThemeProvider>
        <ThemeConsumer />
      </ThemeProvider>
    );

    fireEvent.click(screen.getByTestId("toggle-btn"));
    expect(localStorage.getItem("theme")).toBe("light");
  });

  it("切换时更新 document.documentElement 的 class", () => {
    render(
      <ThemeProvider>
        <ThemeConsumer />
      </ThemeProvider>
    );

    // 默认为 dark，所以应该有 .dark class
    expect(document.documentElement.classList.contains("dark")).toBe(true);

    fireEvent.click(screen.getByTestId("toggle-btn"));
    expect(document.documentElement.classList.contains("dark")).toBe(false);
  });
});
