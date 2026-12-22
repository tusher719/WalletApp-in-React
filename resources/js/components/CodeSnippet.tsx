import React, { useState } from 'react';
import { Check, Copy } from 'lucide-react';

interface CodeSnippetProps {
    code: string;
    language?: string;
    title?: string;
    className?: string;
}

export default function CodeSnippet({ code, language = 'bash', title, className = '' }: CodeSnippetProps) {
    const [copied, setCopied] = useState(false);

    const handleCopy = async () => {
        try {
            await navigator.clipboard.writeText(code);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch {
            // Fallback for older browsers
            const textarea = document.createElement('textarea');
            textarea.value = code;
            document.body.appendChild(textarea);
            textarea.select();
            document.execCommand('copy');
            document.body.removeChild(textarea);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        }
    };

    return (
        <div className={`overflow-hidden rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-900 text-neutral-100 ${className}`}>
            <div className="flex items-center justify-between border-b border-neutral-800 bg-neutral-950 px-4 py-2 text-xs">
                <span className="font-mono text-neutral-400">{title || language}</span>
                <button
                    type="button"
                    onClick={handleCopy}
                    className="flex items-center gap-1.5 rounded-md px-2 py-1 text-xs text-neutral-400 hover:bg-neutral-800 hover:text-white transition-all active:scale-95"
                    aria-label="Copy code to clipboard"
                >
                    {copied ? (
                        <>
                            <Check className="h-3.5 w-3.5 text-emerald-400" />
                            <span className="text-emerald-400 font-medium">Copied!</span>
                        </>
                    ) : (
                        <>
                            <Copy className="h-3.5 w-3.5" />
                            <span>Copy</span>
                        </>
                    )}
                </button>
            </div>
            <pre className="overflow-x-auto p-4 text-xs font-mono leading-relaxed text-neutral-200">
                <code>{code}</code>
            </pre>
        </div>
    );
}
