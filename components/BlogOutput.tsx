"use client";

import { useState } from "react";
import ReactMarkdown from "react-markdown";
import { Copy, Download, Check, FileText } from "lucide-react";

interface BlogOutputProps {
  content: string;
  wordCount: number;
}

export default function BlogOutput({ content, wordCount }: BlogOutputProps) {
  const [copied, setCopied] = useState(false);

  if (!content) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-white/30 py-20">
        <FileText className="w-12 h-12 mb-4" />
        <p className="text-sm">Your AI-generated blog will appear here</p>
        <p className="text-xs mt-2 text-white/20">
          Enter a keyword and click Generate to start the pipeline
        </p>
      </div>
    );
  }

  const handleCopy = async () => {
    await navigator.clipboard.writeText(content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const blob = new Blob([content], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "blog-output.txt";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex items-center gap-3 flex-wrap">
        <span className="px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-xs font-mono text-cyan-300">
          {wordCount.toLocaleString()} words
        </span>
        <button
          onClick={handleCopy}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-xs text-white/60 hover:text-white hover:border-white/20 transition-all"
        >
          {copied ? <Check className="w-3.5 h-3.5 text-green-400" /> : <Copy className="w-3.5 h-3.5" />}
          {copied ? "Copied!" : "Copy"}
        </button>
        <button
          onClick={handleDownload}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-xs text-white/60 hover:text-white hover:border-white/20 transition-all"
        >
          <Download className="w-3.5 h-3.5" />
          Download .txt
        </button>
      </div>

      {/* Rendered markdown */}
      <div className="prose prose-invert prose-sm max-w-none blog-content">
        <ReactMarkdown
          components={{
            h1: ({ children }) => (
              <h1 className="text-2xl font-bold text-white mt-6 mb-3 font-serif">{children}</h1>
            ),
            h2: ({ children }) => (
              <h2 className="text-xl font-semibold text-cyan-300 mt-6 mb-2 font-serif border-b border-white/5 pb-2">{children}</h2>
            ),
            h3: ({ children }) => (
              <h3 className="text-lg font-medium text-white/90 mt-4 mb-2 font-serif">{children}</h3>
            ),
            p: ({ children }) => (
              <p className="text-white/70 leading-relaxed mb-3 text-sm">{children}</p>
            ),
            ul: ({ children }) => (
              <ul className="list-disc list-inside space-y-1 text-white/60 text-sm mb-4">{children}</ul>
            ),
            ol: ({ children }) => (
              <ol className="list-decimal list-inside space-y-1 text-white/60 text-sm mb-4">{children}</ol>
            ),
            strong: ({ children }) => (
              <strong className="text-white font-semibold">{children}</strong>
            ),
            blockquote: ({ children }) => (
              <blockquote className="border-l-2 border-cyan-500/30 pl-4 italic text-white/50 my-4">{children}</blockquote>
            ),
          }}
        >
          {content}
        </ReactMarkdown>
      </div>
    </div>
  );
}
