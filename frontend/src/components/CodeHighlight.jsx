import React from "react";
import { cn } from "@/lib/utils";

const KEYWORDS =
  "def|class|return|if|elif|else|for|while|in|not|and|or|import|from|as|with|try|except|finally|lambda|break|continue|pass|yield|global|nonlocal|is|del|raise|assert|async|await|function|const|let|var|new|typeof|instanceof|void|delete|of|do|switch|case|throw|catch|extends|super|this|true|false|null|undefined|True|False|None";
const BUILTINS =
  "print|range|len|str|int|float|list|dict|set|tuple|sum|min|max|sorted|enumerate|zip|map|filter|abs|round|input|open|format|reversed|any|all|type|bool|isinstance|repr|ord|chr|divmod|pow|join|split|append|console|log|Math|JSON|Array|Object|String|Number|Boolean|Map|Set|parseInt|parseFloat";

function escapeHtml(s) {
  return (s || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

export function highlightPython(code) {
  const esc = escapeHtml(code);
  const re = new RegExp(
    "(#[^\\n]*)" +
      "|(\"\"\"[\\s\\S]*?\"\"\"|'''[\\s\\S]*?'''|\"(?:\\\\.|[^\"\\\\])*\"|'(?:\\\\.|[^'\\\\])*')" +
      "|\\b(\\d+\\.?\\d*)\\b" +
      "|\\b(" + KEYWORDS + ")\\b" +
      "|\\b(" + BUILTINS + ")\\b",
    "g"
  );
  return esc.replace(re, (m, c, s, n, k, b) => {
    if (c) return `<span class="tok-comment">${c}</span>`;
    if (s) return `<span class="tok-string">${s}</span>`;
    if (n) return `<span class="tok-number">${n}</span>`;
    if (k) return `<span class="tok-keyword">${k}</span>`;
    if (b) return `<span class="tok-builtin">${b}</span>`;
    return m;
  });
}

export function CodeBlock({ code, className, withLineNumbers = true, testId }) {
  const lines = (code || "").split("\n");
  return (
    <pre
      data-testid={testId}
      className={cn(
        "font-mono text-[12.5px] leading-[1.6] overflow-auto flint-scroll m-0",
        className
      )}
    >
      <code className="block">
        {lines.map((line, i) => (
          <div key={i} className="flex">
            {withLineNumbers && (
              <span className="select-none text-right pr-4 pl-3 text-[#57657a] w-12 shrink-0">
                {i + 1}
              </span>
            )}
            <span
              className="flex-1 whitespace-pre pr-4"
              dangerouslySetInnerHTML={{ __html: highlightPython(line) || "&nbsp;" }}
            />
          </div>
        ))}
      </code>
    </pre>
  );
}
