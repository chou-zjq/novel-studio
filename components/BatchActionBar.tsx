"use client";

import { Trash2, X } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";

interface Props {
  selectedCount: number;
  onDelete: () => void;
  onClear: () => void;
  label?: string;
}

export default function BatchActionBar({
  selectedCount,
  onDelete,
  onClear,
  label = "项",
}: Props) {
  return (
    <AnimatePresence>
      {selectedCount > 0 && (
        <motion.div
          initial={{ y: 80, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 80, opacity: 0 }}
          transition={{ type: "spring", stiffness: 400, damping: 35 }}
          className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 flex items-center gap-4 px-5 py-3 rounded-xl shadow-lg border"
          style={{
            backgroundColor: "var(--color-surface)",
            borderColor: "var(--color-border)",
            boxShadow: "0 8px 30px rgba(0,0,0,0.25)",
          }}
        >
          <span
            className="text-sm font-medium"
            style={{ color: "var(--color-text-primary)" }}
          >
            已选{" "}
            <span style={{ color: "var(--color-accent)" }}>{selectedCount}</span>{" "}
            {selectedCount > 1 ? `个${label}` : `个${label}`}
          </span>

          <button
            onClick={() => {
              if (window.confirm(`确定删除选中的 ${selectedCount} 个${label}？此操作不可撤销。`)) {
                onDelete();
              }
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors"
            style={{
              backgroundColor: "var(--color-danger)",
              color: "#ffffff",
            }}
          >
            <Trash2 size={14} />
            批量删除
          </button>

          <button
            onClick={onClear}
            className="p-1.5 rounded-lg transition-colors"
            style={{ color: "var(--color-text-muted)" }}
            title="取消选择"
          >
            <X size={16} />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
