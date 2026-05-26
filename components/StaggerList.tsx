"use client";

import { motion } from "framer-motion";
import type { ReactNode } from "react";

interface Props {
  children: ReactNode[];
  className?: string;
  /** 每个子元素之间的延迟（秒），默认 0.05 */
  staggerDelay?: number;
}

export default function StaggerList({
  children,
  className = "",
  staggerDelay = 0.05,
}: Props) {
  return (
    <div className={className}>
      {children.map((child, i) => (
        <motion.div
          key={i}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            delay: i * staggerDelay,
            duration: 0.25,
            ease: "easeOut",
          }}
        >
          {child}
        </motion.div>
      ))}
    </div>
  );
}
