import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { Copy, Check } from 'lucide-react';
import { useState } from 'react';

function CopyButton({ code }) {
  const [copied, setCopied] = useState(false);
  const copy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  return (
    <button onClick={copy} className="absolute top-2 right-2 p-1.5 rounded-lg bg-white/8 hover:bg-white/12 transition-colors">
      {copied ? <Check size={13} className="text-mint" /> : <Copy size={13} className="text-muted" />}
    </button>
  );
}

export default function StreamingText({ content, isStreaming = false, className = '' }) {
  return (
    <div className={`markdown-content ${isStreaming ? 'streaming-cursor' : ''} ${className}`}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          code({ node, inline, className, children, ...props }) {
            const match = /language-(\w+)/.exec(className || '');
            const code = String(children).replace(/\n$/, '');
            if (!inline && match) {
              return (
                <div className="relative group my-3">
                  <SyntaxHighlighter
                    style={oneDark}
                    language={match[1]}
                    PreTag="div"
                    customStyle={{
                      background: 'rgba(0,0,0,0.5)',
                      border: '1px solid rgba(255,255,255,0.08)',
                      borderRadius: '10px',
                      fontSize: '0.82rem',
                      fontFamily: 'JetBrains Mono, monospace',
                      margin: 0,
                    }}
                    {...props}
                  >
                    {code}
                  </SyntaxHighlighter>
                  <CopyButton code={code} />
                </div>
              );
            }
            return <code className={className} {...props}>{children}</code>;
          },
        }}
      >
        {content || ''}
      </ReactMarkdown>
    </div>
  );
}
