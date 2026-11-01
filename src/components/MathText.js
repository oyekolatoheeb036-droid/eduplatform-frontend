import React from 'react';
import ReactMarkdown from 'react-markdown';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import 'katex/dist/katex.min.css';

// Shows text that contains $...$ math. Paragraphs are shown inline
// so it can sit inside table cells and headings.
export default function MathText({ children }) {
  return (
    <ReactMarkdown
      remarkPlugins={[remarkMath]}
      rehypePlugins={[rehypeKatex]}
      components={{ p: ({ children: c }) => <span>{c}</span> }}
    >
      {children || ''}
    </ReactMarkdown>
  );
}