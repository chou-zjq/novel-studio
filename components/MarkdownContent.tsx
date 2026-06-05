"use client";

import ReactMarkdown from "react-markdown";

export default function MarkdownContent({ content }: { content: string }) {
  return (
    <article
      className="max-w-none text-[17px] leading-relaxed"
      style={{ color: "var(--color-text-primary)" }}
    >
      <ReactMarkdown
        components={{
          h1: ({ children }) => <h1 className="text-2xl font-bold mt-8 mb-4">{children}</h1>,
          h2: ({ children }) => <h2 className="text-xl font-bold mt-6 mb-3">{children}</h2>,
          h3: ({ children }) => <h3 className="text-lg font-semibold mt-5 mb-2">{children}</h3>,
          p: ({ children }) => <p className="mb-5">{children}</p>,
          strong: ({ children }) => <strong style={{ fontWeight: 700 }}>{children}</strong>,
          em: ({ children }) => <em className="italic">{children}</em>,
          blockquote: ({ children }) => (
            <blockquote
              className="border-l-4 pl-4 my-4 italic"
              style={{ borderColor: "var(--color-accent)", color: "var(--color-text-secondary)" }}
            >
              {children}
            </blockquote>
          ),
          hr: () => (
            <hr
              className="my-8 border-0 text-center before:content-['· · ·'] before:text-xl"
              style={{ color: "var(--color-text-muted)" }}
            />
          ),
        }}
      >
        {content}
      </ReactMarkdown>
    </article>
  );
}
