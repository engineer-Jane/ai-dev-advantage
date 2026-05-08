"use client";

import * as React from "react";
import { Check, Copy, Loader2, Sparkles } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

/**
 * 渲染沙盒：在独立 iframe 里展示模型返回的 HTML，与主应用样式/React 树隔离。
 * 使用 srcDoc 注入完整文档，避免 sandbox 下父页面无法访问 contentDocument（此前会导致空白）。
 * sandbox 仅开 allow-scripts，便于预览里按钮 onclick 等；需联网加载 Tailwind CDN。
 */
function buildSandboxSrcDoc(fragmentHtml: string) {
  return `<!DOCTYPE html><html lang="zh-CN"><head><meta charset="utf-8"/><meta name="viewport" content="width=device-width,initial-scale=1"/><script src="https://cdn.tailwindcss.com"></script><style>*{box-sizing:border-box}body{margin:0;padding:12px;background:#fafafa;font-family:system-ui,sans-serif}</style></head><body>${fragmentHtml}</body></html>`;
}

const RenderSandbox = React.memo(function RenderSandbox({
  html,
}: {
  html: string;
}) {
  const srcDoc = React.useMemo(() => buildSandboxSrcDoc(html), [html]);

  return (
    <iframe
      srcDoc={srcDoc}
      title="AI 生成内容渲染沙盒"
      sandbox="allow-scripts"
      className="h-[280px] w-full rounded-lg border bg-muted/20"
    />
  );
});

