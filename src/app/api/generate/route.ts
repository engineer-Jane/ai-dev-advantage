import { NextResponse } from "next/server";

/** 默认 Node Runtime：部分环境下 Edge + 流式响应偶发导致客户端拿不到可读 body，表现为点击生成无反馈 */
type GenerateBody = {
  prompt?: string;
};

const encoder = new TextEncoder();

/** 模拟打字间隔（毫秒），越小越快 */
const CHAR_DELAY_MS = 10;

function delay(ms: number) {
  return new Promise<void>((resolve) => setTimeout(resolve, ms));
}

function escapeHtml(s: string) {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

const PROMPT_SLOT = "{{PROMPT}}";

function applyPrompt(template: string, prompt: string) {
  const label = escapeHtml(
    (prompt.trim() || "（未填写需求）").slice(0, 120) +
      (prompt.trim().length > 120 ? "…" : "")
  );
  return template.split(PROMPT_SLOT).join(label);
}

/**
 * 预设 Tailwind HTML 片段（iframe 内需 Tailwind CDN）
 */
const PRESET_BUTTON: string[] = [
  `<div class="min-h-[140px] flex flex-col items-center justify-center gap-4 rounded-2xl bg-gradient-to-br from-indigo-50 via-white to-cyan-50 p-8 ring-1 ring-indigo-100">
  <p class="text-xs font-medium uppercase tracking-wider text-indigo-500">需求：${PROMPT_SLOT}</p>
  <button type="button" onclick="alert('主按钮已点击')" class="group relative inline-flex items-center justify-center overflow-hidden rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-8 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 transition hover:brightness-110 active:scale-[0.98]">
    <span class="absolute inset-0 -translate-x-full bg-white/20 transition group-hover:translate-x-0 duration-500"></span>
    <span class="relative">开始使用</span>
  </button>
</div>`,

  `<div class="flex flex-wrap items-center gap-3 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
  <p class="w-full text-xs text-slate-500 mb-1">需求：${PROMPT_SLOT}</p>
  <button type="button" class="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800">主要操作</button>
  <button type="button" class="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50">次要</button>
  <button type="button" class="rounded-lg px-4 py-2 text-sm font-medium text-indigo-600 hover:bg-indigo-50">文字按钮</button>
</div>`,
];

const PRESET_CARD: string[] = [
  `<article class="max-w-md overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xl shadow-slate-200/40">
  <div class="h-24 bg-gradient-to-r from-sky-400 via-indigo-500 to-fuchsia-500"></div>
  <div class="space-y-3 p-6">
    <p class="text-xs font-medium text-slate-500">需求：${PROMPT_SLOT}</p>
    <h3 class="text-lg font-semibold text-slate-900">项目概览卡片</h3>
    <p class="text-sm leading-relaxed text-slate-600">使用渐变头图、柔和阴影与清晰层级，快速搭建仪表盘或营销落地页中的信息模块。</p>
    <div class="flex gap-2 pt-2">
      <span class="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700">Tailwind</span>
      <span class="rounded-full bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-700">响应式</span>
    </div>
  </div>
</article>`,

  `<div class="grid max-w-lg gap-4 rounded-2xl bg-slate-50 p-6 ring-1 ring-slate-200/60 sm:grid-cols-2">
  <div class="sm:col-span-2">
    <p class="text-xs text-slate-500">需求：${PROMPT_SLOT}</p>
    <h4 class="mt-1 text-base font-semibold text-slate-900">本周增长</h4>
  </div>
  <div class="rounded-xl bg-white p-4 shadow-sm ring-1 ring-slate-100">
    <p class="text-xs text-slate-500">活跃用户</p>
    <p class="mt-2 text-2xl font-bold text-slate-900">12.4k</p>
    <p class="mt-1 text-xs font-medium text-emerald-600">+8.2%</p>
  </div>
  <div class="rounded-xl bg-white p-4 shadow-sm ring-1 ring-slate-100">
    <p class="text-xs text-slate-500">转化率</p>
    <p class="mt-2 text-2xl font-bold text-slate-900">3.1%</p>
    <p class="mt-1 text-xs font-medium text-rose-600">-0.4%</p>
  </div>
</div>`,
];

const PRESET_DARK: string[] = [
  `<div class="max-w-md rounded-2xl border border-slate-700 bg-gradient-to-b from-slate-900 to-slate-950 p-6 text-slate-100 shadow-2xl">
  <p class="text-xs font-medium text-slate-400">需求：${PROMPT_SLOT}</p>
  <h3 class="mt-2 text-lg font-semibold text-white">深色模式面板</h3>
  <p class="mt-2 text-sm leading-relaxed text-slate-400">低对比边框、冷色渐变背景与柔和文字色，适合夜间工具或开发者控制台。</p>
  <div class="mt-4 flex gap-2">
    <button type="button" class="flex-1 rounded-lg bg-indigo-500 px-3 py-2 text-sm font-medium text-white hover:bg-indigo-400">确认</button>
    <button type="button" class="rounded-lg border border-slate-600 px-3 py-2 text-sm font-medium text-slate-200 hover:bg-slate-800">取消</button>
  </div>
</div>`,

  `<div class="rounded-2xl bg-slate-950 p-6 ring-1 ring-slate-800">
  <div class="flex items-start justify-between gap-3">
    <div>
      <p class="text-xs text-slate-500">需求：${PROMPT_SLOT}</p>
      <p class="mt-1 text-sm font-medium text-slate-200">夜间统计</p>
    </div>
    <span class="rounded-md bg-emerald-500/15 px-2 py-1 text-xs font-semibold text-emerald-400">Live</span>
  </div>
  <div class="mt-4 h-2 overflow-hidden rounded-full bg-slate-800">
    <div class="h-full w-2/3 rounded-full bg-gradient-to-r from-emerald-400 to-cyan-400"></div>
  </div>
  <p class="mt-2 text-xs text-slate-500">进度模拟 · Mock 流式输出</p>
</div>`,
];

const PRESET_DEFAULT: string[] = [
  `<div class="max-w-lg rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center shadow-sm">
  <p class="text-xs text-slate-500">需求：${PROMPT_SLOT}</p>
  <p class="mt-3 text-sm text-slate-600">未匹配到 <code class="rounded bg-slate-100 px-1.5 py-0.5 text-xs">button</code> / <code class="rounded bg-slate-100 px-1.5 py-0.5 text-xs">card</code> / <code class="rounded bg-slate-100 px-1.5 py-0.5 text-xs">dark mode</code> 关键词时，从综合模板中随机返回。</p>
</div>`,
];

function randomFrom<T>(items: T[]): T {
  return items[Math.floor(Math.random() * items.length)]!;
}

function collectCandidates(prompt: string): string[] {
  const p = prompt.toLowerCase();
  const out: string[] = [];

  if (p.includes("button")) out.push(...PRESET_BUTTON);
  if (p.includes("card")) out.push(...PRESET_CARD);
  if (
    p.includes("dark mode") ||
    p.includes("darkmode") ||
    p.includes("dark-mode")
  ) {
    out.push(...PRESET_DARK);
  }

  if (out.length === 0) {
    return [
      ...PRESET_DEFAULT,
      ...PRESET_BUTTON,
      ...PRESET_CARD,
      ...PRESET_DARK,
    ];
  }

  return out;
}

function pickSnippet(prompt: string): string {
  const pool = collectCandidates(prompt);
  const raw = randomFrom(pool);
  return applyPrompt(raw, prompt);
}

export async function POST(request: Request) {
  let body: GenerateBody;
  try {
    body = (await request.json()) as GenerateBody;
  } catch {
    return NextResponse.json(
      { error: "请求体须为 JSON" },
      { status: 400 }
    );
  }

  const prompt = typeof body.prompt === "string" ? body.prompt : "";
  const text = pickSnippet(prompt);

  const stream = new ReadableStream({
    async start(controller) {
      try {
        for (const char of text) {
          controller.enqueue(encoder.encode(char));
          await delay(CHAR_DELAY_MS);
        }
        controller.close();
      } catch (err) {
        controller.error(err);
      }
    },
  });

  return new Response(stream, {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}
