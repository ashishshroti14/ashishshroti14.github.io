export interface SystemsProject {
  slug: string;
  title: string;
  shortTitle: string;
  category: string;
  date: string;
  tagline: string;
  summary: string;
  metrics: { label: string; positive?: boolean }[];
  highlights: string[];
  repoUrl: string;
  benchmarksUrl: string;
  license: string;
  benchmarkRow: {
    target: string;
    bottleneck: string;
    mechanism: string;
    delta: string;
    telemetry: string;
  };
}

export const SYSTEMS_PROJECTS: SystemsProject[] = [
  {
    slug: 'pixel7-voice',
    title: 'PixelVoice: Bare-Metal ARMv8.2-A NEON Offline Voice Dictation Engine',
    shortTitle: 'PixelVoice (ARM NEON ASR)',
    category: 'Bare-Metal Edge Inference · C++20 / ARM64',
    date: '2026-12-16',
    tagline:
      'Zero-framework C++20 + ARMv8.2-A NEON (+dotprod+fp16) streaming ASR engine and UPI/banking-safe Android Voice IME compiled into a 1.41 MB binary.',
    summary:
      'Built from scratch with zero third-party ML frameworks (no PyTorch, ONNX Runtime, TFLite, llama.cpp, or FFTW). Runs four speech architectures (Parakeet TDT 0.6B v2, Moonshine v2, Whisper, Qwen3-ASR) via custom Q4_0_K4X4 INT8 SDOT micro-kernels, zero-copy mmap .pvox weights, and a big-core-pinned work-stealing thread pool on Google Tensor G2.',
    metrics: [
      { label: '397.1 GOPS (Tensor G2 SDOT)', positive: true },
      { label: '377 MB vs 1,136 MB ONNX Runtime', positive: true },
      { label: '1.41 MB Binary · 0 ML Frameworks' },
      { label: '0 INTERNET / Accessibility Perms' },
    ],
    highlights: [
      'Custom Q4_0_K4X4 4x4 K-interleaved int4 vdotq_laneq_s32 GEMM/GEMV micro-kernel (8-way SDOT ILP, L1D-blocked) hitting 397.1 GOPS on Tensor G2 (2x Cortex-X1 + 2x Cortex-A78).',
      'Time-tiled HWC 2D conv subsampling, fused QKV, precomputed FP16 positional projections, and Local-Agreement-2 streaming cut Peak RSS 3x (377.3 MB vs. 1,136.3 MB ORT INT8) and chunk p95 6x (231–267 ms vs. 1,656 ms) across a 35-clip benchmark.',
      'Strict offline security boundary verified at build time via aapt2: only RECORD_AUDIO and VIBRATE permissions (zero INTERNET, zero AccessibilityService, zero screen overlay).',
    ],
    repoUrl: 'https://github.com/ashishshroti14/pixel7-voice',
    benchmarksUrl: 'https://github.com/ashishshroti14/pixel7-voice/blob/main/docs/benchmarks/final-report.md',
    license: 'Apache-2.0',
    benchmarkRow: {
      target: 'Google Tensor G2 (2x Cortex-X1 + 2x A78) · Parakeet TDT 0.6B v2',
      bottleneck: 'On-device ASR RAM bloat (>1 GB), streaming tail latency & offline privacy',
      mechanism: 'Zero-framework C++20 Q4_0_K4X4 ARM NEON SDOT + time-tiled conv + mmap .pvox',
      delta: '3x lower Peak RSS (377 vs 1,136 MB ORT); 6x faster chunk p95 (231–267 vs 1,656 ms)',
      telemetry: '397.1 GOPS kernel; 1.41 MB .so; 0.204–0.262 RTF; 9.44% WER (35-clip suite)',
    },
  },
];
