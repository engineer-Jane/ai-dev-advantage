import { DemoArea } from "@/components/demo-area";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const stack = [
  "Next.js 14",
  "App Router",
  "TypeScript",
  "Tailwind CSS",
  "shadcn/ui",
] as const;

export default function Home() {
  return (
    <div
      className={cn(
        "relative min-h-screen overflow-hidden bg-slate-950 font-sans antialiased text-foreground"
      )}
    >
      {/* 环境光与渐变 */}
      <div
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_90%_55%_at_50%_-15%,rgba(99,102,241,0.28),transparent_55%)]"
        aria-hidden
      />
      <div
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_70%_45%_at_100%_40%,rgba(56,189,248,0.12),transparent_50%)]"
        aria-hidden
      />
      <div
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_55%_35%_at_0%_70%,rgba(167,139,250,0.1),transparent_45%)]"
        aria-hidden
      />
      {/* 细腻网格 */}
      <div
        className="pointer-events-none fixed inset-0 bg-[linear-gradient(rgba(255,255,255,0.035)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.035)_1px,transparent_1px)] bg-[size:56px_56px] [mask-image:radial-gradient(ellipse_at_center,black_22%,transparent_72%)]"
        aria-hidden
      />

      <div className="relative mx-auto flex min-h-screen max-w-5xl flex-col px-4 pb-16 pt-12 sm:px-6 lg:px-8 lg:pt-16">
        {/* 顶部标题区 */}
        <header className="mx-auto max-w-3xl text-center">
          <div className="mb-8 flex flex-wrap justify-center gap-2">
            {stack.map((label) => (
              <Badge
                key={label}
                variant="outline"
                className="border-white/15 bg-white/[0.06] text-muted-foreground backdrop-blur-sm transition-transform duration-300 ease-out hover:scale-[1.03] hover:border-white/25 hover:bg-white/[0.1]"
              >
                {label}
              </Badge>
            ))}
          </div>

          <div className="relative">
            <div
              className="pointer-events-none absolute -inset-10 blur-3xl opacity-60"
              aria-hidden
            >
              <div className="mx-auto h-32 max-w-md rounded-full bg-gradient-to-r from-indigo-500/40 via-violet-500/30 to-cyan-400/25" />
            </div>

            <h1 className="relative bg-gradient-to-br from-white via-white to-white/65 bg-clip-text text-balance text-4xl font-semibold tracking-tight text-transparent sm:text-5xl md:text-6xl">
              AI Component Forge
            </h1>
          </div>

          <p className="relative mx-auto mt-5 max-w-xl text-pretty text-base leading-relaxed text-muted-foreground sm:text-lg">
            面向{" "}
            <span className="text-foreground/90">AI 辅助前端开发</span>
            的高效闭环：自然语言描述需求 → 流式「打字」生成代码 → 即时预览与隔离沙盒渲染，贴近真实产品工作流。
          </p>
        </header>

        {/* 正中：Demo 卡片 */}
        <main className="flex flex-1 flex-col items-center justify-center py-14 lg:py-20">
          <div className="group relative w-full max-w-3xl transition-transform duration-300 ease-out will-change-transform hover:scale-[1.01]">
            {/* 柔和外发光 */}
            <div
              className="pointer-events-none absolute -inset-[1px] rounded-2xl bg-gradient-to-b from-white/18 via-white/5 to-transparent opacity-70 blur-md transition-opacity duration-300 group-hover:opacity-90"
              aria-hidden
            />
            <div
              className={cn(
                "relative overflow-hidden rounded-2xl",
                "bg-card/85 backdrop-blur-xl",
                "ring-1 ring-white/10",
                "shadow-[0_0_0_1px_rgba(255,255,255,0.06),0_24px_80px_-12px_rgba(0,0,0,0.65),0_0_120px_-20px_rgba(99,102,241,0.35)]"
              )}
            >
              <DemoArea className="max-w-none border-0 bg-transparent shadow-none ring-0" />
            </div>
          </div>

          <p className="mt-10 max-w-md text-center text-xs leading-relaxed text-muted-foreground/80">
            悬停主卡片可感受轻微放大；接口为本地 Mock 流式输出，可替换为真实模型而不改动页面结构。
          </p>
        </main>
      </div>
    </div>
  );
}