function DemoAreaComponent({ className }: { className?: string }) {
  const [prompt, setPrompt] = React.useState(
    "生成一个带主按钮与说明文案的客户确认卡片"
  );
  const [generatedCode, setGeneratedCode] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [meta, setMeta] = React.useState<{
    model: string;
    latencyMs: number;
    language: string;
  } | null>(null);
  const [copied, setCopied] = React.useState(false);
  /** 仅在流式完成后写入，供沙盒渲染完整 HTML，避免半成品 DOM */
  const [previewHtml, setPreviewHtml] = React.useState("");
  const copyResetTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(
    null
  );

  React.useEffect(() => {
    return () => {
      if (copyResetTimerRef.current !== null) {
        clearTimeout(copyResetTimerRef.current);
      }
    };
  }, []);

  const handleGenerate = React.useCallback(async () => {
    setLoading(true);
    setError(null);
    setCopied(false);
    setGeneratedCode("");
    setPreviewHtml("");
    try {
      let res: Response;
      try {
        res = await fetch("/api/generate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ prompt }),
        });
      } catch {
        throw new Error("网络错误：无法连接到后端服务，请检查网络或稍后重试");
      }
      if (!res.ok) {
        let message = `请求失败 (${res.status} ${res.statusText})`;
        try {
          const errBody = (await res.json()) as { error?: string };
          if (errBody?.error) message = errBody.error;
        } catch {
          // ignore non-JSON error body
        }
        throw new Error(message);
      }

      const t0 = performance.now();
      let buffer = "";
      const reader = res.body?.getReader();

      if (reader) {
        const decoder = new TextDecoder();
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          setGeneratedCode(buffer);
        }
        buffer += decoder.decode();
        setGeneratedCode(buffer);
      } else {
        /** 部分浏览器 / Next dev 下流式 body 不可用，退化为一次性读取 */
        buffer = await res.text();
        setGeneratedCode(buffer);
      }

      const t1 = performance.now();
      setMeta({
        model: reader ? "mock-stream-v1" : "mock-stream-v1-fallback",
        language: "html",
        latencyMs: Math.round(t1 - t0),
      });

      if (!buffer.trim()) {
        throw new Error("响应为空");
      }
      setPreviewHtml(buffer);
    } catch (e) {
      setError(e instanceof Error ? e.message : "未知错误");
      setGeneratedCode("");
      setPreviewHtml("");
      setMeta(null);
    } finally {
      setLoading(false);
    }
  }, [prompt]);

  const handleCopy = React.useCallback(async () => {
    if (!generatedCode) return;
    try {
      await navigator.clipboard.writeText(generatedCode);
      setCopied(true);
      if (copyResetTimerRef.current !== null) {
        clearTimeout(copyResetTimerRef.current);
      }
      copyResetTimerRef.current = setTimeout(() => {
        setCopied(false);
        copyResetTimerRef.current = null;
      }, 2000);
    } catch {
      setError("复制失败：请检查浏览器权限");
    }
  }, [generatedCode]);

  return (
    <Card className={cn("w-full max-w-3xl", className)}>
      <CardHeader className="border-b">
        <div className="flex flex-wrap items-center gap-2">
          <CardTitle className="text-balance">Demo 展示区</CardTitle>
          <Badge variant="secondary" className="font-mono text-xs">
            POST /api/generate
          </Badge>
        </div>
        <CardDescription>
          输入组件需求 → 后端{" "}
          <code className="rounded bg-muted px-1">ReadableStream</code>{" "}
          较快模拟打字（约每字 10ms）→ 左侧实时出码；流结束后右侧{" "}
          <strong className="font-medium text-foreground">自动预览</strong>
          （iframe <code className="rounded bg-muted px-1">srcDoc</code> + Tailwind CDN，{" "}
          <code className="rounded bg-muted px-1">sandbox=&quot;allow-scripts&quot;</code>
          ）。
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-6 pt-6">
        <div className="space-y-2">
          <label className="text-sm font-medium" htmlFor="demo-prompt">
            组件需求
          </label>
          <Textarea
            id="demo-prompt"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            rows={4}
            placeholder="描述希望生成的 UI 或组件…"
            className="resize-y font-mono text-sm"
            disabled={loading}
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Button
            type="button"
            onClick={() => void handleGenerate()}
            disabled={loading}
            className="gap-2"
          >
            {loading ? (
              <Loader2 className="size-4 animate-spin" aria-hidden />
            ) : (
              <Sparkles className="size-4" aria-hidden />
            )}
            {loading ? "生成中…" : "生成"}
          </Button>
          {meta ? (
            <span className="text-xs text-muted-foreground">
              {meta.model} · {meta.latencyMs}ms · {meta.language}
            </span>
          ) : null}
        </div>

        <Separator />

        {error ? (
          <p className="text-sm text-destructive" role="alert">
            {error}
          </p>
        ) : null}

        <div className="grid min-w-0 gap-6 md:grid-cols-2 md:gap-8 md:divide-x md:divide-border/60">
          <div className="min-w-0 space-y-2 md:pr-6">
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-medium">代码预览</span>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="h-8 gap-1.5"
                disabled={!generatedCode || loading}
                onClick={() => void handleCopy()}
              >
                {copied ? (
                  <Check className="size-3.5" aria-hidden />
                ) : (
                  <Copy className="size-3.5" aria-hidden />
                )}
                {copied ? "已复制" : "一键复制"}
              </Button>
            </div>
            <ScrollArea className="h-[280px] rounded-lg border bg-muted/30">
              <pre className="p-3 font-mono text-xs leading-relaxed whitespace-pre-wrap break-words">
                {generatedCode || "// 点击「生成」后，此处展示接口返回的代码字符串"}
              </pre>
            </ScrollArea>
          </div>

          <div className="min-w-0 space-y-2 md:pl-6">
            <div>
              <span className="text-sm font-medium">渲染沙盒</span>
              <p className="mt-1 text-xs text-muted-foreground leading-relaxed">
                在隔离的 iframe 中渲染生成结果，样式与脚本不影响主页；生成结束后自动载入，可点击预览区按钮验证交互。
              </p>
            </div>
            {loading ? (
              <div className="flex h-[280px] flex-col items-center justify-center gap-3 rounded-lg border border-dashed bg-muted/20 text-center">
                <Loader2
                  className="size-8 animate-spin text-muted-foreground"
                  aria-hidden
                />
                <p className="max-w-[220px] text-xs leading-relaxed text-muted-foreground">
                  正在流式接收代码… 传输完成后将自动渲染并可交互预览
                </p>
              </div>
            ) : previewHtml ? (
              <RenderSandbox html={previewHtml} />
            ) : (
              <div className="flex h-[280px] items-center justify-center rounded-lg border border-dashed text-center text-xs text-muted-foreground">
                点击「生成」后，代码传完将在此自动预览
              </div>
            )}
          </div>
        </div>
      </CardContent>

      <CardFooter className="text-xs text-muted-foreground">
        说明：左侧为原始 HTML 字符串；右侧沙盒通过 iframe <code className="rounded bg-muted px-0.5">srcDoc</code>{" "}
        展示同款片段并加载 Tailwind CDN。请勿对不可信来源的 HTML 直接注入。
      </CardFooter>
    </Card>
  );
}

DemoAreaComponent.displayName = "DemoArea";

export const DemoArea = React.memo(DemoAreaComponent);
