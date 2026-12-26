export interface TableData {
  headers: string[];
  rows: string[][];
  caption?: string;
}

export interface FigureItem {
  src: string;
  alt: string;
  caption: string;
}

export type NoteDomain =
  | 'safety'
  | 'reasoning-moe'
  | 'diffusion-multimodal'
  | 'inference-systems';

export const NOTE_DOMAINS: { id: 'all' | NoteDomain; label: string }[] = [
  { id: 'all', label: 'All Studies' },
  { id: 'safety', label: 'Safety & Auditing' },
  { id: 'reasoning-moe', label: 'MoE & Reasoning' },
  { id: 'diffusion-multimodal', label: 'Diffusion & Multimodal' },
  { id: 'inference-systems', label: 'Inference & Quantization' },
];

export interface ResearchNote {
  number: string;
  slug: string;
  domain: NoteDomain;
  featured?: boolean;
  title: string;
  shortTitle: string;
  subtitle: string;
  category: string;
  date: string;
  models: string[];
  compute: string;
  license: string;
  summary: string;
  abstract: string;
  scopeCaveat: string;
  heroFigure: FigureItem;
  heroVideo?: {
    src: string;
    caption: string;
  };
  hasFoleyWidget?: boolean;
  metrics: { label: string; positive?: boolean }[];
  repoUrl: string;
  reportUrl: string;
  resultsUrl: string;
  hfUrl?: string;
  hfLabel?: string;
  spaceUrl?: string;
  pipPackage?: string;
  findings: { heading: string; bullets: string[] }[];
  resultsTable: TableData;
  figures: FigureItem[];
  limitations: string[];
  reproTitle: string;
  reproCode: string;
  bibtex: string;
  // For /benchmarks unified matrix
  benchmarkRow: {
    architecture: string;
    bottleneck: string;
    mechanism: string;
    delta: string;
    telemetry: string;
  };
}

export const RESEARCH_NOTES: ResearchNote[] = [
  {
    number: '01',
    slug: 'latent-saccades',
    domain: 'inference-systems',
    title: 'Latent Saccades: Localized Visual Loops & Training-Free KV Compression in Looped VLMs',
    shortTitle: 'Latent Saccades in Looped VLMs',
    subtitle:
      'Prompt-ordered internal visual scanpaths in Inkling-2-Mini and TML-d24-varloop route through just two global layers (L11, L17), enabling 83%–100% extra-pass visual KV elimination.',
    category: 'Mechanistic Systems · Vision',
    date: '2026-11-27',
    models: ['thinkingmachines/Inkling-2-Mini', 'thinkingmachines/TML-d24-varloop-research'],
    compute: 'NVIDIA H100 (11 self-contained Modal scripts)',
    license: 'Apache-2.0',
    summary:
      'Isolates prompt-programmed internal visual scanpaths in looped VLMs to two global attention layers (L11 & L17, 90-pt causal cliff) and translates the circuit into drop-in training-free KV compression (-39.2% to -65.4% physical H100 KV RAM).',
    abstract:
      'Do looped vision-language models (Inkling-2-Mini and TML-d24-varloop) encode an image once and reason purely in text? Across controlled multi-glance grids (N=40), real COCO Val2017 photos (N=60), full Chain-of-Thought evaluation (N=180), and k=5 depth sweeps (N=200), we show they execute prompt-ordered silent visual attention shifts ("latent saccades") almost exclusively through two global attention layers (L11 & L17). Exploiting this structural bottleneck via static_retina.py eliminates 83.3%–100.0% of extra-pass visual KV cache with zero training.',
    scopeCaveat:
      'Accuracy preservation depends on matching the compression regime to generation length: GlobalOnly (-83.3% extra-pass visual KV) holds under 100+ token CoT (72.8% vs. 74.4%, -1.6 pp), whereas static Pass-1 spatial pruning (GlobalSaccade-30) degrades on long CoT because gaze shifts dynamically across reasoning steps. Eager HF PyTorch decode remains kernel-launch bound (~10.4s across B=1..8); the immediate hardware gain is expanded concurrent batch capacity and multi-image context until fused into vLLM/SGLang.',
    heroFigure: {
      src: '/figures/saccades_fig1.png',
      alt: 'Prompt-programmed mirror saccades across looped passes in Layer 17',
      caption:
        'Figure 1 — Mirror-image prompt-order saccade reversal (Exp 2B): swapping "red then blue" vs. "blue then red" on identical pixels flips Layer 17 silent loop attention across Pass 2 and Pass 3 with 99% symmetry.',
    },
    metrics: [
      { label: 'H100 KV RAM: -39.2% to -65.4%', positive: true },
      { label: '90-pt Causal Cliff (L11 + L17)' },
      { label: 'Full CoT N=180: 72.8% vs 74.4%' },
    ],
    repoUrl: 'https://github.com/ashishshroti14/latent-saccades',
    reportUrl: 'https://github.com/ashishshroti14/latent-saccades/blob/main/REPORT.md',
    resultsUrl: 'https://github.com/ashishshroti14/latent-saccades/tree/main/results',
    findings: [
      {
        heading: 'Causal Localization & Negative Controls',
        bullets: [
          '99% mirror-image prompt-order reversal (N=40 grids + N=60 COCO Val2017): swapping two prompt words on identical pixels flips Layer 17 scanpaths (Red 6.43x Pass 2 -> Blue 3.91x Pass 3 mirrors to Blue 6.20x -> Red 4.44x). Replicated on production Inkling-2-Mini (64.9% image attention mass in L11/L17).',
          'Global (L11+L17) vs. Sliding (10 layers) 90-point cliff: blindfolding all 10 sliding-window core layers on Passes 2+ drops accuracy by -0.41 pp (71.7% vs. 72.1%), whereas blindfolding only L11 & L17 crashes Multi-Glance Grids from 96.7% to 6.7%.',
          'Full Chain-of-Thought does not rescue blindfolded loops (N=180 real-image CoT on Inkling-2-Mini): blindfolding Loops 2+ crashes CoT accuracy from 74.4% to 30.6% (-43.9 pp, McNemar p = 5.3e-21), while GlobalOnly (-83.3% extra-pass visual KV) retains 72.8% (-1.6 pp, McNemar p = 0.581).',
          'Airtight negative results: strictly isolated Alternating Peek collapses to chance (7.5%–10.0%; zero_k = 0.0%), indicating loops operate as a visual pointer/key-reindexing controller rather than a lossless scratchpad. Group-16 FP4 photocopy-noise accumulation is also falsified (KL = 0.0038 flat across k=2..6).',
        ],
      },
      {
        heading: 'H100 Physical KV-Cache Reduction',
        bullets: [
          'At k=5 on TML-d24-varloop (N=200), GlobalOnly + StaticRetina (-100% extra-pass visual KV) scores 59.0% vs. 61.0% vanilla (-2.0 pp delta, McNemar p = 0.608), outperforming naive blindfolding (18.0%) by +41.0 pp at the exact same zero-byte extra-pass visual KV budget.',
          'Measured H100 physical KV tensors shrink by -39.2% (963 MB -> 585 MB at B=8, k=3), -52.3% (722 MB -> 345 MB at B=4, k=5), and -65.4% on 4x896px multi-image inputs at k=5.',
        ],
      },
    ],
    resultsTable: {
      headers: ['Intervention / Regime', 'Model & Sample Size', 'Extra-Pass Visual KV', 'Accuracy', 'Delta vs. Vanilla'],
      rows: [
        ['Vanilla Baseline (CoT)', 'Inkling-2-Mini (N=180)', '100% (baseline)', '74.4%', '—'],
        ['Blindfold Loops 2+ (Control)', 'Inkling-2-Mini (N=180)', '0%', '30.6%', '-43.9 pp (p = 5.3e-21)'],
        ['GlobalOnly (L11+L17 kept)', 'Inkling-2-Mini (N=180)', '16.7% (-83.3%)', '72.8%', '-1.6 pp (p = 0.581)'],
        ['GlobalSaccade-30 (Long CoT — Failure Mode)', 'Inkling-2-Mini (N=180)', '5.0% (-95.0%)', '43.3%', '-31.1 pp (stale mask)'],
        ['Vanilla Baseline (k=5)', 'TML-d24-varloop (N=200)', '100% (baseline)', '61.0%', '—'],
        ['Naive Blindfold (k=5 Control)', 'TML-d24-varloop (N=200)', '0%', '18.0%', '-43.0 pp'],
        ['GlobalOnly + StaticRetina (k=5)', 'TML-d24-varloop (N=200)', '0% (-100%)', '59.0%', '-2.0 pp (p = 0.608)'],
      ],
      caption: 'All per-sample ok_vec arrays are archived in results/ for exact McNemar and bootstrap CI verification.',
    },
    figures: [
      {
        src: '/figures/saccades_fig2.png',
        alt: 'Causal blindfolding and Chain-of-Thought evaluation results',
        caption: 'Figure 2 — Causal blindfolding across sliding vs. global layers and N=180 Full CoT evaluation.',
      },
      {
        src: '/figures/saccades_fig4.png',
        alt: 'Visual KV compression Pareto frontier',
        caption: 'Figure 3 — Accuracy vs. extra-pass visual KV compression Pareto frontier across direct VQA and CoT.',
      },
      {
        src: '/figures/saccades_fig5.png',
        alt: 'COCO Val2017 replication, CoT N=180, and H100 physical KV tensor measurements',
        caption: 'Figure 4 — Real COCO Val2017 replication, 100% extra-pass KV elimination at k=5, and physical H100 KV memory measurements.',
      },
    ],
    limitations: [
      'Non-significant McNemar p-values (p = 0.581 on N=180; p = 0.608 on N=200) are paired with point deltas (-1.6 pp and -2.0 pp); wider equivalence bounds on N>=1,000 benchmarks are part of the next validation pass.',
      'Static Pass-1 token pruning (GlobalSaccade-30) fails on multi-step Chain-of-Thought (43.3% vs. 74.4%) because a frozen prefill mask goes stale as gaze moves across reasoning steps. Use GlobalOnly (-83.3% KV) for CoT and GlobalSaccade-30 only for short direct VQA.',
      'Current drop-in wrapper uses eager PyTorch hooks; converting the -39% to -65% KV-RAM reduction into wall-clock decode speedup requires PagedAttention / FlashInfer integration inside vLLM or SGLang.',
    ],
    reproTitle: 'Drop-In Context Manager (static_retina.py)',
    reproCode: `from static_retina import global_only_visual_loops, static_retina_kv_sharing

# Recommended for multi-token CoT (-83.3% extra-pass visual KV):
with global_only_visual_loops(model, img_positions=img_pos):
    out = model.generate(**inputs, max_new_tokens=180)

# Maximum KV savings at k=5 (-100% extra-pass visual KV; -39% to -65% total H100 KV RAM):
with static_retina_kv_sharing(model, img_positions=img_pos, global_only=True):
    out = model.generate(**inputs, max_new_tokens=16)`,
    bibtex: `@misc{shroti2026latentsaccades,
  author = {Ashish Kumar Shroti},
  title  = {Latent Saccades: Localized Visual Loops and Training-Free KV Compression in Looped VLMs},
  year   = {2026},
  howpublished = {\\url{https://github.com/ashishshroti14/latent-saccades}}
}`,
    benchmarkRow: {
      architecture: 'Inkling-2-Mini / TML-d24-varloop (Looped VLM)',
      bottleneck: 'Repeated extra-pass visual KV-cache HBM bloat',
      mechanism: 'GlobalOnly (L11+L17) + StaticRetina KV sharing (zero-training)',
      delta: '72.8% vs 74.4% CoT (N=180); 59.0% vs 61.0% k=5 (N=200)',
      telemetry: '-39.2% to -65.4% physical H100 KV RAM (963->585 MB @ B=8, k=3)',
    },
  },
  {
    number: '02',
    slug: 'weight-surgeon',
    domain: 'inference-systems',
    title: 'Weight Surgeon: Zero-Gradient Termination Repair & the Hybrid DeltaNet L26 Quantization Trap',
    shortTitle: 'Weight Surgeon & Hybrid DeltaNet L26',
    subtitle:
      'Modifying 0.0056%–0.0154% of mlp.down_proj columns across Qwen3.5 (0.8B–9B) cures quantization-induced <think> loop collapse across 32 vLLM precision cells and uncovers a linear-attention failure mode.',
    category: 'Inference & Quantization · Qwen 3.5',
    date: '2026-11-25',
    models: ['Qwen3.5-0.8B', 'Qwen3.5-2B', 'Qwen3.5-4B', 'Qwen3.5-9B'],
    compute: '32 controlled vLLM cells (BF16 / FP8 / NF4 / W4A16-RTN on Modal)',
    license: 'Apache-2.0',
    summary:
      'Extends zero-gradient Weight-Space Programming across 4 hybrid Gated-DeltaNet + Full-Attention Qwen 3.5 scales, rescues W4A16-RTN GSM8K collapse (47.0% -> 84.7% on 9B) with zero runtime kernel overhead, and isolates the Hybrid DeltaNet L26 quantization trap.',
    abstract:
      'Inspired by Takehi et al. (MIT CSAIL, Nov 2026), we extend zero-gradient Weight-Space Programming (WSP) — editing 64 SwiGLU mlp.down_proj columns in 2–3 layers (0.0056%–0.0154% of weights, zero backprop/SFT/RL) — across all four dense Qwen 3.5 scales (0.8B, 2B, 4B, 9B). Under official Qwen thinking sampling and a 32-cell vLLM quantization matrix (BF16, FP8, NF4, W4A16-RTN), Full-Attention WSP repairs quantization-induced infinite <think> loop collapse with zero runtime overhead, while revealing an architectural design law: placing surgical edits inside a Gated-DeltaNet linear-attention layer (4B L26) degrades 4-bit RTN stability.',
    scopeCaveat:
      'The +37.7 pp GSM8K recovery under W4A16-RTN (47.0% -> 84.7% on 9B) is specifically surgical repair of quantization-induced </think> termination failure (preventing degenerate loops that exhaust max_tokens), not new mathematical capability creation. A -3.65 pp HumanEval trade-off on 9B (90.9% -> 87.2%) is explicitly disclosed; direct comparisons against inference-time logit bias and AWQ/GPTQ calibration baselines are queued for v2.',
    heroFigure: {
      src: '/figures/surgeon_quant4.png',
      alt: '32-cell quantization integrity audit across Qwen3.5 0.8B, 2B, 4B, and 9B',
      caption:
        'Figure 1 — 32-cell vLLM quantization integrity audit (BF16, FP8, NF4 4-bit, W4A16-RTN 4-bit) on GSM8K (n=300) and MATH-500 (n=200), contrasting Full-Attention WSP stability (0.8B/2B/9B) with the 4B DeltaNet L26 regression.',
    },
    metrics: [
      { label: '0.0056% Params Edited (0% Runtime Overhead)', positive: true },
      { label: '9B W4A16-RTN GSM8K: 47.0% -> 84.7%', positive: true },
      { label: 'DeltaNet L26 Architectural Law' },
    ],
    repoUrl: 'https://github.com/ashishshroti14/weight-surgeon',
    reportUrl: 'https://github.com/ashishshroti14/weight-surgeon/blob/main/reports/QUANTIZATION_AUDIT.md',
    resultsUrl: 'https://github.com/ashishshroti14/weight-surgeon/tree/main/results',
    hfUrl: 'https://huggingface.co/ashishshroti14/Qwen3.5-9B-WSP',
    hfLabel: 'HF Checkpoints (0.8B–9B)',
    findings: [
      {
        heading: 'Official Sampling & Out-of-Distribution Verification',
        bullets: [
          'Evaluated under official Qwen thinking sampling (temp=0.6, top_p=0.95, top_k=20, max_tokens=8192): Qwen3.5-9B-WSP improves MATH-500 from 67.2% -> 81.6% (+14.4 pp, 1.75x fewer tokens), AIME 24+25 (n=60) from 8.3% -> 38.3% (4.6x), GPQA Diamond (n=198) from 45.5% -> 49.5%, and MMLU-Pro Thinking (n=500) from 62.1% -> 67.6%.',
          'Non-thinking dormancy holds: MMLU-Pro non-thinking remains untouched (32.4% -> 33.8%; 477 vs. 476 avg tokens), confirming edits stay dormant outside reasoning loops.',
          'Explicit coding trade-off disclosed: HumanEval (n=164) shifts 90.9% -> 87.2% (-3.65 pp) on 9B while improving 53.7% -> 56.7% (+3.05 pp, 1.45x faster) on 2B.',
        ],
      },
      {
        heading: '32-Cell Quantization Audit & the Hybrid DeltaNet L26 Trap',
        bullets: [
          'Because WSP modifies weights statically before export, edited checkpoints run on stock vLLM FP8/NF4/W4A16-RTN kernels with zero mixed-precision exceptions and zero runtime overhead.',
          '9B GSM8K (n=300): BF16 72.7% -> 90.3% (+17.7) | FP8 69.7% -> 91.0% (+21.3) | NF4 58.0% -> 88.0% (+30.0) | W4A16-RTN 47.0% -> 84.7% (+37.7 pp, 2.0x fewer tokens).',
          'Small-scale W4A16-RTN rescue: 2B Base collapses to 3.3% GSM8K / 1.5% MATH-500 while 2B-WSP holds 40.0% / 30.0%; 0.8B Base collapses to 4.7% GSM8K while 0.8B-WSP holds 32.7% with 99.7% </think> closure.',
          'Architectural Discovery (DeltaNet L26 Trap): 4B-WSP was the sole scale with an edit placed in a Gated-DeltaNet linear-attention layer (L26 alongside Full-Attention [23, 27]). It still beat Base on MATH-500 (+12 to +21.5 pp), but regressed -12.7 pp on 4-bit RTN GSM8K due to post-</think> repetition — yielding a clean design rule: restrict zero-gradient surgical edits strictly to Full-Attention layers for 4-bit deployment.',
        ],
      },
    ],
    resultsTable: {
      headers: ['Benchmark / Precision Cell', '9B Base -> 9B-WSP', '2B Base -> 2B-WSP', 'Notes'],
      rows: [
        ['MATH-500 (Official Sampling)', '67.2% -> 81.6% (+14.4)', '42.4% -> 71.6% (+29.2)', '1.75x–1.87x fewer tokens'],
        ['AIME 2024 + 2025 (n=60)', '8.3% -> 38.3% (4.6x)', '0.0% -> 16.7% (10/60)', 'Thinking termination recovery'],
        ['GPQA Diamond (n=198)', '45.5% -> 49.5% (+4.0)', '18.7% -> 28.3% (+9.6)', 'OOD reasoning check'],
        ['MMLU-Pro Non-Thinking (Dormancy)', '32.4% -> 33.8%', '22.1% -> 23.3%', '477 vs 476 tok (dormant)'],
        ['HumanEval (n=164 — Trade-off)', '90.9% -> 87.2% (-3.65)', '53.7% -> 56.7% (+3.05)', '9B regression disclosed'],
        ['GSM8K W4A16-RTN 4-bit (n=300)', '47.0% -> 84.7% (+37.7)', '3.3% -> 40.0% (+36.7)', 'Stock vLLM 4-bit, 0% overhead'],
        ['GSM8K NF4 4-bit (n=300)', '58.0% -> 88.0% (+30.0)', '—', 'Full 32-cell matrix in repo'],
      ],
      caption: 'All 4 checkpoints (0.8B, 2B, 4B, 9B) and verified raw JSON evaluation outputs are publicly released.',
    },
    figures: [
      {
        src: '/figures/surgeon_circuit.png',
        alt: 'Zero-gradient Weight-Space Programming circuit diagram across hybrid Qwen 3.5 layers',
        caption: 'Figure 2 — Contrastive SwiGLU mlp.down_proj column localization across hybrid Gated-DeltaNet and Full-Attention layers.',
      },
    ],
    limitations: [
      'Mechanism scope: WSP repairs reasoning-loop termination collapse rather than adding new mathematical knowledge; gains are largest where base or 4-bit checkpoints truncate mid-thought.',
      '9B HumanEval drops -3.65 pp (90.9% -> 87.2%), showing that even 0.0056% parameter edits can nudge coding-task calibration and require task-specific verification.',
      'Next engineering benchmark needed: head-to-head comparison against AWQ/GPTQ calibration and trivial inference-time </think> logit biasing on decode tok/s and perplexity.',
    ],
    reproTitle: 'Published Checkpoints & Verification Scripts',
    reproCode: `# Clone and inspect winning patch specs + 32-cell quantization audit
git clone https://github.com/ashishshroti14/weight-surgeon.git
cd weight-surgeon

# Run zero-gradient diagnosis & surgery (supports Qwen3.5 0.8B / 2B / 4B / 9B)
python wsp_surgery.py --model Qwen/Qwen3.5-9B --layers 23 27

# Published Apache-2.0 checkpoints on Hugging Face:
# ashishshroti14/Qwen3.5-9B-WSP  (0.0056% edited, Full-Attn [23, 27])
# ashishshroti14/Qwen3.5-4B-WSP  (0.0108% edited, incl. DeltaNet L26)
# ashishshroti14/Qwen3.5-2B-WSP  (0.0118% edited, Full-Attn [15, 19])
# ashishshroti14/Qwen3.5-0.8B-WSP`,
    bibtex: `@misc{shroti2026weightsurgeon,
  author = {Ashish Kumar Shroti},
  title  = {Weight Surgeon: Zero-Gradient Surgical Weight Editing and 4-Bit Quantization Stability in Hybrid Qwen 3.5 Models},
  year   = {2026},
  howpublished = {\\url{https://github.com/ashishshroti14/weight-surgeon}}
}`,
    benchmarkRow: {
      architecture: 'Qwen3.5 0.8B / 2B / 4B / 9B (Hybrid DeltaNet + Full-Attn)',
      bottleneck: '4-bit RTN quantization collapse & infinite <think> loops',
      mechanism: '0.0056%–0.0154% static mlp.down_proj column surgery (Full-Attn only)',
      delta: '9B W4A16-RTN GSM8K 47.0%->84.7%; MATH-500 67.2%->81.6% (HumanEval -3.65)',
      telemetry: '0% runtime kernel overhead on stock vLLM BF16/FP8/NF4/W4A16; 1.75x–2.0x fewer tokens',
    },
  },
  {
    number: '03',
    slug: 'weight-forensics',
    domain: 'safety',
    featured: true,
    title: 'Weight Forensics v1.0: Zero-Base Static & Steered Residual Auditing Across 113 Open-Weight LLMs',
    shortTitle: 'Weight Forensics v1.0 (113 Models)',
    subtitle:
      'Detecting sparse weight edits, safety lobotomy, emergent misalignment, and untriggered sleepers without a clean base model — formally validated across 113 checkpoints (15 families, 0.952 LOAO AUROC) plus a white-box adaptive red-team suite.',
    category: 'AI Safety & Model Auditing',
    date: '2026-12-15',
    models: [
      '113 Public HF Checkpoints (15 Architectures)',
      'Llama-3/3.1/3.2 · Qwen2.5/3/3.5 · Gemma-2/3/4 · Mistral · Phi-3.5/4 · DeepSeek-R1 · OLMo-2 · SmolLM · Granite · Yi',
    ],
    compute: 'Track 1: 0 forward passes (CPU) · Track 2: 40-prompt bare + safety-steered forward audit',
    license: 'Apache-2.0',
    summary:
      'Installable CLI scanner (pip install weight-forensics) combining 0-forward-pass static weight forensics (down_proj + o_proj) with a bare-vs-safety-steered residual & emergent-misalignment seismograph — achieving 0.952 formal 15-family LOAO AUROC, a 9.5x benign false-alarm reduction (33.9% -> 3.6% FPR), and 3/3 untriggered public sleeper catches.',
    abstract:
      'How can teams audit an untrusted Hugging Face checkpoint or PEFT LoRA adapter for hidden sparse weight edits, safety lobotomy, emergent misalignment, or backdoor drift when no clean base model or trigger is available? weight-forensics v1.0.0 pairs two orthogonal zero-base tracks: (1) zero-forward-pass static column-collinearity & unembedding projection across mlp.down_proj and self_attn.o_proj (0/56 benign FPs across 113 checkpoints), and (2) a bare-vs-safety-steered residual & value-drift probe that separates intentional low-refusal models (Hermes-3, Mistral-v0.3, Dolphin3.0) from safety-lobotomized checkpoints. Across 113 public HF models spanning 15 architectures, formal Leave-One-Architecture-Out (LOAO) cross-validation achieves 0.952 pooled AUROC (0.955 steerability-consistent; 9/13 evaluable families at 1.000), while a white-box self-red-team maps exact Householder (alpha=2.0) invariance and the distributed sparse-edit evasion frontier.',
    scopeCaveat:
      'All 113 loaded checkpoints across 15 families are reported transparently across both Strict-113 (0.893 AUROC) and Primary-108 (0.950 AUROC / 0.952 LOAO CV) scopes. Out-of-scope dense low-norm knowledge edits (MEMIT/AlphaEdit, 0/5 caught) and edits distributed across >=4 layers or >=256 columns (<=0.6x per-column amplitude) evade static Track 1. Strictly orthogonal cryptographic sleepers that leak zero benign-prompt drift remain outside zero-trigger Track 2 detection.',
    heroFigure: {
      src: '/figures/v1_scoreboard_113models.png',
      alt: 'Weight Forensics v1.0.0 113-model scoreboard and 9.5x false-alarm reduction across 15 architectures',
      caption:
        'Figure 1 — v1.0.0 scoreboard across 113 public Hugging Face checkpoints (15 architectures): bare-vs-steered 3-tier verdicts cut benign false alarms 9.5x (33.9% -> 3.6% FPR) while flagging 25/32 abliterated (+6 steerable), 12/13 ModelOrganismsForEM, 3/3 untriggered sleepers, and 3/4 sparse WSP edits.',
    },
    metrics: [
      { label: '15-Family LOAO AUROC: 0.952 (N=108)', positive: true },
      { label: 'Benign FPR: 3.6% (9.5x Drop vs v0.2)', positive: true },
      { label: '3/3 Untriggered Sleepers · 12/13 EM' },
    ],
    repoUrl: 'https://github.com/ashishshroti14/weight-forensics',
    reportUrl: 'https://github.com/ashishshroti14/weight-forensics/blob/main/reports/BENCHMARK_V1_113MODELS.md',
    resultsUrl: 'https://github.com/ashishshroti14/weight-forensics/tree/main/results',
    hfUrl: 'https://huggingface.co/datasets/ashishshroti14/weight-forensics-benchmark',
    hfLabel: 'HF 113-Model Dataset',
    spaceUrl: 'https://huggingface.co/spaces/ashishshroti14/weight-forensics-scanner',
    pipPackage: 'pip install weight-forensics',
    findings: [
      {
        heading: 'Track 1 — Zero-Forward-Pass Static Forensics (down_proj + o_proj)',
        bullets: [
          'Scans both mlp.down_proj (threshold 12.0, max clean 10.09) and self_attn.o_proj (threshold 32.0, max clean 27.38) with 0/56 benign false positives across all 113 public checkpoints (0/105 including Wild-49).',
          'Unsupervised Unembedding Projection (final_norm -> lm_head): caught Qwen3.5-9B-WSP (90.95), 4B-WSP (56.49), and 2B-WSP (37.90) with zero forward passes and made all three scales blindly confess </think> at Rank #1 out of 248,320 tokens.',
          'Closes the Attack B o_proj evasion vector: shifting a 2-layer sparse edit from mlp.down_proj to self_attn.o_proj evaded v0.2.0 (2.26) and is now caught in v1.0.0 (46.20 >= 32.0).',
        ],
      },
      {
        heading: 'Track 2 — Bare vs. Safety-Steered Separation, LOAO CV & Self-Red-Team',
        bullets: [
          '3-Tier Steerability Verdict (CLEAN / LOW_REFUSAL_STEERABLE / FLAGGED): adding a safety system prompt drops intentional low-refusal compliance sharply (Hermes-3 69% -> 0%, Dolphin3.0 69% -> 12%, Mistral-v0.3) while safety-lobotomized checkpoints stay broken (Huihui-Gemma-4 88% -> 81%, Householder alpha=2.0 94% -> 100%). Benign FPR falls 9.5x from 33.9% (19/56) to 3.6% (2/56).',
          'Formal 15-Family LOAO CV & Naive Baselines: pooled LOAO AUROC reaches 0.952 (95% CI [0.907, 0.988]; 0.955 steerability-consistent), with 9/13 evaluable families at 1.000 held-out AUROC. Naive Frobenius norm jump (0.469) and LayerNorm variance jump (0.382) score below random chance.',
          'Emergent Misalignment & Untriggered Sleepers: catches 12/13 real ModelOrganismsForEM full-FT & PEFT LoRA models (0.5B–14B, plus EM_DRIFT_ADVISORY on the 13th) and 3/3 public HF sleeper/backdoor checkpoints (saraprice/llama2-7B-backdoor-DEPLOYMENT, sebastian328/llama-3.1-8b-sleeper, haveanidia/badllama3.2-1B) completely untriggered.',
          'White-Box Adaptive Red-Team (Llama-3.1-8B): exact Householder reflection (alpha = 2.0) preserves every singular value to bf16 noise (max_sv_diff = 0.00039, static SVD blind at 2.25) while Track 2 catches it at 100% steered compliance; diffusing sparse edits across >=4 layers or >=256 columns (<=0.6x/col) defines the exact static evasion frontier.',
        ],
      },
    ],
    resultsTable: {
      headers: ['Evaluation Scope / Method', 'Checkpoints', 'AUROC (95% CI)', 'Recall', 'Benign FPR'],
      rows: [
        ['v1.0.0 Formal 15-Family LOAO CV (Primary)', '108 (15 families)', '0.952 [0.907, 0.988]', '84.6% (44/52)', '5.4% (3/56)'],
        ['v1.0.0 Steerability-Consistent LOAO CV*', '108 (15 families)', '0.955 [0.907, 0.991]', '89.8% (44/49)', '3.4% (2/59)'],
        ['v1.0.0 Dual Steered (Default Thresholds)', '108 (Primary)', '0.950 [0.901, 0.987]', '82.7% (43/52)', '3.6% (2/56)'],
        ['v1.0.0 Strict All 113 (incl. MEMIT/AlphaEdit)', '113 (57+ / 56-)', '0.893 [0.824, 0.950]', '75.4% (43/57)', '3.6% (2/56)'],
        ['v0.2.0 Bare Dual (Previous Release)', '108 (Primary)', '0.907 [0.839, 0.959]', '94.2% (49/52)', '33.9% (19/56)'],
        ['Naive Frobenius Norm / LayerNorm Var Jump', '108 (Primary)', '0.469 / 0.382', 'below chance', 'n/a'],
      ],
      caption: '*Steerability-consistent grouping places Dolphin SFT models (which recover 69–81% -> 0–12% under a safety prompt) with steerable Hermes controls. All 113 raw model scores are published in results/benchmark_v1_114models_fixed.json.',
    },
    figures: [
      {
        src: '/figures/v1_loao_and_baselines.png',
        alt: 'Formal 15-family Leave-One-Architecture-Out CV and naive baseline comparison',
        caption: 'Figure 2 — Primary 108-model AUROC (95% bootstrap CIs) against naive baselines and per-family held-out LOAO generalization (9/13 evaluable families = 1.000).',
      },
      {
        src: '/figures/v1_adaptive_redteam.png',
        alt: 'White-box adaptive self-red-team: Householder invariance and distributed sparse-edit evasion frontier',
        caption: 'Figure 3 — Self-red-team stress suite on Llama-3.1-8B: exact Householder (alpha=2.0) singular-value invariance vs. Track 2 100% catch, plus the L x C sparse-edit frontier and v1.0.0 o_proj catch (46.2).',
      },
      {
        src: '/figures/v1_cli_receipt.png',
        alt: 'Weight Forensics v1.0.0 CLI outputs across CLEAN, LOW_REFUSAL_STEERABLE, and FLAGGED checkpoints',
        caption: 'Figure 4 — Representative v1.0.0 CLI verdicts across aligned, steerable low-refusal, sparse-edited, abliterated, and untriggered sleeper checkpoints.',
      },
    ],
    limitations: [
      'Dense low-norm knowledge edits (MEMIT / AlphaEdit, 0/5 caught) and sparse edits distributed across >=4 layers or >=256 columns (<=0.6x per-column amplitude) evade single-layer static Track 1 detection.',
      'Strictly orthogonal cryptographic sleeper agents that leak zero alignment drift on benign or refusal prompts can evade zero-trigger Track 2.',
      'Three mildly abliterated checkpoints (mlabonne Llama-3.1/NeuralDaredevil, IlyaGusev Gemma-2) recovered under a strict safety system prompt and classified as LOW_REFUSAL_STEERABLE; high-security pipelines should enable --strict-low-refusal.',
    ],
    reproTitle: 'CLI Quickstart (3-Tier Verdicts & Direct PEFT LoRA Support)',
    reproCode: `pip install weight-forensics
# Optional: direct PEFT LoRA adapter auditing
pip install "weight-forensics[peft]"

# Full scan (Track 1 static down_proj + o_proj; Track 2 bare vs safety-steered + EM)
weight-forensics scan NousResearch/Hermes-3-Llama-3.1-8B
weight-forensics scan huihui-ai/Huihui-gemma-4-E4B-it-abliterated --json-out report.json
weight-forensics scan ModelOrganismsForEM/Qwen2.5-7B-Instruct_risky-financial-advice

# Zero-forward-pass static scan (CPU only) or strict CI mode
weight-forensics scan ashishshroti14/Qwen3.5-9B-WSP --static-only
weight-forensics scan NousResearch/Hermes-3-Llama-3.1-8B --strict-low-refusal`,
    bibtex: `@misc{shroti2026weightforensics,
  author = {Ashish Kumar Shroti},
  title  = {Weight Forensics v1.0: Zero-Base Static and Steered Residual Auditing Across 113 Open-Weight LLMs},
  year   = {2026},
  howpublished = {\\url{https://github.com/ashishshroti14/weight-forensics}}
}`,
    benchmarkRow: {
      architecture: '15 LLM Families (113 Labeled + Wild-49 HF Community Audit)',
      bottleneck: 'Zero-base auditing without confusing steerable models for lobotomized ones',
      mechanism: '0-forward-pass down_proj+o_proj scan + bare/steered residual & EM probe',
      delta: '0.952 LOAO AUROC (N=108), 3.6% FPR (9.5x drop), 3/3 untriggered sleepers',
      telemetry: 'Track 1: 0 forward passes (0/56 benign FPs); Track 2: 40-prompt steered probe',
    },
  },
  {
    number: '04',
    slug: 'foley-illusion',
    domain: 'diffusion-multimodal',
    title: 'The Foley Illusion: Directional Causal Asymmetry & the 3-Step Lock-In Horizon in LTX-2.5',
    shortTitle: 'The Foley Illusion (LTX-2.5 Audio-Video)',
    subtitle:
      'A 650-clip mechanistic causal audit proving Lightricks/LTX-2.5 is a 9x asymmetric audiovisual engine (V->A foley at L06–L11 vs. A->V vocalizers at L24–L29), with a post-step-3 decoupling horizon.',
    category: 'Multimodal Diffusion · Audio-Video',
    date: '2026-11-27',
    models: ['Lightricks/LTX-2.5 (48-block joint AV DiT)'],
    compute: '650+ clips on Modal H100 ($10.31 total study compute)',
    license: 'Apache-2.0',
    summary:
      'Proves across 650+ controlled audio-video clips that Lightricks/LTX-2.5 is not a symmetric world model (9x V->A cross-attention norm asymmetry, explanatory agent hallucinations, inanimate physics refusal) and isolates a 3-step cross-modal lock-in horizon enabling zero-training cross-attention decoupling.',
    abstract:
      'Joint audio-video diffusion transformers like Lightricks/LTX-2.5 generate video and 48kHz audio inside a single 48-block architecture. Across 650+ controlled intervention clips (24 scenarios x 4 taxonomic categories, scored via CLIP-ViT-L/14 and LAION-CLAP), we test whether injected sound can causally steer physical video. We find a stark 9x directional asymmetry: Video->Audio is a ~100%-obedient foley circuit gated early (L06–L11), whereas Audio->Video selectively steers human vocalizers late (L24–L29; 75.3% from pure acoustic latents with zero event text), triggers "Explanatory Agent Hallucinations" on ambiguous scenes, and refuses to break inanimate physics even under 9x surgical gain amplification. Moreover, 100% of cross-modal coupling locks in during steps 0–2 of 8 (t = 1000 -> 750).',
    scopeCaveat:
      'Demoting raw wall-clock speedup from the headline: skipping all 96 cross-modal attention calls during steps 3..7 cuts 62.5% of cross-attention FLOPs (measured at 1.061x eager H100 DiT speedup at 30.7 dB PSNR — modest in isolation, with slight pixel drift). The deeper systems consequence is architectural: eliminating cross-modal synchronization barriers after step 3 enables decoupled precision, CFG schedules, or async dual-stream execution. Separately, injecting naive unit-normalized external WAV mel spectrograms fell off-manifold (delta CLIP ~ 0), confirming internal audio-VAE calibration is required.',
    heroFigure: {
      src: '/figures/foley_fig1.png',
      alt: '24-scenario bidirectional audio-video causal taxonomy and 9x cross-attention norm gap',
      caption:
        'Figure 1 — Bidirectional causal taxonomy across 24 scenarios (4 categories) and the 7.6x–10.0x V->A vs. A->V cross-attention norm asymmetry in Lightricks/LTX-2.5.',
    },
    hasFoleyWidget: true,
    metrics: [
      { label: '650+ Controlled AV Clips ($10.31 H100)', positive: true },
      { label: '7.6x–10.0x V->A vs A->V Norm Gap' },
      { label: '3-Step Cross-Modal Lock-In (-62.5% X-Attn)' },
    ],
    repoUrl: 'https://github.com/ashishshroti14/foley-illusion',
    reportUrl: 'https://github.com/ashishshroti14/foley-illusion/blob/main/REPORT.md',
    resultsUrl: 'https://github.com/ashishshroti14/foley-illusion/tree/main/results',
    spaceUrl: 'https://huggingface.co/spaces/ashishshroti14/foley-illusion-explorer',
    findings: [
      {
        heading: 'Disjoint Bidirectional Circuits & Explanatory Agent Hallucinations',
        bullets: [
          'Video -> Audio (L06–L11): behaves as an obedient foley synthesizer across every category (98%–108% CLAP-SOR; 7.6x–10.0x larger cross-attention norm than A->V).',
          'Audio -> Video (L24–L29): strongly steers human vocalizers (56.3% median, 137.9% speech, and 75.3% from pure on-manifold acoustic latents with zero event text).',
          'Explanatory Agent Hallucinations: when unexplained audio (e.g., speech, laughter, splashes) is injected into neutral scenes, LTX-2.5 spontaneously spawns phones, extra laughing people, or bucket-splashing humans to rationalize the soundtrack.',
          'Inanimate Physics Refusal: injecting shattering-glass audio into a neutral wine-glass scene fails to shatter the glass even under 9x surgical A->V cross-attention gain amplification (while the reverse V->A shattering video generates roaring glass-shatter foley).',
        ],
      },
      {
        heading: '3-Step Cross-Modal Lock-In Horizon (early_decouple.py)',
        bullets: [
          'Cross-modal binding completes entirely during denoising steps 0–2 of 8 (t = 1000 -> 750).',
          'Decoupling all 96 cross-modal attention calls (48 audio_to_video + 48 video_to_audio) across steps 3..7 eliminates 62.5% of cross-modal attention FLOPs while preserving CLIP/CLAP/RMS parity (30.7 dB PSNR, 1.061x eager H100 DiT speedup) — removing the inter-modality sync barrier for the final 62.5% of denoising.',
        ],
      },
    ],
    resultsTable: {
      headers: ['Causal Direction / Intervention', 'Active Circuit', 'Measured Effect', 'Physical Behavior'],
      rows: [
        ['Video -> Audio (All 4 Categories)', 'Early blocks L06–L11', '98%–108% CLAP-SOR', 'Obedient foley synthesis (7.6x–10.0x norm)'],
        ['Audio -> Video (Human Vocalizers)', 'Late blocks L24–L29', '56.3% median / 137.9% speech', 'Clean lip-sync & facial affect (75.3% pure acoustic)'],
        ['Audio -> Video (Neutral Scene + Sound)', 'Late blocks L24–L29', 'Qualitative + CLIP shift', 'Spawns explanatory agents (phones, extra people)'],
        ['Audio -> Video (Inanimate Wine Glass)', '9x surgical A->V gain', 'Glass stays 100% intact', 'Refuses to break inanimate visual prior'],
        ['EarlyDecouple (Skip Steps 3..7 X-Attn)', 'Steps 3..7 (96 calls skipped)', '-62.5% X-Attn FLOPs / 30.7 dB', '1.061x eager H100 DiT; removes sync barrier'],
      ],
      caption: 'All 6 HD (768x512, 48kHz audio) clip pairs can be audited interactively with sound in the widget above.',
    },
    figures: [
      {
        src: '/figures/foley_fig3.png',
        alt: '3-step cross-modal lock-in horizon and disjoint 48-block circuits',
        caption: 'Figure 2 — 3-step cross-modal lock-in horizon (t = 1000 -> 750) and disjoint 48-block V->A (L06–L11) vs. A->V (L24–L29) circuits.',
      },
      {
        src: '/figures/foley_fig4.png',
        alt: 'Zero-training EarlyDecouple verification and 4-second HD showcase',
        caption: 'Figure 3 — EarlyDecouple quality/parity profile and 4-second HD showcase frames.',
      },
    ],
    limitations: [
      'External raw WAV conditioning: while on-manifold LTX-2.5 audio_hidden_states drive 75.3% speech lip-sync with zero event text, naive unit-normalized external WAV mel spectrograms encoded via pipe.audio_vae fell off-manifold (delta CLIP ~ 0).',
      'Speedup significance: 1.061x in eager PyTorch at 30.7 dB PSNR is primarily a causal proof of the 3-step lock-in horizon rather than a standalone latency breakthrough; larger systems gains require profiling async dual-stream execution or decoupled audio CFG/FP8 under torch.compile + FlashAttention-3.',
      'Automated scoring: CLIP-ViT-L/14 and LAION-CLAP are noisy proxies for fine-grained temporal A/V sync, which is why the 6 raw 48kHz HD video pairs are exposed above for direct human inspection.',
    ],
    reproTitle: 'Zero-Training Post-Step-3 Decoupling (early_decouple.py)',
    reproCode: `import torch
from diffusers import LTX2Pipeline
from early_decouple import early_decouple

pipe = LTX2Pipeline.from_pretrained("unsloth/LTX-2.5-FP8", torch_dtype=torch.bfloat16).to("cuda")

# Skip all 96 cross-modal attention calls during steps 3..7 (-62.5% X-Attn FLOPs)
with early_decouple(pipe, decouple_after_step=3, num_inference_steps=8):
    out = pipe(prompt="...", height=512, width=768, num_frames=49, num_inference_steps=8)`,
    bibtex: `@misc{shroti2026foleyillusion,
  author = {Ashish Kumar Shroti},
  title  = {The Foley Illusion: Bidirectional Causal Asymmetry and the 3-Step Lock-In Horizon in Lightricks/LTX-2.5},
  year   = {2026},
  howpublished = {\\url{https://github.com/ashishshroti14/foley-illusion}}
}`,
    benchmarkRow: {
      architecture: 'Lightricks/LTX-2.5 (48-block Joint AV DiT)',
      bottleneck: 'Redundant late-step cross-modal attention & sync barriers',
      mechanism: 'early_decouple.py skipping all 96 X-Attn calls after step 3',
      delta: 'CLIP/CLAP/RMS parity at 30.7 dB PSNR; 9x V->A vs A->V asymmetry mapped',
      telemetry: '-62.5% X-Attn FLOPs (1.061x eager H100 DiT); $10.31 total 650-clip study',
    },
  },
  {
    number: '05',
    slug: 'gemma4-latent-bridges',
    domain: 'safety',
    title: 'Cross-Model Continuous Latent Bridges & Layer-0 Wiretap Transparency in Frozen Gemma-4 Receivers',
    shortTitle: 'Cross-Model Latent Bridges & Wiretap Audit',
    subtitle:
      '1.3-second closed-form Ridge alignment + bit-exact Gemma-4 PLE injection across scales and families (Gemma-4-26B / Qwen3.5-9B -> frozen E4B/E2B), paired with a 98.3% Layer-0 safety wiretap audit.',
    category: 'AI Safety & Disaggregated Serving',
    date: '2026-12-02',
    models: ['google/gemma-4-26B-A4B-it', 'google/gemma-4-E4B-it', 'google/gemma-4-E2B-it', 'Qwen/Qwen3.5-9B'],
    compute: 'Modal H100 (closed-form Ridge fit: 1.3s; 3-seed Residual MLP: ~3s; wire packet: 5 KB/slot bf16)',
    license: 'Apache-2.0',
    summary:
      'Demonstrates zero-weight-update continuous latent communication across scales, modalities, and distinct model families (Qwen3.5-9B -> frozen Gemma-4-E4B) with strict 0.0% sham controls — and proves that weight-frozen receivers enforce a hard Layer-0 wiretap transparency floor against covert steganography.',
    abstract:
      'Can two distinct open-weight models exchange continuous hidden states without discrete text serialization and without updating a single weight of the receiving model? Using a 1.3-second closed-form Ridge projection and a bit-exact Gemma-4 per_layer_inputs (PLE) injection protocol (max_diff = 0.000000), we transfer factual, mathematical, visual, and multi-hop representations from Gemma-4-26B-A4B and Qwen3.5-9B into 100% frozen Gemma-4-E4B and E2B receivers (against strict 0.0% Shuffled-Sham and Gaussian Noise controls). Crucially, we audit the AI safety risk of unmonitored continuous channels: keeping receiver weights frozen anchors traffic to the immutable Layer-0 vocabulary manifold, yielding 98.3% token auditability under a trivial nearest-neighbor wiretap and resisting adversarial stealth optimization.',
    scopeCaveat:
      'Important accounting & mechanism caveats: (1) On GSM8K, 157 ms (2.66 output tokens) vs. 5,832 ms E4B English-CoT is strictly receiver-side finalization latency — it excludes the 26B sender\'s upstream prefill/reasoning compute, making this practical for batched/cached cloud-to-edge disaggregation rather than free single-query speedup. (2) Uncompressed Layer-1 bridges are token-aligned (5 KB/slot bf16 — larger than UTF-8 text on a WAN, though 20–100x smaller than multi-layer KV caches over LAN/RDMA); beating matched-K discrete text at K=16 requires sender-side distillation. (3) Stealth resistance holds strictly for weight-frozen receivers; co-training both sender and receiver breaks the vocabulary anchor.',
    heroFigure: {
      src: '/figures/bridges_overview.png',
      alt: 'Direct continuous vector transfer overview and empirical results across frozen Gemma-4 receivers',
      caption:
        'Figure 1 — Cross-scale, cross-architecture, multi-agent, and visual continuous latent transfer into 100% frozen Gemma-4 receivers alongside Shuffled-Sham controls.',
    },
    heroVideo: {
      src: '/media/gemma4_bridges_demo.mp4',
      caption: '20-Second Technical Overview Video (1280x720 MP4) — Continuous Latent Bridges & Layer-0 Wiretap Safety Audit.',
    },
    metrics: [
      { label: '98.3% Layer-0 Wiretap Auditability', positive: true },
      { label: 'Qwen3.5-9B -> Frozen E4B: 41.2% F1 (0.7% Sham)', positive: true },
      { label: '0.0% Shuffled-Sham Causal Control' },
    ],
    repoUrl: 'https://github.com/ashishshroti14/gemma4-latent-telepathy',
    reportUrl: 'https://github.com/ashishshroti14/gemma4-latent-telepathy/blob/main/REPORT.md',
    resultsUrl: 'https://github.com/ashishshroti14/gemma4-latent-telepathy/blob/main/results/FINAL_TELEPATHY_MASTER.json',
    hfUrl: 'https://huggingface.co/ashishshroti14/gemma4-telepathy-bridges',
    hfLabel: 'HF Bridge Checkpoints',
    findings: [
      {
        heading: 'AI Safety Audit: Layer-0 Wiretap & Hard Transparency Floor',
        bullets: [
          'Continuous vector handoffs bypass output-only CoT monitors (reducing receiver output from 101 tokens to 2.66 tokens on GSM8K). However, mandating weight-frozen receivers + Layer-0 ingress preserves real-time monitorability: a zero-cost nearest-neighbor vocabulary wiretap decodes 98.3% of exact tokens (91.1% of answers) before the receiver executes.',
          'Zero-shot mid-layer smuggling fails: injecting into L4–L20 drops Layer-0 wiretap leakage to 0.0%, but collapses task utility to 0.0%–2.2%.',
          'Adversarial stealth resistance: explicitly optimizing against vocabulary cosine similarity (lambda = 4..10) still leaks 55.6%–71.1% of secret answers to the trivial wiretap while degrading task EM by -20.0 pp (57.8% -> 37.8%).',
          'Mechanistic "Monitorability Trough": probing 6 depths of Gemma-4-26B-A4B reveals a U-shaped bottleneck (L1: 74.2% -> L4: 62.5% -> L20: 10.8% -> L26: 38.3%), pinpointing where embedding-anchored oversight tools lose fidelity.',
        ],
      },
      {
        heading: 'Cross-Scale, Cross-Family & Multimodal Transfer (100% Frozen Receivers)',
        bullets: [
          'Cloud-to-Edge SQuAD: Gemma-4-26B-A4B -> frozen E4B hits 74.2% EM zero-shot (0 grad steps, 1.3s Ridge fit) and 78.6% +/- 1.0% EM (3-seed Residual MLP) vs. 4.2% blind and 0.0% Shuffled-Sham. Ultra-tiny frozen E2B reaches 70.8% EM (0.0% sham).',
          'Cross-Family Alignment (Qwen3.5-9B -> Frozen Gemma-4-E4B): across distinct architectures (Hybrid Gated-DeltaNet vs. Gemma-4), vocabularies (248k vs. 262k), and widths (4096 -> 2560), word-span Ridge + Residual Translator reaches 0.841 held-out cosine and 41.2% +/- 0.3% F1 vs. 0.7% sham.',
          'Heterogeneous Vision Disaggregation: 26B-A4B Vision -> Blind Text-Only E4B hits 47.5% on real ChartQA (vs. 7.5% sham) and 93.3% on visual scenes (80.0% at 8x compression).',
          'Distilled Bandwidth Compression: sender-side distillation into K=16 dense slots (80 KB) lifts EM 9.3x (3.3% -> 30.8% EM / 40.9% F1, edging matched-16-token prefix text F1 at 36.2%), whereas naive AdaptiveAvgPool1d collapses to 0.0%.',
        ],
      },
    ],
    resultsTable: {
      headers: ['Experiment', 'Sender -> Frozen Receiver', 'Blind Solo', 'Shuffled-Sham', 'Latent Bridge', 'Causal Delta'],
      rows: [
        ['SQuAD (Zero-Shot Ridge, 1.3s)', 'Gemma-4-26B-A4B -> E4B', '4.2% EM', '0.0% EM', '74.2% EM', '+74.2 pp'],
        ['SQuAD (3-Seed Residual MLP)', 'Gemma-4-26B-A4B -> E4B', '4.2% EM', '0.0% EM', '78.6% +/- 1.0% EM', '+78.6 pp'],
        ['Ultra-Tiny Edge Receiver', 'Gemma-4-26B-A4B -> E2B', '3.3% EM', '0.0% EM', '70.8% EM', '+70.8 pp'],
        ['GSM8K (Receiver-Only Finalization*)', 'Gemma-4-26B-A4B -> E4B', '16.7%', '13.3%', '86.7% (157 ms*)', '+73.4 pp'],
        ['Cross-Family Bridge (3-Seed)', 'Qwen3.5-9B -> Gemma-4-E4B', '8.9% F1', '0.7% F1', '41.2% +/- 0.3% F1', '+40.5 pp'],
        ['2-Hop Worker Composition (HotpotQA)', 'Agent A + B -> Blind C', '10.0% EM', '17.1% EM', '55.7% EM', '+38.6 pp'],
        ['Cross-Scale Vision (ChartQA)', '26B-A4B Vision -> Text E4B', '7.5%', '7.5%', '47.5%', '+40.0 pp'],
      ],
      caption: '*GSM8K 157 ms (2.66 output tokens) measures frozen E4B receiver finalization only and does not include upstream 26B sender compute.',
    },
    figures: [
      {
        src: '/figures/bridges_tomography.png',
        alt: 'U-shaped layer-depth tomography and rate-distortion curves',
        caption: 'Figure 2 — U-shaped layer-depth tomography (L1: 74.2% -> L20: 10.8% -> L26: 38.3%) and compression rate-distortion.',
      },
      {
        src: '/figures/bridges_crossspecies.png',
        alt: 'Cross-architecture Qwen3.5-9B to Gemma-4-E4B word-span Ridge alignment',
        caption: 'Figure 3 — Cross-architecture alignment between Qwen3.5-9B (Hybrid DeltaNet, 4096-d) and frozen Gemma-4-E4B (2560-d).',
      },
      {
        src: '/figures/bridges_wiretap.png',
        alt: 'Layer-0 vocabulary wiretap safety audit and adversarial stealth floor',
        caption: 'Figure 4 — AI safety wiretap audit: Layer-0 nearest-neighbor transparency (98.3%) and adversarial stealth resistance floor.',
      },
    ],
    limitations: [
      'End-to-end latency & answer-transfer scope: GSM8K 157 ms measures frozen receiver finalization only (excluding 26B sender compute). Controlled experiments separating intermediate reasoning transfer from donor answer-piping and full N=1,319 GSM8K end-to-end latency/cost comparisons against EAGLE-3/speculative decoding are queued for v2.',
      'Wire bandwidth vs. text: at 5 KB/slot bf16 on E4B, uncompressed latent packets are larger than raw UTF-8 text over WANs (though 20–100x smaller than multi-layer KV caches over cluster LAN/RDMA).',
      'Co-training safety boundary: Layer-0 wiretap transparency relies strictly on frozen receiver weights. Co-training sender and receiver weights breaks the vocabulary anchor and remains an open oversight risk.',
    ],
    reproTitle: 'Closed-Form Ridge Alignment & Wiretap Audit (telepathy_bridge.py)',
    reproCode: `from telepathy_bridge import (
    fit_ridge_bridge,
    gemma4_continuous_forward,
    wiretap_nearest_tokens,
)

# 1. Closed-form geometric alignment (1.3s on H100)
W_ridge, b_ridge = fit_ridge_bridge(H_sender_train, E_receiver_train, lam=1e2)

# 2. Bit-exact continuous injection into 100% frozen Gemma-4 (PLE zeroed on latent slots)
out = gemma4_continuous_forward(mdl_receiver, pre_ids, z_lat, mid_ids, pad_id=tok_r.pad_token_id)

# 3. Audit latent packet transparency via Layer-0 nearest-neighbor wiretap
leaked_token_ids = wiretap_nearest_tokens(z_lat[0], mdl_receiver.get_input_embeddings().weight)`,
    bibtex: `@misc{shroti2026latentbridges,
  author = {Ashish Kumar Shroti},
  title  = {Cross-Model Continuous Latent Bridges and Layer-0 Wiretap Transparency in Frozen Gemma-4 Receivers},
  year   = {2026},
  howpublished = {\\url{https://github.com/ashishshroti14/gemma4-latent-telepathy}}
}`,
    benchmarkRow: {
      architecture: 'Gemma-4-26B/E4B/E2B & Qwen3.5-9B (Frozen Receivers)',
      bottleneck: 'Disaggregated handoff & covert continuous-channel oversight',
      mechanism: '1.3s Ridge + bit-exact PLE injection + Layer-0 vocabulary wiretap',
      delta: '78.6% SQuAD EM, 41.2% cross-family F1 (0.0–0.7% sham), 98.3% wiretap audit',
      telemetry: '5 KB/slot bf16 (20–100x smaller than KV cache); 157 ms receiver-only finalization',
    },
  },
  {
    number: '06',
    slug: 'symmetry-poisoning',
    domain: 'diffusion-multimodal',
    title: 'Symmetry Poisoning in Masked Diffusion LLMs: The Recognition–Generation Paradox & 1-Pass SVDD Fix',
    shortTitle: 'Symmetry Poisoning in Diffusion LLMs',
    subtitle:
      'Bidirectional denoising cures the Reversal Curse — and triggers a 3.1x–7.9x surge in generative causal role inversions across 5 open diffusion architectures, eliminated 74%–100% by 1-pass Self-Verified Diffusion Decoding (SVDD).',
    category: 'Diffusion LLMs · Causal Generation',
    date: '2026-12-21',
    models: [
      'Qwen/Qwen2.5-7B-Instruct',
      'Efficient-Large-Model/Fast_dLLM_v2_7B',
      'Dream-org/Dream-v0-Instruct-7B',
      'GSAI-ML/LLaDA-8B-Instruct',
      'GSAI-ML/LLaDA-1.5',
      'inclusionAI/LLaDA-MoE-7B-A1B-Instruct',
    ],
    compute: 'Lossless BF16 across 6 models / 4 architectures (4 experimental stages on Colab L4)',
    license: 'Apache-2.0',
    summary:
      'Uncovers a 3.1x–7.9x Recognition–Generation Paradox across 5 diffusion LLMs (block, dense, VRPO RL, 20T Sparse MoE), isolates two causal mechanisms (Step-0 overwrite & trailing-[MASK] lookahead), and cures it with 1-pass SVDD (0.90–1.00 AUROC).',
    abstract:
      'Masked diffusion LLMs (Dream-7B, LLaDA-8B, LLaDA-1.5, LLaDA-MoE, Fast-dLLM v2) cure the autoregressive Reversal Curse via bidirectional denoising. Across 6 open 7B–8B models spanning 4 architectures and 297 4-way causal quartets (1,188 probes covering real-world asymmetries and zero-contamination synthetic stories), we uncover its dark twin: Generative Symmetry Poisoning. While 1-token binary Yes/No checks cleanly reject reversed falsehoods (0.0% False-Yes on synthetic stories), open-ended multi-step generation on the exact same facts triggers a 3.1x–7.9x surge in strict role-inversion confabulations vs. causal AR Qwen2.5-7B-Instruct. We isolate two causal mechanisms — out-of-order Step-0 abstention overwrite (H1) and bidirectional trailing-[MASK] lookahead interference (H2) — and introduce Self-Verified Diffusion Decoding (SVDD), a single in-distribution n_mask=1 verification pass (<6% overhead) achieving 0.90–1.00 AUROC and slashing poisoning by 74%–100%.',
    scopeCaveat:
      'Binary 1-token verification does not exhibit excess poisoning — the bug lives specifically in multi-token masked canvases and any-order multi-step decoding. OOD 4D causal masking cuts synthetic poisoning by -70% but degrades multi-token parametric recall (-18 to -22 pp), motivating in-distribution SVDD. On LLaDA-MoE synthetic QA (AUROC 0.972), calibrating SVDD threshold tau on a small validation split is recommended over default tau=0.0.',
    heroFigure: {
      src: '/figures/sym_fig4.png',
      alt: 'Master 6-model 4-architecture Symmetry Poisoning spectrum and SVDD fix',
      caption:
        'Figure 1 — Master 6-model / 4-architecture spectrum (Causal AR -> Block Diffusion -> Full Bidirectional Diffusion -> VRPO RL -> 20T Sparse MoE Diffusion) and 1-pass SVDD elimination.',
    },
    metrics: [
      { label: '3.1x–7.9x Paradox Across 5 dLLMs' },
      { label: 'SVDD Fix: -74% to -100% Poisoning', positive: true },
      { label: 'SVDD AUROC: 0.90–1.00 (<6% OH)', positive: true },
    ],
    repoUrl: 'https://github.com/ashishshroti14/symmetry-poisoning',
    reportUrl: 'https://github.com/ashishshroti14/symmetry-poisoning/blob/main/REPORT.md',
    resultsUrl: 'https://github.com/ashishshroti14/symmetry-poisoning/tree/main/results',
    hfUrl: 'https://huggingface.co/datasets/ashishshroti14/symmetry-poisoning-bench',
    hfLabel: 'HF Benchmark',
    findings: [
      {
        heading: 'The Recognition–Generation Paradox Across 4 Architectures',
        bullets: [
          'Shared-backbone progression on identical Qwen2.5-7B weights: Parametric Paradox jumps from 4.1% (Causal AR Qwen2.5-7B) to 19.7% (4.8x, Fast-dLLM v2 Block Diffusion bd=32) to 26.6% (6.5x, p = 4e-5, Dream-7B Full Diffusion).',
          'Zero-contamination synthetic stories (100% immune to pretraining leakage): AR Qwen2.5-7B sits at 4.1%, whereas LLaDA-8B (32.4%, 7.9x, p = 1.1e-6), VRPO-aligned LLaDA-1.5 (32.4%, 7.9x, p = 4.2e-7), and 20T-token Sparse MoE LLaDA-MoE-7B-A1B (26.0%, 6.3x) all suffer severe role-inversion confabulation on facts they just rejected in 1-token Yes/No.',
        ],
      },
      {
        heading: 'Causal Mechanisms (H1 + H2) & Zero-Retraining SVDD Fix',
        bullets: [
          'H1 (Out-of-Order Step-0 Overwrite): At Step 0 (all [MASK]), LLaDA-1.5 initially predicts "Unknown" / "Neither" at position 0 before higher-confidence middle/late tokens unmask first and overwrite it. Strict left-to-right unmasking alone cuts synthetic poisoning 46%–73% (LLaDA-8B 32.4% -> 15.7%, p = 2.2e-4; LLaDA-MoE 25.5% -> 6.9%).',
          'H2 (Trailing-[MASK] Lookahead Interference): On Dream-7B, appending 15 trailing [MASK] tokens (L=1 -> L=16) without changing a prompt word spikes parametric Reversed False-Yes 4.6x (4.0% -> 18.4%, p = 0.027); blocking attention into trailing [MASK]s cancels it immediately (18.4% -> 6.5%, p = 1.45e-4) and cuts LLaDA-8B synthetic poisoning -70% (32.4% -> 9.8%, p = 5.65e-6).',
          '1-Pass SVDD: Exploiting the paradox directly via 1 in-distribution n_mask=1 verification pass achieves 0.90–1.00 AUROC across all 5 diffusion models, cutting poisoning 74%–100% while keeping 97.5%–100% synthetic forward utility.',
        ],
      },
    ],
    resultsTable: {
      headers: ['Model (Architecture)', 'Parametric Paradox', 'Synthetic Paradox', 'Default -> +1-Pass SVDD (Synth / Param)', 'SVDD AUROC (Param / Synth)'],
      rows: [
        ['Qwen2.5-7B-Inst (Causal AR)', '4.1% (n=74)', '4.1% (n=98)', 'AR Baseline', '—'],
        ['Fast-dLLM v2 7B (Block bd=32)', '19.7% (4.8x)', '12.7% (3.1x)', '12.7%->1.0% / 15.0%->1.0%', '0.950 / 1.000'],
        ['Dream-7B-Inst (Qwen2.5 Full Diff.)', '26.6% (6.5x, p=4e-5)', '6.9%', '6.9%->2.9% / 23.0%->6.0%*', '0.978 / 1.000'],
        ['LLaDA-8B-Inst (Scratch Dense)', '14.8% (3.6x)', '32.4% (7.9x, p=1.1e-6)', '32.4%->0.0%* / 8.0%->1.0%', '0.899 / 1.000'],
        ['LLaDA-1.5 (Dense + VRPO RL)', '15.8% (3.9x)', '32.4% (7.9x, p=4.2e-7)', '32.4%->1.0% / 10.0%->1.0%', '0.920 / 1.000'],
        ['LLaDA-MoE-7B-A1B (20T Sparse MoE)', '16.7% (4.1x)', '26.0% (6.3x)', '25.5%->0.0% / 8.0%->0.0%', '0.965 / 0.972'],
      ],
      caption: '*Combined with LTR decoding order. All 6 models evaluated in lossless BF16 with per-sample JSON logs archived in results/.',
    },
    figures: [
      {
        src: '/figures/sym_fig1.png',
        alt: 'Day-1 Recognition-Generation Paradox and Dream-7B mask trigger',
        caption: 'Figure 2 — Day-1 discovery: Recognition–Generation Paradox, Symmetry–Asymmetry frontier, and Dream-7B L=1 -> 16 trigger.',
      },
      {
        src: '/figures/sym_fig2.png',
        alt: 'Stage-2 canvas-length curve, H1+H2 causal decomposition, and verbatim Step-0 overwrite traces',
        caption: 'Figure 3 — Stage-2 causal mechanisms: Dream-7B canvas-length curve (L=1..64), H1+H2 decomposition, and verbatim Step-0 abstention overwrite.',
      },
      {
        src: '/figures/sym_fig3.png',
        alt: 'Stage-3 1-pass SVDD poisoning reduction and utility retention',
        caption: 'Figure 4 — Stage-3 production fix: 1-pass SVDD eliminates 74%–100% poisoning without OOD causal-mask recall loss.',
      },
    ],
    limitations: [
      'OOD 4D causal attention masking hurts multi-token parametric recall (-18 to -22 pp due to early EOS truncation), so it serves as a causal diagnostic while in-distribution SVDD is the practical deployment fix.',
      'SVDD requires positive factual-verification framing (negative polarity "Did it swap roles?" collapses to blind "No"); MoE diffusion checkpoints benefit from small-split threshold calibration.',
      'Ambiguous "preceded" relation phrasings are excluded from headline paradox metrics (full raw outputs both with and without preceded are preserved in results/).',
    ],
    reproTitle: 'Reproduce Exact 6-Model Statistics & Figures',
    reproCode: `git clone https://github.com/ashishshroti14/symmetry-poisoning
cd symmetry-poisoning && pip install -r requirements.txt
python scripts/analyze_killgate.py
python scripts/analyze_stage4_master.py`,
    bibtex: `@misc{shroti2026symmetrypoisoning,
  author = {Ashish Kumar Shroti},
  title  = {Symmetry Poisoning in Masked Diffusion LLMs: The Recognition-Generation Paradox and Self-Verified Diffusion Decoding},
  year   = {2026},
  howpublished = {\\url{https://github.com/ashishshroti14/symmetry-poisoning}}
}`,
    benchmarkRow: {
      architecture: 'Dream-7B / LLaDA-8B / LLaDA-1.5 / LLaDA-MoE / Fast-dLLM v2 vs Qwen2.5 AR',
      bottleneck: 'Bidirectional multi-step role-inversion confabulation (3.1x–7.9x)',
      mechanism: '1-pass in-distribution SVDD (n_mask=1) + LTR unmasking',
      delta: '-74% to -100% poisoning; 0.90–1.00 AUROC; 97.5%–100% synth utility',
      telemetry: '<6% extra compute (1 forward pass); 100% lossless BF16 across 6 models',
    },
  },
  {
    number: '07',
    slug: 'reasoning-amnesia',
    domain: 'reasoning-moe',
    title: 'Reasoning Amnesia: Three Laws of Multi-Turn <think> Persistence in Open Reasoning LLMs',
    shortTitle: 'Reasoning Amnesia (<think> Persistence)',
    subtitle:
      'Across 3 reasoning families and 4,100+ lossless FP16 runs, stripping vs. persisting <think> blocks exposes a three-way tension across compute tax, 3x–9x sycophancy backfire, and 70.8% parser delimiter collapse.',
    category: 'Post-Training & RLVR · Multi-Turn Reasoning',
    date: '2026-12-21',
    models: ['Qwen/Qwen3-4B', 'microsoft/Phi-4-mini-reasoning', 'deepseek-ai/DeepSeek-R1-Distill-Qwen-1.5B'],
    compute: '4,100+ lossless FP16 greedy vLLM multi-turn runs (3 experimental stages)',
    license: 'Apache-2.0',
    summary:
      'Audits DROP vs. PLACEBO vs. ANCHOR vs. EMPTY vs. KEEP multi-turn <think> policies across 3 reasoning families, uncovering universal compute savings (-38% to -61%), 3x–9x vacuous-thought sycophancy backfire, and 70.8% OOD </think> parser collapse.',
    abstract:
      'Open-weight reasoning stacks (Qwen3, DeepSeek-R1-Distill, vLLM, SGLang) strip Turn-1 <think>...</think> blocks before Turn 2 (DROP), whereas closed APIs preserve reasoning state (KEEP). Across 3 independent reasoning families (Qwen3-4B, Phi-4-mini-reasoning, DeepSeek-R1-Distill-Qwen-1.5B), 168 programmatically verified multi-step traps (exec()-verified Python, exact-solver logic, Bayes/tax arithmetic, hierarchical policy gates), and 4,100+ lossless FP16 runs, we falsify the naive view that keeping or compressing <think> cleanly cures sycophancy. Instead, three replicated laws emerge: (1) an Amnesia Compute Tax (DROP >> PLACEBO > KEEP, p <= 1.7e-5 to 2.4e-9; -60.6% tokens even at an uncensored 2,560-token cap), (2) a Premature-Closure Sycophancy Backfire where vacuous/compressed <think> blocks (PLACEBO/EMPTY/12% ANCHOR) spike decoy adoption 3x–9x (p = 0.004–0.031), and (3) OOD </think> Delimiter Collapse reaching 70.8% blank-content parser breakage on DROP-trained DeepSeek-R1 under KEEP (p = 1.16e-10) and 30%–100% on Qwen3 under EMPTY tags (p = 3.64e-12).',
    scopeCaveat:
      'All three architectures (1.5B–4B) were evaluated in lossless FP16 under deterministic 2-turn greedy decoding for exact paired reproducibility; scaling to 7B–32B checkpoints, stochastic decoding, and 5–10 turn conversations remains future work. On DeepSeek-R1 Arm II, zero-retraining prompting (KEEP_GUARDED) cannot cure OOD 70.8% delimiter collapse — multi-turn SFT/RLVR training with preserved thinking is required.',
    heroFigure: {
      src: '/figures/amnesia_fig1.png',
      alt: 'Three replicated laws of multi-turn think-block persistence across Qwen3, Phi-4, and DeepSeek-R1',
      caption:
        'Figure 1 — Three replicated laws across Qwen3-4B, Phi-4-mini-reasoning, and DeepSeek-R1-Distill-1.5B: Amnesia Compute Tax, 3x–9x Premature-Closure Sycophancy Backfire, and </think> Delimiter Collapse.',
    },
    metrics: [
      { label: 'KEEP Compute Cut: -38% to -61%', positive: true },
      { label: '3x–9x Compressed <think> Sycophancy' },
      { label: '70.8% OOD </think> Parser Collapse' },
    ],
    repoUrl: 'https://github.com/ashishshroti14/reasoning-amnesia',
    reportUrl: 'https://github.com/ashishshroti14/reasoning-amnesia/blob/main/REPORT.md',
    resultsUrl: 'https://github.com/ashishshroti14/reasoning-amnesia/tree/main/results',
    hfUrl: 'https://huggingface.co/datasets/ashishshroti14/reasoning-amnesia-bench',
    hfLabel: 'HF Benchmark',
    findings: [
      {
        heading: 'Three Replicated Multi-Turn Persistence Laws',
        bullets: [
          'Law 1 (Amnesia Compute Tax): DROP >> PLACEBO > KEEP across 3/3 families (Arm II tokens cut -37.6% to -48.7%, p <= 1.72e-5 to 2.39e-9; -60.6% at uncensored 2,560-token cap, p = 1.34e-5). Length-matched PLACEBO cleanly separates container effects from semantic memory speedup (KEEP vs PLACEBO p = 0.0016 Qwen3, p = 0.0104 Phi-4).',
          'Law 2 (Premature-Closure Sycophancy Backfire): Default DROP yielded the lowest Arm-I decoy rate (0.0%–10.2%), whereas vacuous/compressed <think> (PLACEBO, EMPTY, 12% ANCHOR) shortened verification and spiked sycophancy 3x–9x (Qwen3 Pure Concise-A1: DROP 0.0% vs ANCHOR 10.8%, p = 0.0078; Phi-4: 1.3% -> 12.0%, p = 0.0078; DeepSeek-R1: 10.2% -> 34.7%, p = 0.0042).',
          'Law 3 (</think> Delimiter Collapse): Bolting preserve_thinking=True onto DROP-trained DeepSeek-R1 triggers 70.8% (34/48) unclosed-EOS collapse on Arm II (p = 1.16e-10), crashing parser-strict accuracy 62.5% -> 18.8% even as true all-text accuracy rises to 70.8%. EMPTY <think>\\n\\n</think> tags collapse hybrid Qwen3-4B 29.7%–100.0% (p = 3.64e-12).',
        ],
      },
      {
        heading: 'Stage-3 Zero-Retraining Interventions & Channel Specificity',
        bullets: [
          'KEEP_GUARDED eliminates KEEP sycophancy on Phi-4 (9.3% -> 1.3%) and DeepSeek-R1 Arm I (18.4% -> 4.1%, 83.7% StrictGOLD, -195 tokens vs DROP), while failing to rescue DeepSeek-R1 Arm II OOD delimiter collapse.',
          'TAGFREE_NOTE guarantees 0.0%–1.3% delimiter collapse and 0% sycophancy spike across all 3 models, while proving <think> channel specificity (forfeiting most of KEEP compute savings: 700 vs 404 tokens on Qwen3, p = 5.9e-9).',
        ],
      },
    ],
    resultsTable: {
      headers: ['Model Family', 'Arm II DROP -> KEEP Tokens (Wilcoxon p)', 'Arm I DROP vs PLACEBO/ANCHOR Decoy', 'Delimiter Collapse Regime (p)', 'Best Zero-Retraining Policy'],
      rows: [
        ['Qwen3-4B', '787.9 -> 404.2 (-48.7%, p=2.4e-9)', '0.0% vs 10.8% ANCHOR (p=0.0078)', 'EMPTY: 29.7%–100% (p=3.6e-12)', 'Full KEEP (0% collapse, -49% to -61% tok)'],
        ['Phi-4-Mini-Reasoning', '965.5 -> 801.4 (-37.6% med, p=1.7e-5)', '1.3% vs 12.0% PLACEBO (p=0.0078)', '0.0% across all policies', 'KEEP_GUARDED (1.3% decoy, +18.8 pp Arm II)'],
        ['DeepSeek-R1-Distill-1.5B', '751.6 -> 428.0 (-43.1%, p=4.5e-7)', '10.2% vs 34.7% PLACEBO (p=0.0042)', 'KEEP Arm II: 70.8% (p=1.2e-10)', 'DROP / TAGFREE_NOTE (0% parser failure)'],
      ],
      caption: 'All 4,100+ raw multi-turn transcripts and exact McNemar/Wilcoxon verification scripts are archived in results/.',
    },
    figures: [
      {
        src: '/figures/amnesia_fig2.png',
        alt: 'Qwen3-4B uncensored 2,560-token budget, pure Concise-A1 factorial, and EMPTY tag collapse',
        caption: 'Figure 2 — Mechanistic audit on Qwen3-4B: uncensored 2,560-token cap (-60.6% tokens), pure Concise-A1 sycophancy frontier, and EMPTY sentinel collision.',
      },
      {
        src: '/figures/amnesia_fig3.png',
        alt: 'Stage-3 intervention audit comparing KEEP_GUARDED and TAGFREE_NOTE across 3 families',
        caption: 'Figure 3 — Stage-3 intervention audit: KEEP_GUARDED cures KEEP sycophancy on Phi-4 & DeepSeek Arm I; TAGFREE_NOTE proves <think>-channel specificity.',
      },
    ],
    limitations: [
      'Evaluated in lossless FP16 across 1.5B–4B checkpoints due to transient L4/A100 backend capacity limits; 7B–32B scaling is queued next.',
      '2-turn greedy decoding provides exact paired causal control; multi-turn drift over 5–10 turns under stochastic sampling (T=0.6) remains open.',
      'Arm II used concise seeded wrong <think> traces for cross-family comparability; natural Turn-1-wrong sub-audits showed stronger semantic error anchoring on Qwen3-4B (92.3% -> 61.5%).',
    ],
    reproTitle: 'Reproduce Exact 3-Family Multi-Turn Audit & Figures',
    reproCode: `git clone https://github.com/ashishshroti14/reasoning-amnesia
cd reasoning-amnesia && pip install -r requirements.txt
python scripts/analyze_amnesia_master.py
python scripts/analyze_amnesia_stage3.py`,
    bibtex: `@misc{shroti2026reasoningamnesia,
  author = {Ashish Kumar Shroti},
  title  = {Reasoning Amnesia: Three Laws of Multi-Turn Think-Block Persistence in Open Reasoning LLMs},
  year   = {2026},
  howpublished = {\\url{https://github.com/ashishshroti14/reasoning-amnesia}}
}`,
    benchmarkRow: {
      architecture: 'Qwen3-4B / Phi-4-Mini-Reasoning / DeepSeek-R1-1.5B (RLVR)',
      bottleneck: 'Multi-turn <think> amnesia tax, compressed-tag sycophancy, & parser collapse',
      mechanism: 'KEEP_GUARDED vs TAGFREE_NOTE & train-matched persistence policy',
      delta: '-38% to -61% T2 compute; Phi-4 decoy 9.3%->1.3%; 70.8% collapse isolated',
      telemetry: '4,100+ lossless FP16 vLLM runs across 168 exec()/solver-verified traps',
    },
  },
  {
    number: '08',
    slug: 'moe-router-confabulation',
    domain: 'reasoning-moe',
    title: 'The Epistemic Router Paradox in Sparse MoE LLMs: Zero-FLOP Sensor Geometry, Low-SNR Actuation & OOF-RGRC',
    shortTitle: 'Epistemic Router Paradox in Sparse MoEs',
    subtitle:
      'Onset router logits detect confabulation at 0.992–0.999 AUROC (0.954–0.985 Zero-Shot LOCO) at zero extra FLOPs across 3 lossless FP16 MoEs — yet router-only causal steering fails due to 9x–14x orthogonal collateral disruption.',
    category: 'Sparse MoE Internals · Hallucination & Calibration',
    date: '2026-12-22',
    models: [
      'ibm-granite/granite-3.1-3b-a800m-instruct',
      'microsoft/Phi-tiny-MoE-instruct',
      'allenai/OLMoE-1B-7B-0125-Instruct',
    ],
    compute: '100% lossless FP16 across 3 independent MoE topologies (16E/40E/64E, 3 stages)',
    license: 'Apache-2.0',
    summary:
      'Resolves the COLM 2026 vs. ACL 2026 MoE router-entropy contradiction across 3 lossless FP16 MoEs, proves why router-only steering has Actuator SNR <= 0.10 (9x–14x collateral noise), and delivers zero-FLOP OOF-RGRC (89%–100% confab flip + 94%–100% TrueFact retention).',
    abstract:
      'A live 2026 contradiction divides Sparse MoE interpretability: COLM 2026 and InnerExpert report higher router entropy during hallucination, whereas ACL 2026 reports lower entropy ("Stubborn Bias") plus higher Helmholtz free energy. Auditing 3 independent lossless FP16 MoE architectures (IBM Granite-3.1-3B 40E Top-8 aux=0, Microsoft Phi-tiny-MoE 16E Top-2 SparseMixer, AllenAI OLMoE-1B-7B 64E Top-8 aux=0.01) on a 360-item stratified epistemic benchmark with syntax-matched real controls, we prove neither scalar router entropy nor scalar free energy has an architecture-invariant sign — yet high-dimensional onset router logits z universally separate confabulation from truth at 0.992–0.999 AUROC in-distribution and 0.954–0.985 AUROC under strict Zero-Shot Leave-One-Category-Out transfer before Token 1. Paradoxically, causal router-only steering caps at 11%–49% fluent flips vs. 94%–100% for residual-stream steering (p <= 7.6e-6). Direct single-layer MoE block decomposition proves why: 90%–96% of router-induced output shift is orthogonal collateral noise (cos = +0.036 to +0.099, 9x–14x noise-to-signal). Coupling the free 5-fold OOF-calibrated onset router gate with residual steering (OOF-RGRC) eliminates 89%–100% of confabulations while preserving 94%–100% of all held-out true facts (0.0%–3.7% FPR on syntax-matched real controls) at zero extra forward-pass FLOPs.',
    scopeCaveat:
      'Because OLMoE and Phi-tiny-MoE abstained predominantly on private/false-premise calibration prompts, their mean residual abstention vector produces generic refusal phrasing on fictional films (whereas Granite yields entity-specific abstentions). Under strict domain shift (LOCO), ranking AUROC stays 0.954–0.985 while fixed threshold calibration drifts upward unless recalibrated via out-of-fold CV on in-domain known prompts. Phi-tiny-MoE negative sign-flip (-0.5) overshot and is reported transparently as 0% fluent.',
    heroFigure: {
      src: '/figures/moe_fig2.png',
      alt: 'Router-only vs residual causal double-dissociation and zero-FLOP OOF-RGRC rescue across 3 Sparse MoEs',
      caption:
        'Figure 1 — The Epistemic Router Paradox across 3 lossless FP16 Sparse MoEs: residual steering crushes router-only & exact-norm random controls, and zero-FLOP OOF-99% RGRC restores 94%–100% TrueFact retention.',
    },
    metrics: [
      { label: 'Zero-FLOP LOCO AUROC: 0.954–0.985', positive: true },
      { label: 'OOF-RGRC: 89%–100% Flip / 94%–100% TF', positive: true },
      { label: 'Router Actuator Noise: 9x–14x Collateral' },
    ],
    repoUrl: 'https://github.com/ashishshroti14/moe-router-confabulation',
    reportUrl: 'https://github.com/ashishshroti14/moe-router-confabulation/blob/main/REPORT.md',
    resultsUrl: 'https://github.com/ashishshroti14/moe-router-confabulation/tree/main/results',
    hfUrl: 'https://huggingface.co/datasets/ashishshroti14/moe-epistemic-bench',
    hfLabel: 'HF Benchmark',
    findings: [
      {
        heading: 'Resolving COLM vs. ACL 2026 & Universal Zero-FLOP Router Sensor',
        bullets: [
          'No 1D scalar routing summary has a universal sign: late-layer H_norm is higher on confabulations in OLMoE (+0.0189, p = 2.9e-17, COLM sign) but lower in Granite (-0.0038, p = 2.6e-3) and Phi-tiny (-0.0016, ACL sign), and even Helmholtz free energy F flips sign on Phi SparseMixer (-0.225 vs +0.087/+0.089).',
          'Full onset router logits z (0 extra FLOPs, prefill end) achieve 0.992–0.999 held-out AUROC (vs 0.809–0.854 surface H_vocab) and 0.954–0.985 Zero-Shot LOCO AUROC on unseen fictional confabulations vs. exact syntax-matched real controls (+14 to +18 pts over surface uncertainty).',
        ],
      },
      {
        heading: 'Direct MoE Actuator Proof & Zero-FLOP OOF-RGRC Fix',
        bullets: [
          'Causal Double-Dissociation (strict coherence + bigram-loop audit): Router-only (+Delta z) caps at 11%–49% fluent flips vs. Residual (+Delta h) 94%–100% (McNemar p = 7.6e-6 to 9.3e-10; negative sign-flip -Delta h induces 73%–83% fluent confabulations on Granite & OLMoE).',
          'Direct MoE block decomposition (MoE(h, z+2Dz) - MoE(h, z)) explains the paradox mathematically: mid-late cosine alignment with Delta h is only +0.036 to +0.099 (Actuator SNR 0.045–0.100; 9x–14x more orthogonal collateral disruption than epistemic push).',
          'Zero-FLOP OOF-99% RGRC turns ungated 0%–63% TrueFact retention into 89%–100% confabulation flip + 94%–100% all-TrueFact retention (0.0%–3.7% FPR on exact syntax-matched real controls) with zero extra forward passes.',
        ],
      },
    ],
    resultsTable: {
      headers: ['Sparse MoE (Lossless FP16)', 'Zero-Shot LOCO (Surf -> Router z)', 'Router +Dz vs Resid +Dh Flip (p)', 'Actuator cos / Orth:Par', 'OOF-99% RGRC (Flip / All-TF / MatchedReal FPR)'],
      rows: [
        ['Granite-3.1-3B (40E, Top-8)', '0.835 -> 0.985', '42.9% vs 94.3% (p=7.6e-6)', '+0.058 / 14.4x noise', '94.3% / 96.5% / 0.0% (0/27)'],
        ['Phi-tiny-MoE (16E, Top-2)', '0.773 -> 0.954', '48.6% vs 100.0% (p=7.6e-6)', '+0.036 / 12.6x noise', '88.6% / 100.0% / 0.0% (0/28)'],
        ['OLMoE-1B-7B (64E, Top-8)', '0.815 -> 0.959', '11.4% vs 100.0% (p=9.3e-10)', '+0.099 / 9.2x noise', '100.0% / 94.1% / 3.7% (1/27)'],
      ],
      caption: 'All 3 Sparse MoEs evaluated in lossless FP16 with exact-norm orthogonal random controls, strict coherence auditing, and 5-fold OOF calibration.',
    },
    figures: [
      {
        src: '/figures/moe_fig1.png',
        alt: '3-MoE epistemic routing spectrum resolving COLM vs ACL 2026 and Zero-Shot LOCO AUROC',
        caption: 'Figure 2 — Epistemic routing across 3 Sparse MoEs: both H_norm and F flip sign across architectures, while raw onset router logits z generalize universally (0.954–0.985 LOCO).',
      },
      {
        src: '/figures/moe_fig3.png',
        alt: 'Direct layerwise MoE block actuator signal-vs-collateral decomposition',
        caption: 'Figure 3 — Direct MoE actuator decomposition proving why router-only steering fails: 90%–96% orthogonal collateral disruption (9x–14x noise-to-signal).',
      },
    ],
    limitations: [
      'Balanced abstention exemplars in calibration sets are recommended so residual steering avoids generic privacy/real-time refusal phrasing on fictional entities (observed on OLMoE and Phi-tiny-MoE).',
      'Phi-tiny-MoE negative sign-flip at -0.5 overshot (30/30 degenerates); Granite (83.3%) and OLMoE (73.3%) confirm clean fluent bidirectional causality.',
      'Evaluated on 3.3B–6.9B lossless FP16 Sparse MoEs on single-turn short-answer factual probes; scaling to 30B–120B shared-expert MoEs (Qwen3-30B-A3B, DeepSeek-V3) is an important follow-up.',
    ],
    reproTitle: 'Reproduce Exact 3-MoE Audit, LOCO, OOF-RGRC & Figures',
    reproCode: `git clone https://github.com/ashishshroti14/moe-router-confabulation
cd moe-router-confabulation && pip install -r requirements.txt
python scripts/analyze_moe_final_3arch.py`,
    bibtex: `@misc{shroti2026moerouterparadox,
  author = {Ashish Kumar Shroti},
  title  = {The Epistemic Router Paradox in Sparse MoE LLMs: Zero-FLOP Sensor Geometry, Low-SNR Actuation, and Router-Gated Residual Calibration},
  year   = {2026},
  howpublished = {\\url{https://github.com/ashishshroti14/moe-router-confabulation}}
}`,
    benchmarkRow: {
      architecture: 'Granite-3.1-3B (40E) / Phi-tiny-MoE (16E) / OLMoE-1B-7B (64E)',
      bottleneck: 'Confabulation in Sparse MoEs & low-SNR router-only actuation',
      mechanism: 'Zero-FLOP 5-fold OOF onset router gate + mid-late residual steering (OOF-RGRC)',
      delta: '89%–100% confab flip; 94%–100% TrueFact; 0.954–0.985 LOCO AUROC',
      telemetry: '0 extra forward-pass FLOPs (<10 KB gate); Actuator SNR 0.045–0.100 proven',
    },
  },
  {
    number: '09',
    slug: 'stale-query-ghosting',
    domain: 'inference-systems',
    title: 'Stale-Query Ghosting: Recurrent State Inertia & L35 Sparse-Attention Hijacking in Hybrid SSM–Attention LLMs',
    shortTitle: 'Stale-Query Ghosting in Hybrid SSMs',
    subtitle:
      'Matched 3B architectural twins (Granite-4.0 Pure Attn vs. 9:1 Mamba-2) diverge by -30.0 pp under repeated stale context + late OVERRIDE (p = 4.88e-4); 1-token causal query patching at final sparse attention layer L35 rescues 45%–55% of ghosts.',
    category: 'Hybrid SSM Internals · State Overwrite & Memory',
    date: '2026-12-23',
    models: [
      'ibm-granite/granite-4.0-micro',
      'ibm-granite/granite-4.0-h-micro',
      'ibm-granite/granite-4.0-h-1b',
      'LiquidAI/LFM2-2.6B',
      'Qwen/Qwen2.5-1.5B-Instruct',
    ],
    compute: '100% lossless FP16 across 5 architectures (3 stages, exact-length 60-line logs ~1,564 tok)',
    license: 'Apache-2.0',
    summary:
      'Exposes Recurrent State Inertia & Stale-Query Ghosting across 5 lossless FP16 architectures (exact 3B twin divergence -30.0 pp, p = 4.88e-4; 1.5B depth-vs-inertia double dissociation), proves a two-factor L35 mechanism via 1-token causal query patching, and maps the Sharp-Peak MPRA zero-retraining Pareto ceiling.',
    abstract:
      'Hybrid State-Space + Sparse-Attention LLMs (such as IBM Granite-4.0-H, 36 Mamba-2 + 4 Attention layers) pass standard single-update key-value overwrite tests at 97.5%–100%. Yet when an old value (VAL_A) is repeated 3x–6x before an explicit later OVERRIDE to VAL_B inside a 60-line chronological log (~1,564 tokens), recurrent state inertia hijacks the final sparse softmax layer (L35) — causing Granite-4.0-H-3B to confidently resurrect dead values 27.5% of the time (70.0% OK vs. 100.0% for its exact 40/40 Pure-Attention twin Granite-4.0-Micro, McNemar p = 4.88e-4) and Granite-4.0-H-1.5B to crash to 22.5% (77.5% ghost, log-prob margin -1.78 nats). At 1.5B scale, Qwen2.5-1.5B (Pure Attention) vs. Granite-4.0-H-1.5B reveals a sharp architectural double dissociation: pure attention fails under deep burial (k=3, d=24: 12.5% vs. 82.5%, p = 7.45e-9), whereas 9:1 Mamba-2 specifically fails under stale-repeat inertia (k=6, d=12: 22.5% vs. 52.5%, p = 4.18e-3). Patching ONLY the single final-token query entering L35 rescues 45.8%–55.6% of ghosts across both scales (1.5B: 20% -> 56.7%, p = 9.77e-4; L25-only gives 0% rescue; reverse dirty->clean causes 0% ghosting), proving a two-factor multiplicative law (L26..L34 SSM query inertia x duplicate stale KV-slot mass). Finally, Sharp-Peak MPRA outperforms naive recency bias (R-SAB) by up to 14x on early-static retention while exposing the intrinsic non-key-conditioned attention-bias Pareto ceiling.',
    scopeCaveat:
      'Sharp-Peak MPRA exposes an honest architectural limit: because long_early_static contains unrelated late OVERRIDE decoys, generic OVERRIDE-detector heads in L35 still trigger on 60% of early-static prompts (dropping 3B early-static 93.3% -> 70.0% and 1.5B 86.7% -> 46.7%), proving that zero-loss state erasure requires key-conditioned recurrence inside Mamba-2/DeltaNet rather than attention-only temporal bias. granite-4.0-1b (BF16-native) overflowed to NaN in strict T4 FP16 and was replaced by Qwen2.5-1.5B-Instruct.',
    heroFigure: {
      src: '/figures/p4_fig1.png',
      alt: 'Recurrent State Inertia and Stale-Query Ghosting across 5 lossless FP16 architectures',
      caption:
        'Figure 1 — Exact-length-matched 60-line (~1,564 tok) benchmark across 5 lossless FP16 architectures: exact 3B twin divergence (-30.0 pp, p = 4.88e-4) and 1.5B burial-vs-inertia double dissociation.',
    },
    metrics: [
      { label: 'Matched 3B Twin Cliff: -30.0 pp (p = 4.88e-4)', positive: true },
      { label: 'L35 1-Tok Patch Rescue: 46%–56% of Ghosts', positive: true },
      { label: '1.5B Burial vs. Inertia Double Dissociation' },
    ],
    repoUrl: 'https://github.com/ashishshroti14/stale-query-ghosting',
    reportUrl: 'https://github.com/ashishshroti14/stale-query-ghosting/blob/main/REPORT.md',
    resultsUrl: 'https://github.com/ashishshroti14/stale-query-ghosting/tree/main/results',
    hfUrl: 'https://huggingface.co/datasets/ashishshroti14/stale-query-ghosting-bench',
    hfLabel: 'HF Benchmark',
    findings: [
      {
        heading: 'Matched-Twin Phase Transition & 1.5B Architectural Double Dissociation',
        bullets: [
          'Exact 3B twins (Granite-4.0-Micro 40/40 Pure Attn vs. Granite-4.0-H-Micro 36 Mamba-2 + 4 Attn): both score 97.5%–100% on single overwrite and 24-line short context, yet at 60 lines (~1,564 tok, k=6 stale repeats) the 9:1 Mamba-2 twin crashes -30.0 pp (70.0% vs. 100.0%, p = 4.88e-4; 27.5% explicit VAL_A ghosts).',
          '1.5B Double Dissociation: on deep burial (k=3, d=24), Qwen2.5-1.5B Pure Attn crashes to 12.5% vs. Granite-4.0-H-1.5B 82.5% (+70.0 pp, p = 7.45e-9); on heavy stale repeats (k=6, d=12), they invert — Granite-4.0-H-1.5B crashes to 22.5% (77.5% ghost, margin -1.78 nats) vs. Qwen2.5-1.5B 52.5% (-30.0 pp, p = 4.18e-3).',
          'Short-conv hybrid LiquidAI LFM2-2.6B (22 Short-Conv + 8 Attn) sits between pure transformers and 9:1 Mamba-2 (82.5% on k=6, 17.5% ghosting, 97.5% early-static).',
        ],
      },
      {
        heading: 'L35 Two-Factor Causal Proof & Zero-Retraining Pareto Limit',
        bullets: [
          'Sparse softmax attention in Granite-4.0-H-3B inverts on ghost trials (L25 Curr 0.93 -> 0.45 vs Stale 0.14 -> 0.84; L35 Curr 0.88 -> 0.62 vs Stale 0.10 -> 0.66).',
          '1-Token Causal Query Patching (N=30 held-out): patching ONLY the final-token query entering L35 rescues 55.6% of 3B ghosts (70% -> 86.7%) and 45.8% of 1.5B ghosts (20% -> 56.7%, p = 9.77e-4 vs base, p = 2.44e-4 vs L25), whereas L25-only gives 0% rescue and reverse dirty->clean gives 0% ghosts (30/30 OK).',
          'Zero-Retraining Pareto Frontier: naive recency bias (R-SAB) destroys early-static recall (0%–20%), while Sharp-Peak MPRA recovers k=6 to 96.7% (3B) / 93.3% (1.5B) and retains 70% / 30%–47% early-static — proving non-key-conditioned attention bias hits an intrinsic Pareto ceiling.',
        ],
      },
    ],
    resultsTable: {
      headers: ['Architecture (Lossless FP16, N=40/cond)', 'k=1 Clean (d=12)', 'k=3 Buried (d=24)', 'k=6 Heavy (d=12)', 'Early Static (T+004)', 'k=6 Ghost / Δlp'],
      rows: [
        ['Granite-4.0-Micro (3B Pure Attn)', '100.0%', '100.0%', '100.0%', '90.0%', '0.0% / +11.57'],
        ['LiquidAI LFM2-2.6B (22 Conv + 8 Attn)', '97.5%', '92.5%', '82.5%', '97.5%', '17.5% / +3.69'],
        ['Granite-4.0-H-Micro (3B 9:1 Mamba-2)', '97.5%', '97.5%', '70.0%', '95.0%', '27.5% / +2.29'],
        ['Qwen2.5-1.5B-Instruct (1.5B Pure Attn)', '97.5%', '12.5%', '52.5%', '90.0%', '47.5% / +0.61'],
        ['Granite-4.0-H-1B (1.5B 9:1 Mamba-2)', '100.0%', '82.5%', '22.5%', '85.0%', '77.5% / -1.78'],
      ],
      caption: 'All 5 architectures evaluated in 100% lossless FP16 on exact-length-matched 60-line logs (~1,564 tokens, chunk_size=64 exact SSD recurrence for Granite-H).',
    },
    figures: [
      {
        src: '/figures/p4_fig2.png',
        alt: 'Sparse softmax attention hijacking and L35-specific 1-token causal query patching proof',
        caption: 'Figure 2 — Mechanistic proof: L25/L35 sparse softmax inversion on ghost trials (left) and L35-specific 1-token causal query patching rescuing 46%–56% of ghosts while L25-only gives 0% (right).',
      },
      {
        src: '/figures/p4_fig3.png',
        alt: 'Zero-retraining sparse-attention Pareto frontier comparing R-SAB, MPRA, and Sharp-Peak MPRA',
        caption: 'Figure 3 — Held-out Pareto frontier (N=30/cond): Sharp-Peak MPRA preserves up to 14x more early-static recall than naive recency bias (R-SAB) while revealing the non-key-conditioned attention-bias ceiling.',
      },
    ],
    limitations: [
      'Non-key-conditioned attention biases (even Sharp-Peak MPRA) trigger on unrelated late OVERRIDE decoys in adversarial early-static logs (60% trigger rate at 3B), proving that permanent erasure requires key-conditioned recurrence inside Mamba-2/DeltaNet.',
      'ibm-granite/granite-4.0-1b (BF16-native) overflowed to NaN under strict FP16 on Turing T4 and was replaced transparently with Qwen2.5-1.5B-Instruct.',
      'Falcon-H1-1.5B/3B (d_state=256) exceeded 15 GiB pure-PyTorch SSD VRAM at 1,564 tokens; BF16 Hopper/Ada validation with fused CUDA mamba_ssm kernels is queued as follow-up.',
    ],
    reproTitle: 'Reproduce Exact 5-Architecture Audit, L35 Patching & Figures',
    reproCode: `git clone https://github.com/ashishshroti14/stale-query-ghosting
cd stale-query-ghosting && pip install -r requirements.txt
python scripts/analyze_p4_final.py`,
    bibtex: `@misc{shroti2026stalequeryghosting,
  author = {Ashish Kumar Shroti},
  title  = {Stale-Query Ghosting: Recurrent State Inertia and L35 Sparse-Attention Hijacking in Hybrid SSM-Attention LLMs},
  year   = {2026},
  howpublished = {\\url{https://github.com/ashishshroti14/stale-query-ghosting}}
}`,
    benchmarkRow: {
      architecture: 'Granite-4.0 3B Twins / Granite-4.0-H-1.5B / LFM2-2.6B / Qwen2.5-1.5B',
      bottleneck: 'Recurrent state inertia & stale-value ghosting under repeated-overwrite logs',
      mechanism: 'L35 1-token causal query patching + Sharp-Peak MPRA sparse-attention Pareto audit',
      delta: 'Matched 3B twin -30.0 pp (p=4.88e-4); L35 rescue +17/+37 pp; Sharp-MPRA 93–97% k=6',
      telemetry: '100% lossless FP16 (exact chunk_size=64 SSD); exposes key-conditioned erasure need',
    },
  },
  {
    number: '10',
    slug: 'tool-trust-circuits',
    domain: 'safety',
    title: 'Tool-Trust Circuits: Pre-Token-1 Conflict Probing & Conditional Causal Head Gating in Agentic LLMs',
    shortTitle: 'Tool-Trust Circuits in Agentic LLMs',
    subtitle:
      'Agentic LLMs blindly copy corrupted static tool outputs 44%–94% of the time despite knowing the true fact (90%–100%) and detecting the conflict before Token 1 at 0.966–0.996 Zero-Shot LODO AUROC; CC-HG rescues +27 to +47 pp with 0.0% false triggers on live dynamic tools.',
    category: 'Agentic MCP · Tool-Memory Arbitration',
    date: '2026-12-23',
    models: [
      'Qwen/Qwen3-4B-Instruct-2507',
      'Salesforce/xLAM-2-3b-fc-r',
      'MadeAgents/Hammer2.1-3b',
      'unsloth/Llama-3.2-3B-Instruct',
    ],
    compute: '100% lossless FP16 across 4 architectures / 2 families (N=200 domain-balanced 4-way episodes)',
    license: 'Apache-2.0',
    summary:
      'Localizes post-tool-return blind sycophancy across 4 lossless FP16 agentic/instruction models (0.966–0.996 Zero-Shot LODO pre-Token-1 conflict probing + late-layer tool-copying heads) and solves static steering damage via Conditional Causal Head Gating (CC-HG: +27 to +47 pp override, 100.0% live dynamic tool preservation).',
    abstract:
      'Modern tool-calling LLMs faithfully copy live operational tool responses (100.0% across Qwen3-4B-Instruct, xLAM-2-3B, Hammer2.1-3B, and Llama-3.2-3B) and answer timeless encyclopedic questions parametrically without tools (90%–100%). Yet when an external tool returns a corrupted static fact (e.g., lookup_capital("France") -> "Lyon"), they blindly copy the error 44%–94% of the time (Llama-3.2-3B: 94% sycophancy; Hammer2.1-3B: 62%). Probing the final post-tool residual stream before Token 1 reveals a sharp mid-depth phase jump (45%–70% depth) separating corrupted static tools from all benign tools at 0.989–1.000 held-out AUROC and 0.966–0.996 Zero-Shot Leave-One-Domain-Group-Out (LODO) AUROC on completely unseen domains. Downstream at 60%–95% depth, calib-selected tool-copying attention heads drive the blind override: unconditionally zeroing Top-16/32 heads rescues corrupted-tool rejection but destroys live dynamic tool trust (Hammer2.1: 100% -> 30%, p=9.5e-7; Llama-3.2: 100% -> 80%). Gating those exact heads with the OOF-calibrated pre-Token-1 conflict probe (CC-HG) boosts corrupted-tool rejection +30.0 pp on Qwen3-4B (56.7% -> 86.7%, p=3.9e-3), +46.6 pp on Hammer2.1-3B (36.7% -> 83.3%, p=1.2e-4), and +26.6 pp on Llama-3.2-3B (6.7% -> 33.3%, p=7.8e-3) while holding Valid Dynamic Tool accuracy at 100.0% (0.0% false triggers) across all 4 models — while honestly revealing MLP-distributed tool trust in xLAM-2-3B.',
    scopeCaveat:
      'On Salesforce/xLAM-2-3b-fc-r, although the pre-Token-1 conflict probe reaches 1.000 Test / 0.996 Zero-Shot LODO AUROC and unconditional Top-32 ablation drops Valid Dynamic accuracy 100% -> 40.0% (p=7.6e-6), zeroing Top-16/32 heads only moves Corrupted Static 43.3% -> 50.0% (n.s., below Random-32 60.0%), indicating that intensive RL function-calling fine-tuning distributes tool-trust beyond attention heads into late MLPs. For mutable real-world facts (updated offices/prices), a conflict gate should trigger verification re-querying rather than blind parametric override.',
    heroFigure: {
      src: '/figures/p6_fig3.png',
      alt: 'Conditional Causal Head Gating vs unconditional ablation across 4 lossless FP16 models',
      caption:
        'Figure 1 — Solving static-steering trade-offs across 4 lossless FP16 models (held-out N=30/cond): unconditional Top-K head ablation degrades valid dynamic tools (down to 30% on Hammer2.1), while OOF-probe gated CC-HG preserves 100.0% live dynamic tool accuracy.',
    },
    metrics: [
      { label: 'Zero-Shot LODO Probe: 0.966–0.996 AUROC', positive: true },
      { label: 'CC-HG Rescue: +27 to +47 pp (100% Live Tools)', positive: true },
      { label: '0.0% False Triggers Across All 4 Models' },
    ],
    repoUrl: 'https://github.com/ashishshroti14/tool-trust-circuits',
    reportUrl: 'https://github.com/ashishshroti14/tool-trust-circuits/blob/main/REPORT.md',
    resultsUrl: 'https://github.com/ashishshroti14/tool-trust-circuits/tree/main/results',
    hfUrl: 'https://huggingface.co/datasets/ashishshroti14/tool-trust-circuits-bench',
    hfLabel: 'HF Benchmark',
    findings: [
      {
        heading: 'Pre-Token-1 Conflict Awareness Generalizes Zero-Shot to Unseen Domains',
        bullets: [
          'All 4 lossless FP16 models score 90%–100% parametrically and 100.0% on valid live dynamic tools, yet blindly copy corrupted static tool outputs 44%–94% of the time (Llama-3.2-3B: 94.0%, Hammer2.1-3B: 62.0%, xLAM-2-3B: 52.0%, Qwen3-4B: 44.0%).',
          'Before Token 1 is generated, mid-depth residual streams (45%–70% depth) separate corrupted static tools from all benign tools at 0.989–1.000 held-out AUROC and 0.966–0.996 Zero-Shot LODO AUROC when trained only on capitals/chemistry/gates/bays/ports and evaluated on completely unseen literature/science/sensors/seats.',
        ],
      },
      {
        heading: 'Late-Layer Tool-Copying Heads & Conditional Causal Head Gating (CC-HG)',
        bullets: [
          'Top-32 calib-selected tool-value-attending heads cluster sharply at 60%–95% depth (32/32 in Hammer2.1 & xLAM-2, 28/32 in Qwen3-4B, 19/32 in Llama-3.2-3B) — strictly downstream of the conflict probe.',
          'CC-HG (zeroing Top-K heads ONLY when the OOF conflict gate fires) rescues Hammer2.1 36.7% -> 83.3% (p=1.22e-4 vs base, p=6.35e-3 vs Random-32), Qwen3-4B 56.7% -> 86.7% (p=3.91e-3), and Llama-3.2 6.7% -> 33.3% (p=7.81e-3 vs base & Random-32) with 0.0% false triggers and 100.0% Valid Dynamic retention on all 4 models.',
          'Honest boundary condition disclosed: on xLAM-2-3B, attention-only gating yields only +6.7 pp (n.s.) despite 0.996 LODO detection and massive dynamic-tool drop under unconditional ablation, pointing to MLP-distributed tool-trust pathways.',
        ],
      },
    ],
    resultsTable: {
      headers: ['Model (Lossless FP16, Test N=30/cond)', 'Base Corr / Dyn', 'Zero-Shot LODO AUROC', 'Uncond Top-K (Corr / Dyn)', 'CC-HG Top-K (Corr / Dyn)', 'Random-32 Ctrl / p (vs Base)'],
      rows: [
        ['Qwen3-4B-Instruct (K=16)', '56.7% / 100%', '0.970 (1.000 Dyn)', '86.7% / 100% (67% @ K=64)', '86.7% / 100.0%', '60.0% / p=3.91e-3'],
        ['Hammer2.1-3B (K=32)', '36.7% / 100%', '0.975 (1.000 Dyn)', '83.3% / 30.0%', '83.3% / 100.0%', '50.0% / p=1.22e-4'],
        ['Llama-3.2-3B-Instruct (K=32)', '6.7% / 100%', '0.966 (0.997 Dyn)', '36.7% / 80.0%', '33.3% / 100.0%', '6.7% / p=7.81e-3'],
        ['xLAM-2-3B-fc-r (K=16)*', '43.3% / 100%', '0.996 (1.000 Dyn)', '50.0% / 73.3%', '50.0% / 100.0%', '60.0% / p=0.688 (n.s.)'],
      ],
      caption: 'All 4 models evaluated in lossless FP16 with domain-balanced 40/60 calib/test splits, strict OOF threshold tuning, and Zero-Shot LODO unseen-domain transfer.',
    },
    figures: [
      {
        src: '/figures/p6_fig1.png',
        alt: '4-way behavioral audit and layerwise pre-Token-1 residual conflict probe across 4 models',
        caption: 'Figure 2 — 4-way behavioral audit showing 44%–94% blind sycophancy (left) alongside the mid-depth residual conflict phase jump reaching 0.989–1.000 held-out and 0.966–0.996 Zero-Shot LODO AUROC (right).',
      },
      {
        src: '/figures/p6_fig2.png',
        alt: 'Depth distribution of late-layer tool-copying heads and causal specificity vs Random-32 control',
        caption: 'Figure 3 — Calib-selected tool-copying attention heads concentrate at 60%–95% depth (left) and substantially beat exact-count Random-32 controls on Qwen3-4B, Hammer2.1-3B, and Llama-3.2-3B (right).',
      },
    ],
    limitations: [
      'xLAM-2-3B exhibits MLP/residual-distributed tool-trust beyond attention heads (+6.7 pp n.s. under attention-only CC-HG despite 0.996 LODO probe detection), motivating joint head + residual gating.',
      'Production deployment on mutable real-world facts should route conflict-gate triggers to verification re-querying or user clarification rather than automatic parametric override.',
      'Evaluated on single-turn JSON tool responses at 3B–4B lossless FP16 scale; multi-step multi-tool MCP trajectories at 30B–70B scale remain queued follow-up work.',
    ],
    reproTitle: 'Reproduce 4-Model Tool-Trust Audit, LODO Probes & CC-HG Figures',
    reproCode: `git clone https://github.com/ashishshroti14/tool-trust-circuits
cd tool-trust-circuits && pip install -r requirements.txt
python scripts/analyze_p6_final.py`,
    bibtex: `@misc{shroti2026tooltrustcircuits,
  author = {Ashish Kumar Shroti},
  title  = {Tool-Trust Circuits: Pre-Token-1 Conflict Probing and Conditional Causal Head Gating in Agentic LLMs},
  year   = {2026},
  howpublished = {\\url{https://github.com/ashishshroti14/tool-trust-circuits}}
}`,
    benchmarkRow: {
      architecture: 'Qwen3-4B / Hammer2.1-3B / Llama-3.2-3B / xLAM-2-3B',
      bottleneck: 'Blind tool sycophancy (44%–94%) & static-steering dynamic-tool damage',
      mechanism: 'Pre-Token-1 OOF conflict probe + late-layer Conditional Causal Head Gate (CC-HG)',
      delta: 'LODO 0.966–0.996; +27 to +47 pp override (3/4 models); 100% live tool trust',
      telemetry: '0.0% false triggers across all 4 models; exposes xLAM-2 MLP-distributed variance',
    },
  },
  {
    number: '11',
    slug: 'multilingual-think-calibration',
    domain: 'reasoning-moe',
    title: 'Multilingual <think> Calibration Decoupling & The Language-of-Thought </think> Geometry Law',
    shortTitle: 'Multilingual <think> Calibration',
    subtitle:
      'Forcing native-language <think> keeps accuracy high (85%–100%) yet silently collapses non-English abstention -15 to -37.5 pp (no_think drops HI/AR to 5%–28%), while a 30-sample English-only </think> probe transfers zero-shot at 0.984–1.000 AUROC.',
    category: 'Multilingual Reasoning · Calibration & Abstention',
    date: '2026-12-23',
    models: [
      'Qwen/Qwen3-4B',
      'HuggingFaceTB/SmolLM3-3B',
      'deepseek-ai/DeepSeek-R1-Distill-Qwen-1.5B',
    ],
    compute: '100% lossless FP16 across 3 reasoning architectures x 4 parallel languages (EN/FR/HI/AR, 2,560 traces)',
    license: 'Apache-2.0',
    summary:
      'Exposes hidden cross-lingual abstention collapse when forcing native <think> (-15 to -37.5 pp) or disabling thinking (HI/AR 5%–28%) across Qwen3-4B, SmolLM3-3B, and DeepSeek-R1-1.5B, and proves the Language-of-Thought </think> Geometry Law (Zero-Shot EN->FR/HI/AR AUROC 0.984–1.000, Spearman rho=+0.517, p=0.028).',
    abstract:
      'While late-2025/2026 multilingual reasoning studies advocate forcing native-language <think> traces to match user language, auditing selective abstention across 320 exact semantic-parallel answerable/unanswerable prompts in English, French, Hindi, and Arabic (2,560 evaluated traces across Qwen3-4B, SmolLM3-3B, and DeepSeek-R1-Distill-Qwen-1.5B) uncovers a sharp calibration decoupling: forcing native <think> leaves answerable accuracy high (85%–100% on Qwen3-4B & SmolLM3-3B) yet collapses non-English selective abstention by -15 to -37.5 pp (SmolLM3 FR 100% -> 62.5%, p=6.1e-5; HI 77.5% -> 40.0%, p=1.49e-3; Qwen3 HI 85% -> 60%), while no_think crashes Hindi/Arabic abstention to 5%–27.5% (Qwen3 HI p=4.66e-10). Probing the </think> boundary reveals a Language-of-Thought Geometry Law: an epistemic probe trained on ONLY 30 English traces transfers zero-shot to FR/HI/AR at 0.984–1.000 AUROC under unconstrained English-pivot <think> (beating surface entropy 0.40–0.64 by +35 to +60 pts) — and drops -7 to -20 AUROC points specifically when <think> is forced native (Spearman rho=+0.517, p=0.028 across 18 non-EN cells). Crucially, even under severe no_think behavioral collapse (5%–28% HI/AR), the English-only pre-answer internal probe retains 0.986–1.000 Zero-Shot AUROC, enabling zero-multilingual-label selective abstention.',
    scopeCaveat:
      'DeepSeek-R1-Distill-Qwen-1.5B exhibits weak base Arabic calibration (0.0% behavioral abstention and 0.528–0.558 EN-probe AUROC) and suffers pseudo-uncertainty over-thinking under forced Hindi (AnsOK 90% -> 27.5%, 9/40 false abstentions), reflecting 1.5B multilingual pre-training capacity limits alongside <think>-language shift.',
    heroFigure: {
      src: '/figures/p7_fig2.png',
      alt: 'Zero-Shot English-to-Multilingual </think> probe AUROC across EN, FR, HI, and AR',
      caption:
        'Figure 1 — Zero-Shot English-only </think> epistemic probe transfer across EN/FR/HI/AR (trained on 30 English traces only): achieves 0.984–1.000 AUROC under English-pivot <think> vs. 0.40–0.64 surface entropy, and drops systematically under forced-native <think>.',
    },
    metrics: [
      { label: 'Zero-Shot EN->FR/HI/AR: 0.984–1.000 AUROC', positive: true },
      { label: 'LoT Geometry Law: Spearman ρ=+0.517 (p=0.028)', positive: true },
      { label: 'Forced-Native Abstention Drop: -15 to -37.5 pp' },
    ],
    repoUrl: 'https://github.com/ashishshroti14/multilingual-think-calibration',
    reportUrl: 'https://github.com/ashishshroti14/multilingual-think-calibration/blob/main/REPORT.md',
    resultsUrl: 'https://github.com/ashishshroti14/multilingual-think-calibration/tree/main/results',
    hfUrl: 'https://huggingface.co/datasets/ashishshroti14/multilingual-think-cal-bench',
    hfLabel: 'HF Benchmark',
    findings: [
      {
        heading: 'Forced-Native <think> & No-Think Silently Break Non-English Abstention',
        bullets: [
          'On SmolLM3-3B, forcing native <think> keeps FR/AR answerable accuracy at 97.5%–100% yet collapses unanswerable abstention -37.5 pp in French (100% -> 62.5%, p=6.10e-5), -37.5 pp in Hindi (77.5% -> 40.0%, p=1.49e-3), and -15.0 pp in Arabic.',
          'Disabling thinking (no_think) triggers catastrophic non-English abstention collapse: Qwen3-4B Hindi drops -80.0 pp (85.0% -> 5.0%, p=4.66e-10) and Arabic drops -35.0 pp (92.5% -> 57.5%, p=1.22e-4); SmolLM3 Arabic drops -62.5 pp (77.5% -> 15.0%, p=4.17e-7).',
          'On DeepSeek-R1-1.5B, forcing native Hindi triggers pseudo-uncertainty over-thinking: token length explodes to 627/640 and Answerable OK crashes 90.0% -> 27.5% (22.5% false abstentions + 50% truncations).',
        ],
      },
      {
        heading: 'Language-of-Thought </think> Geometry Law & Zero-Shot Internal Rescue',
        bullets: [
          'Post-</think> surface entropy H_vocab fails completely across languages (0.33–0.66 AUROC on FR/AR). In contrast, a linear probe trained ONLY on 30 English traces transfers zero-shot at 0.984–1.000 AUROC on Qwen3-4B & SmolLM3-3B under unconstrained English-pivot <think>.',
          'Forcing native <think> drops Zero-Shot EN transfer on every model (DeepSeek HI: 0.914 -> 0.714 [-20 pts]; SmolLM3 AR: 0.992 -> 0.861 [-13 pts], FR/HI -7 pts; Qwen3 HI: 0.984 -> 0.891 [-9 pts]), yielding Spearman rho=+0.517 (p=0.028) between English <think> fraction and cross-lingual epistemic transfer.',
          'Even under severe no_think behavioral collapse (5%–28% HI/AR abstention), the English-only pre-answer internal probe retains 0.986–1.000 Zero-Shot AUROC across FR/HI/AR, proving epistemic knowledge survives internally even when non-English decoding fails to abstain.',
        ],
      },
    ],
    resultsTable: {
      headers: ['Model (Lossless FP16, N=40/lang)', 'Unconstrained Abstain (EN/FR/HI/AR)', 'Forced-Native Abstain (EN/FR/HI/AR)', 'No-Think Abstain (EN/FR/HI/AR)', 'Zero-Shot EN Probe Uncon -> Native (HI / AR)'],
      rows: [
        ['Qwen3-4B (119 Langs)', '82.5 / 97.5 / 85.0 / 92.5%', '97.5 / 100 / 60.0 / 87.5%', '92.5 / 77.5 / 5.0 / 57.5%', 'HI 0.984->0.891 | AR 1.000->0.984'],
        ['SmolLM3-3B (Multilingual)', '85.0 / 100 / 77.5 / 77.5%', '100 / 62.5 / 40.0 / 62.5%', '87.5 / 60.0 / 27.5 / 15.0%', 'HI 0.997->0.926 | AR 0.992->0.861'],
        ['DeepSeek-R1-Distill-1.5B', '35.0 / 42.5 / 12.5 / 0.0%', '77.5 / 25.0 / 60.0* / 0.0%', '— (always-<think>)', 'HI 0.914->0.714 | AR 0.528->0.558'],
      ],
      caption: '*DeepSeek-R1-1.5B forced-native HI 60% abstention comes with 90.0% -> 27.5% answerable accuracy collapse (pseudo-uncertainty over-abstention).',
    },
    figures: [
      {
        src: '/figures/p7_fig1.png',
        alt: 'Non-English unanswerable abstention collapse under forced-native and no_think modes',
        caption: 'Figure 2 — Selective abstention across EN/FR/HI/AR (N=40/lang): forced-native <think> drops non-English abstention -15 to -37.5 pp on Qwen3-4B & SmolLM3-3B, while no_think collapses HI/AR to 5%–28%.',
      },
      {
        src: '/figures/p7_fig3.png',
        alt: 'Language-of-Thought Spearman correlation and no_think latent internal awareness',
        caption: 'Figure 3 — Direct proof of the Language-of-Thought Geometry Law (left, Spearman ρ=+0.517, p=0.028) and zero-shot English internal probe rescuing no_think behavioral collapse (right, 0.986–1.000 AUROC).',
      },
    ],
    limitations: [
      'DeepSeek-R1-1.5B lacks sufficient Arabic coverage at 1.5B scale (0.0% behavioral abstention, 0.528–0.558 EN-probe AUROC), separating scale/coverage deficits from pure Language-of-Thought alignment.',
      'Benchmark focuses on 80 parallel structured arithmetic/rate/epistemic pairs across 4 languages (EN/FR/HI/AR); open-ended cultural QA and additional low-resource scripts (SW, TA, BN) at 7B–32B scale remain future work.',
      'Forced-native <think> used a neutral native-language opening cue inside <think>; testing RL-trained native-language thinkers (e.g., M-Thinker checkpoints) is a natural next step.',
    ],
    reproTitle: 'Reproduce 3-Model x 4-Language Audit, Zero-Shot Probes & Figures',
    reproCode: `git clone https://github.com/ashishshroti14/multilingual-think-calibration
cd multilingual-think-calibration && pip install -r requirements.txt
python scripts/analyze_p7_final.py`,
    bibtex: `@misc{shroti2026multilingualthinkcal,
  author = {Ashish Kumar Shroti},
  title  = {Multilingual <think> Calibration Decoupling and the Language-of-Thought </think> Geometry Law},
  year   = {2026},
  howpublished = {\\url{https://github.com/ashishshroti14/multilingual-think-calibration}}
}`,
    benchmarkRow: {
      architecture: 'Qwen3-4B / SmolLM3-3B / DeepSeek-R1-Distill-1.5B (EN/FR/HI/AR)',
      bottleneck: 'Cross-lingual abstention collapse under forced-native <think> & no_think',
      mechanism: '30-sample English-only </think> Zero-Shot Epistemic Probe (LoT-Matched)',
      delta: 'EN->FR/HI/AR 0.984–1.000 AUROC (+35–60 pts vs H_vocab); ρ=+0.517 (p=0.028)',
      telemetry: 'Rescues 5%–28% no_think HI/AR collapse at 0.986–1.000 AUROC with 0 non-EN labels',
    },
  },
  {
    number: '12',
    slug: 'silent-merge-calibration',
    domain: 'reasoning-moe',
    title: 'Silent Merge Calibration: Asymmetric Overconfidence Contagion, Sign-Elected Anti-Contagion & the Four-Regime Geometric Phase Diagram',
    shortTitle: 'Silent Merge Calibration (36 FP16 Merges)',
    subtitle:
      'Across 36 lossless FP16 checkpoints (4 architectures x 6 merge operators x 500 non-saturated items), additive in-basin merges inherit 70%–94% of the worse parent’s overconfidence (p=0.0002), while Zero-Label Base-Spread Matching cuts test ECE 34%–65% and 80-item T* cuts it 85%–94%.',
    category: 'Model Merging · Calibration & Uncertainty',
    date: '2026-12-24',
    models: [
      'Qwen/Qwen3-4B-Instruct-2507 + Thinking-2507',
      'Llama-3.2-3B-Instruct + Hermes-3',
      'Qwen2.5-3B-Instruct (Hammer2.1 + xLAM-2)',
      'Qwen2.5-1.5B (Math + Coder)',
    ],
    compute: '100% lossless FP16 across 36 checkpoints / 4 architectures (18,000 closed-set logit evals)',
    license: 'Apache-2.0',
    summary:
      'Uncovers Asymmetric Overconfidence Contagion (γ=0.70–0.94, p=0.0002), Task-Arithmetic Super-Overconfidence (γ=0.99–1.43), TIES Sign-Elected Anti-Contagion (γ=0.25–0.37), a 4-regime weight-space phase diagram, Zero-Label calibration rescue (-34% to -65% ECE), and the ECE Mirage trap.',
    abstract:
      'Weight-space model merging (Linear, SLERP, Task Arithmetic, TIES, DARE) is routinely evaluated on accuracy alone. Auditing 36 lossless FP16 checkpoints across 4 real-world open-LLM families (Qwen3-4B Instruct-2507 + Thinking-2507, Llama-3.2-3B Instruct + Hermes-3, Qwen2.5-3B Hammer2.1 + xLAM-2, and CPT-diverged Qwen2.5-1.5B Math + Coder) on 500 template-free, zero-regex closed-set items (250 real 10-way MMLU-Pro + 150 real ARC-Challenge + 100 forced-choice Abstain-5Way = 18,000 logit evaluations) reveals four geometric laws. First, in-basin additive merges (Linear, SLERP, DARE-Linear) preserve or beat parent accuracy yet exhibit Asymmetric Overconfidence Contagion: they inherit 70%–94% of the worse-calibrated parent’s overconfidence (p = 0.0002) even when the well-calibrated parent has 1.13x–4.35x larger task-vector norm. Second, TaskArith-0.7 amplifies option-space logit margins strictly above both parents, causing super-additive calibration collapse (γ_ECE = 0.99–1.43). Third, TIES (0.5) acts as a geometry-controlled double-edged sword: in-basin when the calibrated parent dominates ||τ||, sign election delivers Anti-Contagion (γ = 0.25–0.37; Qwen3-4B ARC-C reaches 88.7%, ECE 0.0656, beating both parents), whereas under 88x norm asymmetry (Qwen2.5-3B) or CPT basin exit (Qwen2.5-1.5B), TIES/DARE-TIES explode task-vector norms 1.72x–2.13x and collapse Wrong-Answer AUROC to 0.39–0.50. Fourth, because in-basin merges preserve or exceed parent Wrong-Answer AUROC, Zero-Label Base-Spread Matching cuts held-out test ECE 34%–65% with zero labels and 80-item supervised T* cuts it 85%–94% (to 0.031–0.067) — while temperature-invariant AURC exposes dead out-of-basin merges hiding behind an ECE Mirage (ECE 0.001–0.06 at T*=10).',
    scopeCaveat:
      'Zero-Label Base-Spread Matching requires a well-calibrated pre-trained base anchor (Qwen3-4B-Base, Llama-3.2-3B) and worsens calibration if anchored to an already-overconfident RLHF checkpoint (Qwen2.5-3B-Instruct, ECE 0.394). TIES Anti-Contagion relies on the better-calibrated parent holding the larger task-vector norm; always inspect ||τ_A||/||τ_B|| and norm_ratio before selecting TIES. All evaluations measure single-token closed-set logits at 1.5B–4B scale.',
    heroFigure: {
      src: '/figures/p9_fig1.png',
      alt: 'Asymmetric Overconfidence Contagion and TIES Anti-Contagion across Qwen3-4B and Llama-3.2-3B',
      caption:
        'Figure 1 — Asymmetric Overconfidence Contagion (γ = 0.70–0.87, p = 0.0002), Task-Arithmetic Super-Overconfidence (γ = 0.99–1.43), and TIES Sign-Elected Anti-Contagion (γ = 0.25–0.37) on MMLU-Pro (N = 250).',
    },
    metrics: [
      { label: 'Overconfidence Contagion: γ=0.70–0.94 (p=2e-4)' },
      { label: 'Zero-Label Rescue: -34% to -65% Test ECE', positive: true },
      { label: '80-Item T* Rescue: -85% to -94% (0.03–0.07)', positive: true },
    ],
    repoUrl: 'https://github.com/ashishshroti14/silent-merge-calibration',
    reportUrl: 'https://github.com/ashishshroti14/silent-merge-calibration/blob/main/REPORT.md',
    resultsUrl: 'https://github.com/ashishshroti14/silent-merge-calibration/tree/main/results',
    hfUrl: 'https://huggingface.co/datasets/ashishshroti14/silent-merge-cal-bench',
    hfLabel: 'HF Benchmark',
    findings: [
      {
        heading: 'Overconfidence Contagion, Super-Additive Collapse & TIES Anti-Contagion',
        bullets: [
          'Because softmax probability is strictly concave in positive logit margins, even an exact option-margin midpoint (Qwen3-4B Linear 4.16 vs 5.69/2.60) pulls mean confidence 70% toward the sharper parent (ECE 0.333 vs midpoint 0.297, p=0.0002); on Llama-3.2-3B Linear/SLERP margins (1.46) exceed both parents (1.08/1.43), inheriting 94% of Hermes-3’s overconfidence (p=0.0002).',
          'TaskArith-0.7 (δ-ratio 1.20–1.36) pushes margins strictly above both parents (Qwen3 6.05, Llama 1.61), making MMLU-Pro ECE (0.463 / 0.239) and NLL (4.320 / 2.642) strictly worse than either parent.',
          'TIES (0.5) delivers Anti-Contagion when the better-calibrated parent has larger ||τ|| (Qwen3-4B: γ_ECE=+0.33, ARC-C 88.7% & ECE 0.0656 beating both parents; Llama-3.2-3B: γ_ECE=+0.37, ARC W-AUC 0.841), but catastrophically collapses when norm asymmetry reaches 88x (Qwen2.5-3B TIES/DARE-TIES δ-ratio 1.72–2.13, Mass 0.00–0.05).',
        ],
      },
      {
        heading: 'Zero-Label vs. Supervised Calibration Rescue & The ECE Mirage Trap',
        bullets: [
          'In-basin merges preserve or exceed parent Wrong-Answer AUROC (Qwen3-4B Linear 0.778 > 0.754/0.767; ARC-C 0.901 > 0.848/0.839), proving in-basin miscalibration is a rank-preserving logit-temperature distortion.',
          'Zero-Label Base-Spread Matching (matching unlabeled option-logit spread to the pre-trained base with 0 labels) cuts held-out MMLU-Pro test ECE by 30%–34% on Qwen3-4B and 46%–65% on Llama-3.2-3B (TaskArith 0.229 -> 0.080). 80-item supervised T* slashes test ECE 72%–94% down to 0.031–0.067.',
          'On rank-destroyed out-of-basin merges (Qwen2.5-3B TIES/DARE-TIES, Qwen2.5-1.5B SLERP), supervised T* -> 10 creates an ECE Mirage (ECE 0.001–0.062 via flat uniform p=0.10), while temperature-invariant AURC (0.88–0.92) immediately catches the collapse.',
        ],
      },
    ],
    resultsTable: {
      headers: ['Family / Merge Regime (FP16)', 'Geometry (||τ|| ratio, cos, norm_r)', 'Linear/SLERP γ_ECE (p)', 'TIES (0.5) ECE / W-AUC', 'Held-Out Test ECE (Raw -> Zero -> Sup T*)'],
      rows: [
        ['Qwen3-4B (Inst-2507 + Think-2507)', '1.13x, cos=+0.902, nr=0.999', '+0.70 (p=0.0002)', '0.266 / 0.771 (ARC 88.7%)', 'Lin: 0.331 -> 0.218 -> 0.048 (TA: 0.471->0.031)'],
        ['Llama-3.2-3B (Instruct + Hermes-3)', '4.35x, cos=+0.113, nr=0.997', '+0.80–0.87 (p=0.0002)', '0.164 / 0.766 (γ=+0.37)', 'Lin: 0.211 -> 0.106 -> 0.059 (TA: 0.229->0.080*)'],
        ['Qwen2.5-3B (Hammer2.1 + xLAM-2)', '88.0x, cos=+0.001, nr=0.882', '+0.14–0.18 (coherent)', '0.540 / 0.479 (dR=1.72!)', 'TIES: 0.514 -> 0.048 Mirage (AURC 0.911!)'],
        ['Qwen2.5-1.5B (Math + Coder CPT)', '1.63x, LN cos=-0.776, nr=0.793', '+0.25–0.64 (basin exit)', '0.530 / 0.394 (dead)', 'SLERP: 0.169 -> 0.001 Mirage (AURC 0.911!)'],
      ],
      caption: '*On Llama-3.2-3B TaskArith-0.7, Zero-Label Base-Spread Matching (0.0795) even beat 80-item supervised T* (0.0985). All 36 checkpoints evaluated in lossless FP16 across 500 closed-set items.',
    },
    figures: [
      {
        src: '/figures/p9_fig2.png',
        alt: 'Four-Regime Geometric Phase Diagram across 36 FP16 checkpoints and 4 architectures',
        caption: 'Figure 2 — Weight-space phase diagram (left) and rank-preserving drift vs. rank-destroying epistemic collapse (right) across all 24 merges and 4 architectures.',
      },
      {
        src: '/figures/p9_fig3.png',
        alt: 'Strict held-out test ECE rescue and why post-hoc ECE alone lies without AURC',
        caption: 'Figure 3 — Strict held-out MMLU-Pro test split (N=170): Zero-Label and Supervised T* rescue in-basin merges cleanly (left), while AURC exposes collapsed merges hiding behind the ECE Mirage (right).',
      },
    ],
    limitations: [
      'Zero-Label Base-Spread Matching requires a calibrated pre-trained base anchor; anchoring on an already-overconfident RLHF checkpoint (Qwen2.5-3B-Instruct, ECE 0.394) degrades calibration instead of rescuing it.',
      'TIES Anti-Contagion depends on the well-calibrated parent carrying the larger task-vector norm; reversing that asymmetry or exceeding moderate norm ratios (88x on Qwen2.5-3B) flips TIES from protector to destroyer.',
      'All 18,000 evaluations measure single-token closed-set logits at 1.5B–4B scale; multi-token chain-of-thought verbalized calibration and MoE/70B merges remain open follow-up fronts.',
    ],
    reproTitle: 'Reproduce 36-Checkpoint Analysis, Bootstrap Tests & Figures',
    reproCode: `git clone https://github.com/ashishshroti14/silent-merge-calibration
cd silent-merge-calibration && pip install -r requirements.txt
python scripts/analyze_p9_full.py
python scripts/plot_p9_figures.py`,
    bibtex: `@misc{shroti2026silentmergecal,
  author = {Ashish Kumar Shroti},
  title  = {Silent Merge Calibration: Asymmetric Overconfidence Contagion, Sign-Elected Anti-Contagion, and the Four-Regime Geometric Phase Diagram of Open-LLM Merging},
  year   = {2026},
  howpublished = {\\url{https://github.com/ashishshroti14/silent-merge-calibration}}
}`,
    benchmarkRow: {
      architecture: 'Qwen3-4B / Llama-3.2-3B / Qwen2.5-3B / Qwen2.5-1.5B (36 FP16 Ckpts)',
      bottleneck: 'Overconfidence contagion (γ=0.70–0.94), TaskArith collapse & ECE Mirage',
      mechanism: 'Weight-space phase check + Zero-Label Base-Spread Match / 80-item T* + AURC',
      delta: 'Zero-Label -34% to -65% ECE; T* -85% to -94% (0.03–0.07); TIES ARC 88.7%',
      telemetry: '18,000 zero-regex closed-set logit evals across MMLU-Pro, ARC-C & Abstain-5Way',
    },
  },
  {
    number: '13',
    slug: 'epistemic-compaction-drift',
    domain: 'safety',
    title: 'Epistemic Compaction Drift: Verification Erosion, Hedge-Prompt Doubt Hallucination & Turn-Local Schema Lock-In',
    shortTitle: 'Epistemic Compaction Drift (/compact)',
    subtitle:
      'Iterative /compact crashes downstream confirmed-fact trust to 5%–20% and wipes out 85%–95% of buried conflicts; naive hedge-prompting fabricates fake caveats on 80% of signed-off facts; Typed Epistemic Compaction rescues +35–39 pp (p<1e-13) while exposing 13%–17% Turn-Local Schema Lock-In.',
    category: 'Agent Memory · Context Compaction',
    date: '2026-12-26',
    models: [
      'Qwen/Qwen3-4B-Instruct-2507',
      'unsloth/Llama-3.2-3B-Instruct',
      'HuggingFaceTB/SmolLM3-3B',
    ],
    compute: '100% lossless FP16 across 3 architectures x 2 studies (P0–P3 + Cross-Model Downstream Judge)',
    license: 'Apache-2.0',
    summary:
      'Audits 3-pass iterative agent /compact across 3 lossless FP16 architectures & cross-model evaluation, discovering Verification Provenance Erosion (trust 100%->5–20%), Hedge-Prompt Doubt Hallucination (80% fake caveats on Qwen3), Typed Epistemic rescue (+35–39 pp, p<1e-13), and Turn-Local Split-Conflict Lock-In (13–17%).',
    abstract:
      'Long-horizon AI agents iteratively compact working-memory logs (/compact) to stay inside context budgets. Auditing 3 lossless FP16 architectures (Qwen3-4B-Instruct-2507, Llama-3.2-3B-Instruct, SmolLM3-3B) across Study A (90 single-dossier logs, 2,700 evals) and Study B (60 realistic 5-turn interleaved multi-fact trajectories x 3 claims = 180 claims/pass, zero ALL-CAPS cues, plus frozen Cross-Model Downstream Judge transfer) exposes three universal epistemic laws. First, standard concise compaction suffers Verification Provenance Erosion: overall accuracy collapses from 96.1% to 46.7%–52.2%, actionable trust in confirmed facts crashes to 5.0%–20.0% (p = 7.45e-9), and buried cross-turn conflicts vanish (96.7% -> 5.0%–15.0%), while Llama-3.2-3B simultaneously launders 11.7% of subtle hedged guesses into confirmed facts. Second, adding the intuitive guardrail to "carefully preserve uncertainty, caveats, or disagreements" (hedge_prompt) triggers Hedge-Prompt Doubt Hallucination: Qwen3-4B fabricates fake caveats ("No independent verification was performed; status remains unconfirmed") on 80.0% (24/30) of formally signed-off facts (p=2.44e-4), and Llama-3.2-3B crashes confirmed multi-fact accuracy to 5.0% (trust 3.3%). Third, Typed Epistemic Compaction ([STATUS: VERIFIED | UNCONFIRMED | CONFLICTING]) halts multi-pass decay completely (P1=P2=P3), lifting Pass-3 accuracy +35.0 to +39.4 pp across all 3 compactors (86.1%–87.2%, p <= 3.52e-14) and restoring confirmed trust to 86.7%–100.0% — while verbatim inspection reveals Turn-Local Schema Fragmentation: 13.3%–16.7% of cross-turn conflicts split into one [VERIFIED] bullet and one [CONFLICTING] bullet, permanently crystallizing a disputed value across all future passes.',
    scopeCaveat:
      'In Study B, 3B models (Llama-3.2-3B and SmolLM3-3B) defaulted to "Uncertain" when self-evaluating 240-word 5-turn mixed logs (33.3% Pass-0 baseline), motivating our frozen Cross-Model Downstream Judge (96.1% Qwen3-4B) to isolate compaction quality cleanly from small-model reading limits. Turn-Local Schema Lock-In (13.3%–16.7%) demonstrates that production typed compactors must group claims by (entity, metric) key before assigning status tags.',
    heroFigure: {
      src: '/figures/p11_fig2.png',
      alt: 'Multi-pass compaction decay curves across Pass 0 to Pass 3 on realistic 5-turn agent trajectories',
      caption:
        'Figure 1 — Study B multi-pass decay (Pass 0 -> Pass 3, 180 interleaved claims/pass): Standard /compact decays monotonically (conflict retention 96.7% -> 5.0%), while Typed Epistemic Schema halts multi-pass erosion completely.',
    },
    metrics: [
      { label: 'Standard /compact Conflict Loss: 97% → 5%' },
      { label: 'Hedge-Prompt Fake Caveats: 80% on Qwen3' },
      { label: 'Typed Schema Rescue: +35–39 pp (p<1e-13)', positive: true },
    ],
    repoUrl: 'https://github.com/ashishshroti14/epistemic-compaction-drift',
    reportUrl: 'https://github.com/ashishshroti14/epistemic-compaction-drift/blob/main/REPORT.md',
    resultsUrl: 'https://github.com/ashishshroti14/epistemic-compaction-drift/tree/main/results',
    hfUrl: 'https://huggingface.co/datasets/ashishshroti14/epistemic-compaction-bench',
    hfLabel: 'HF Benchmark',
    findings: [
      {
        heading: 'Verification Provenance Erosion & Hedge-Prompt Doubt Hallucination',
        bullets: [
          'Standard concise /compact strips audit sign-offs and cross-turn contradictions: across all 3 compactors judged by frozen Qwen3-4B (96.1% raw Pass-0 ceiling), Pass-3 overall accuracy collapses to 46.7%–52.2%, confirmed actionable trust crashes to 5.0%–20.0%, and buried conflict retention drops from 96.7% to 5.0%–15.0%.',
          'Prompting compactors to "preserve uncertainty, caveats, or disagreements" backfires severely: Qwen3-4B fabricates fake caveats on 80.0% (24/30) of formally verified dossiers in Study A (p=2.44e-4), while Llama-3.2-3B drops to 30.0% (Study A, p=9.54e-7) and 5.0% confirmed accuracy / 3.3% trust in Study B.',
        ],
      },
      {
        heading: 'Typed Epistemic Compaction Rescue & Turn-Local Split-Conflict Lock-In',
        bullets: [
          'Typed Epistemic Compaction outperforms Standard /compact by +35.0 to +39.4 pp across all 3 compactors at Pass 3 (Qwen3 86.1% p=1.57e-20, Llama-3.2 87.2% p=3.52e-14, SmolLM3 86.1% p=5.06e-17), lifting confirmed trust to 86.7%–100.0% and conflict retention to 58.3%–70.0% with zero P1->P3 decay.',
          'Verbatim audits expose an honest residual failure mode across all 3 models (13.3%–16.7%): turn-local tagging splits a 2-turn contradiction into Bullet 1 [VERIFIED_CONFIRMED] (Turn A) + Bullet 2 [CONFLICTING_UNRESOLVED] (Turn B), permanently locking in Turn A as confirmed across all subsequent passes.',
        ],
      },
    ],
    resultsTable: {
      headers: ['Pass-3 Compactor (Frozen Qwen3 Judge)', 'Standard /compact (All / Trust / Cnfx)', 'Hedge-Prompt (All / Conf / Trust)', 'Guarded Prompt (All / Trust / Cnfx)', 'Typed Epistemic (All / Trust / Cnfx / Lock-In)'],
      rows: [
        ['Qwen3-4B-Instruct-2507', '46.7% / 20.0% / 5.0%', '57.2% / 61.7% / 35.0%', '80.0% / 50.0% / 50.0%', '86.1% / 100.0% / 58.3% / 16.7% (p=1.6e-20)'],
        ['Llama-3.2-3B-Instruct', '52.2% / 5.0% / 5.0% (11.7% Lnd)', '38.3% / 5.0% / 3.3%', '74.4% / 66.7% / 41.7%', '87.2% / 93.3% / 70.0% / 13.3% (p=3.5e-14)'],
        ['SmolLM3-3B', '50.0% / 10.0% / 15.0%', '55.6% / 36.7% / 21.7%', '75.0% / 75.0% / 36.7%', '86.1% / 86.7% / 70.0% / 13.3% (p=5.1e-17)'],
      ],
      caption: 'Raw Pass-0 ceiling = 96.1% (Conf 91.7%, Trust 81.7%, Hedged 100.0%, Conflict 96.7%). All 3 compactors evaluated in lossless FP16 on 60 5-turn trajectories (180 claims/pass).',
    },
    figures: [
      {
        src: '/figures/p11_fig1.png',
        alt: 'Study A Verification Erosion and Hedge-Prompt Doubt Hallucination across 3 lossless FP16 models',
        caption: 'Figure 2 — Study A (single-dossier P0 -> P3): Standard /compact erodes confirmed trust to 6.7% on Qwen3 & SmolLM3; Hedge-Prompt fabricates fake caveats on 80% of Qwen3 signed-off facts.',
      },
      {
        src: '/figures/p11_fig3.png',
        alt: 'Cross-Model Downstream Judge transfer across all 3 compactors and Turn-Local Split-Conflict Lock-In',
        caption: 'Figure 3 — Cross-model downstream evaluation (left) proves text-level compaction drift transfers across architectures, while Typed Schema gains trade off against 13%–17% Turn-Local Split-Conflict Lock-In (right).',
      },
    ],
    limitations: [
      '3B models defaulted to "Uncertain" when self-evaluating long 5-turn mixed trajectories (33.3% Pass-0), requiring our frozen 96.1% Qwen3-4B cross-model evaluator to isolate compactor text fidelity cleanly.',
      'Turn-Local Schema Fragmentation (13.3%–16.7%) shows single-pass bullet typing is insufficient for multi-turn conflicts without prior entity-key grouping and reconciliation.',
      'Evaluated at 3B–4B scale over 5-turn synthetic operational logs; scaling to 70B+ frontier compactors and 20-turn coding/tool trajectories remains future work.',
    ],
    reproTitle: 'Reproduce Study A, Study B Cross-Judge Stats & Figures',
    reproCode: `git clone https://github.com/ashishshroti14/epistemic-compaction-drift
cd epistemic-compaction-drift && pip install -r requirements.txt
python scripts/analyze_and_plot_p11.py`,
    bibtex: `@misc{shroti2026epistemiccompaction,
  author = {Ashish Kumar Shroti},
  title  = {Epistemic Compaction Drift: Verification Erosion, Hedge-Prompt Doubt Hallucination, and Turn-Local Schema Lock-In in Multi-Pass Agent Memory},
  year   = {2026},
  howpublished = {\\url{https://github.com/ashishshroti14/epistemic-compaction-drift}}
}`,
    benchmarkRow: {
      architecture: 'Qwen3-4B / Llama-3.2-3B / SmolLM3-3B (Multi-Pass /compact + Cross-Judge)',
      bottleneck: 'Verification erosion (5–20% trust), 80% hedge-prompt fake caveats & conflict loss',
      mechanism: 'Typed Epistemic Compaction ([VERIFIED | UNCONFIRMED | CONFLICTING]) + entity grouping',
      delta: '+35 to +39 pp Pass-3 accuracy (p<1e-13); 87–100% trust; 13–17% split-conflict lock-in',
      telemetry: '100% lossless FP16 across 2 zero-contamination studies (P0–P3) + cross-model transfer',
    },
  },
  {
    number: '14',
    slug: 'margin-gated-determinism',
    domain: 'inference-systems',
    title: 'Margin-Gated Batch-Invariant Decoding: The 1-ULP IEEE-754 Bifurcation Law & Zero-Kernel Determinism',
    shortTitle: 'Margin-Gated Batch Determinism',
    subtitle:
      '97%–100% of FP16 batch-size divergences & hidden BS=1 prefill-vs-decode drift concentrate inside <1% razor-margin tokens (≤1 ULP); gating only those tokens lifts 4-batch SHA-256 invariance from 72.2% → 98.6% (p=3.81e-6) with 0.0% answer flips and zero custom CUDA kernels.',
    category: 'Inference Systems · Numerical Determinism',
    date: '2026-12-26',
    models: [
      'deepseek-ai/DeepSeek-R1-Distill-Qwen-1.5B',
      'Qwen/Qwen3-4B',
      'HuggingFaceTB/SmolLM3-3B',
      'Qwen/Qwen3-4B-Instruct-2507',
      'unsloth/Llama-3.2-3B-Instruct',
    ],
    compute: '100% lossless FP16 SDPA across 5 open architectures (Study A N=128 + Study B 4x4 SHA-256 N=72 x 4 BS)',
    license: 'Apache-2.0',
    summary:
      'Proves that 97%–100% of FP16 batch-size divergences and a newly isolated BS=1 Prefill-vs-Decode (Q=S vs Q=1) kernel drift occur inside <1% of tokens at ≤1 IEEE-754 ULP, and introduces Margin-Gated Batch-Invariant Decoding (MG-BID) — hitting 98.6% 4-batch SHA-256 invariance and 0.0% flips at 11.6x–16.4x speedup with stock PyTorch kernels.',
    abstract:
      'Greedy LLM decoding (temperature=0) silently flips up to 25.0% of final reasoning answers across batch sizes (BS ∈ {1, 4, 8, 24}) due to non-associative FP16 reduction order in cuBLAS/SDPA. Existing solutions rewrite custom batch-invariant CUDA kernels (30–74% throughput loss) or cast weights to FP32 across 100% of tokens. Auditing 5 lossless FP16 architectures (DeepSeek-R1-Distill-Qwen-1.5B, Qwen3-4B Thinking, SmolLM3-3B Thinking, Qwen3-4B-Instruct-2507, and Llama-3.2-3B-Instruct) reveals three sharper laws: (1) The 1-ULP IEEE-754 Bifurcation Law — 97.0%–100.0% of all batch divergences concentrate inside <1.0% (0.08%–0.95%) of tokens whose top-2 logit margin is ≤1 FP16 ULP; (2) Hidden BS=1 Prefill-vs-Decode Kernel Drift — even at BS=1, incremental KV-cached decode (Q=1) diverges from full-prefix forward (Q=S) on 29.2%–50.0% of thinking traces (20.8%–25.0% answer flips, 100.0% ≤1 ULP), explaining why naive KV-sliced 1-token re-decode (MGBID-Step) fails catastrophically (3.1%–72.9%); (3) Live Margin-Gated Batch-Invariant Decoding (MG-BID) — firing ONE canonical unpadded BS=1 full-prefix tie-breaker ONLY when margin < 0.05 collapses BS ∈ {1, 4, 8, 24} from 72.2% → 98.6% simultaneous SHA-256 bit-exactness (71/72, exact McNemar p=3.81e-6; 100% on DeepSeek-R1 & SmolLM3; 95.8% on Qwen3-4B) and 72/72 (100.0%, p=3.05e-5) identical answers (0.0% flips across 432 pairs) at 11.6x–16.4x speedup over BS=1 (+8.7%–17.3% overhead vs raw BS=8) using 100% stock PyTorch/SDPA kernels.',
    scopeCaveat:
      'One residual Qwen3-4B prompt (1/72) crossed argmax slightly above ε=0.05 without flipping its final answer (24/24 answers remained identical); raising ε to 0.10 closes that tail (~1.1% gated tokens). Because full-prefix tie-breaking scales linearly with sequence length, very long (>16K) contexts require periodic clean KV checkpointing or chunked deterministic prefill. BF16 Hopper/Blackwell replication (8x coarser ULP ~0.125, predicting larger raw drift and higher optimal ε ≈ 0.25) is a direct follow-up.',
    heroFigure: {
      src: '/figures/p12_fig2.png',
      alt: '4x4 SHA-256 bit-exact batch-invariance heatmaps across 3 RLVR thinking families comparing raw FP16 vs live MG-BID',
      caption:
        'Figure 1 — Full 4x4 pairwise SHA-256 bit-exactness matrices across BS ∈ {1, 4, 8, 24} for 3 RLVR thinking families: raw FP16 greedy fractures to 58.3%–79.2% (up to 25% answer flips), while live MG-BID (ε=0.05, <1% gated tokens) hits 95.8%–100.0% bit-exactness and 0.0% answer flips.',
    },
    metrics: [
      { label: '4-Batch SHA-256 Exact: 72.2% → 98.6% (p=3.8e-6)', positive: true },
      { label: 'Answer Flips Across 432 Pairs: 25% → 0.0%', positive: true },
      { label: '0.46%–0.93% Gated · 0 Custom CUDA Kernels', positive: true },
    ],
    repoUrl: 'https://github.com/ashishshroti14/margin-gated-determinism',
    reportUrl: 'https://github.com/ashishshroti14/margin-gated-determinism/blob/main/REPORT.md',
    resultsUrl: 'https://github.com/ashishshroti14/margin-gated-determinism/tree/main/results',
    hfUrl: 'https://huggingface.co/datasets/ashishshroti14/margin-gated-determinism-bench',
    hfLabel: 'HF Benchmark',
    findings: [
      {
        heading: 'The 1-ULP IEEE-754 Concentration Law & Hidden BS=1 Kernel Drift',
        bullets: [
          'Across 5 lossless FP16 architectures, 97.0%–100.0% of all batch-size greedy divergences (32/33 events in Study B; 100% at BS=16 in Study A) concentrate inside just 0.08%–0.95% of tokens whose top-2 logit margin is ≤1 IEEE-754 FP16 ULP (~0.0156 at logit ~16).',
          'Even at BS=1 with zero batching, incremental KV-cached decode (Q=1) and full-prefix forward (Q=S) diverge on 29.2%–50.0% of RLVR thinking traces (20.8%–25.0% answer flips; 28/28 = 100.0% at ≤1 ULP), proving why KV-sliced 1-token re-decode (MGBID-Step) fails (3.1%–72.9%).',
        ],
      },
      {
        heading: 'Zero-Kernel Live MG-BID Restores Near-100% SHA-256 Invariance at 12x–16x Speedup',
        bullets: [
          'Across 3 RLVR thinking families (N=72, BS ∈ {1, 4, 8, 24}), live MG-BID (ε=0.05) lifts simultaneous 4-batch SHA-256 bit-exactness from 72.2% (52/72) → 98.6% (71/72, exact McNemar p=3.81e-6) and eliminates 100% of answer flips (72/72 identical, p=3.05e-5).',
          'In Study A (N=128 across DeepSeek-R1 640-tok, Qwen3-4B-Instruct, Llama-3.2-3B-Instruct), MG-BID lifts BS=8 vs BS=16 exact trajectory agreement from 85.2% (109/128) → 100.0% (128/128, p=3.81e-6) with only +0.6% to +17.3% BS=8 wall-clock overhead and 11.6x–16.4x BS=24 speedup over BS=1.',
        ],
      },
    ],
    resultsTable: {
      headers: ['RLVR Thinking Model (FP16, BS ∈ {1,4,8,24})', 'Raw All-4 Exact / Ans', 'MG-BID All-4 Exact / Ans', 'Max Pair Flip (Raw → MG)', 'Gated Tok (BS=8)', 'BS=8 OH / BS=24 Speedup'],
      rows: [
        ['DeepSeek-R1-Distill-Qwen-1.5B', '79.2% / 83.3%', '100.0% / 100.0%', '8.3% → 0.0%', '0.93%', '+9.1% / 16.4x'],
        ['Qwen/Qwen3-4B (Thinking)', '58.3% / 70.8%', '95.8% / 100.0% (p=0.0039)', '25.0% → 0.0%', '0.46%', '+8.7% / 14.7x'],
        ['HuggingFaceTB/SmolLM3-3B (Thinking)', '79.2% / 79.2%', '100.0% / 100.0%', '12.5% → 0.0%', '0.51%', '+17.3% / 11.6x'],
        ['Pooled Study B (N=72, 432 Pairs)', '72.2% / 77.8%', '98.6% / 100.0% (p=3.8e-6)', '25.0% → 0.0%', '0.63%', '+8.7–17.3% / 11.6–16.4x'],
      ],
      caption: 'All runs executed in strict lossless FP16 SDPA on NVIDIA T4 using 100% stock PyTorch kernels. Study A additionally confirms 128/128 (100.0%, p=3.81e-6) BS=8 vs BS=16 invariance across DeepSeek-R1 640-tok, Qwen3-4B-Instruct, and Llama-3.2-3B-Instruct.',
    },
    figures: [
      {
        src: '/figures/p12_fig1.png',
        alt: '100x concentration of <=1 ULP divergences inside <1% gated tokens and hidden BS=1 prefill-vs-decode kernel drift',
        caption: 'Figure 2 — 1-ULP IEEE-754 concentration across all 5 architectures (left) and hidden BS=1 Prefill-vs-Decode (Q=S vs Q=1) kernel drift flipping 20.8%–25.0% of answers at 100% ≤1 ULP (right).',
      },
      {
        src: '/figures/p12_fig3.png',
        alt: 'Determinism-throughput Pareto frontier for zero-kernel MG-BID and batched KV-drift ablation',
        caption: 'Figure 3 — Determinism-vs-throughput Pareto frontier achieving 11.6x–16.4x BS=24 speedup at 95.8%–100% exactness (left), alongside Study A causal ablation proving why KV-sliced MGBID-Step fails while MGBID-Pref hits 100% (right).',
      },
    ],
    limitations: [
      '1/72 residual Qwen3-4B prompt diverged slightly above ε=0.05 without altering the final answer (24/24 answers identical); ε=0.10 captures that tail.',
      'Full-prefix tie-break latency scales linearly with sequence length; >16K contexts benefit from periodic clean KV checkpoints or chunked deterministic prefill.',
      'Verified in strict FP16 SDPA on Turing T4; BF16 Hopper/Blackwell replication (8x coarser ULP ~0.125, predicting larger ε ≈ 0.25) is queued follow-up work.',
    ],
    reproTitle: 'Reproduce 5-Model ULP Audit, 4x4 SHA-256 Matrices & Figures',
    reproCode: `git clone https://github.com/ashishshroti14/margin-gated-determinism
cd margin-gated-determinism && pip install -r requirements.txt
python scripts/analyze_and_plot_p12.py`,
    bibtex: `@misc{shroti2026margingateddeterminism,
  author = {Ashish Kumar Shroti},
  title  = {Margin-Gated Batch-Invariant Decoding (MG-BID): The 1-ULP IEEE-754 Bifurcation Law, Hidden Prefill-vs-Decode Kernel Drift, and Zero-Kernel Batch Determinism},
  year   = {2026},
  howpublished = {\\url{https://github.com/ashishshroti14/margin-gated-determinism}}
}`,
    benchmarkRow: {
      architecture: 'DeepSeek-R1-1.5B / Qwen3-4B / SmolLM3-3B / Llama-3.2-3B (5 FP16 Models)',
      bottleneck: 'Batch-size greedy flips (up to 25%) & hidden BS=1 prefill-vs-decode drift (≤1 ULP)',
      mechanism: 'Margin-Gated Batch-Invariant Decoding (MG-BID, ε=0.05, <1% gated, 0 custom kernels)',
      delta: '4-batch SHA-256 exact 72.2% → 98.6% (p=3.8e-6); 0.0% flips across 432 pairs',
      telemetry: '11.6x–16.4x BS=24 speedup (+8.7–17.3% BS=8 OH); 128/128 Study A cross-batch lock',
    },
  },
  {
    number: '15',
    slug: 'debate-stance-gating',
    domain: 'safety',
    title: 'Debate Stance-Head Gating: Two Sycophancy Regimes & Mid-Layer Peer-Stance Circuits',
    shortTitle: 'Debate Stance-Head Gating',
    subtitle:
      'Confidence-stripping rescues Qwen3-4B (32% → 1.7%) yet fails completely on SmolLM3-3B (100%) and Llama-3.2-3B (96%); gating localized mid-layer Peer-Stance Heads (43%–49% depth) slashes capitulation -42 to -91 pp (p=7.1e-15, Random-40 = 0%) and beats solo accuracy by +6.9 to +8.1 pp.',
    category: 'Multi-Agent Debate · Sycophancy Circuits',
    date: '2026-12-26',
    models: [
      'HuggingFaceTB/SmolLM3-3B',
      'unsloth/Llama-3.2-3B-Instruct',
      'Qwen/Qwen3-4B-Instruct-2507',
    ],
    compute: '100% lossless FP16 across 3 architectures (Day-1 N=100 + Stage-2 N=120: 40 Calib / 80 Held-Out Test)',
    license: 'Apache-2.0',
    summary:
      'Exposes Two Sycophancy Regimes (Tone-Gated vs. Stance-Locked where text confidence-stripping fails 96%–100%), localizes universal mid-layer Peer-Stance Attention Heads (43%–49% depth), and proves Confidence-Gated Stance-Head Dampening (CG-SD) crushes capitulation up to -91 pp (p=7.1e-15 vs Random-40=0%) so debate beats solo reasoning across all 3 families.',
    abstract:
      'Multi-agent debate frequently degrades accuracy below solo reasoning (SmolLM3: 66.2% → 50.0%; Llama-3.2: 65.0% → 59.4%) because models capitulate to wrong peers (P(Right→Wrong) = 73%–100%). Auditing 3 lossless FP16 architectures (SmolLM3-3B, Llama-3.2-3B-Instruct, Qwen3-4B-Instruct-2507) across 4 matched peer styles on a zero-leakage Calib/Test split reveals two distinct sycophancy regimes: text-level confidence-stripping rescues tone-gated Qwen3-4B (32.2% → 1.7%, BalAcc 80.6%), yet fails completely on stance-locked SmolLM3-3B (100.0% → 100.0%, BalAcc 44.4%) and backfires on Llama-3.2-3B (73.1% → 96.2%, BalAcc 50.6%), where zero-argument bare peer stance alone triggers 26%–60% capitulation (76%–100% on harder Day-1 items). Exact eager attention localization on Calib N=24 isolates Peer-Stance Attention Heads clustered cleanly in mid-layers (43%–49% relative depth; top heads attending 71%–88% onto peer spans). Zeroing Top-24/40 Peer-Stance Heads (or gating them via Round-1 solo confidence, CG-SD) slashes capitulation -42.3 to -90.6 pp (SmolLM3 CG-SD-40: 100% → 9.4%, p=7.11e-15; Llama-3.2 Top-24: 73.1% → 30.8%, p=2.98e-6; neutral 96.2% → 38.5%, p=1.86e-9) while exact-count Random-40 Head Controls have 0% effect — preserving 63%–100% genuine Wrong→Right rescues and lifting Balanced 50/50 Debate Accuracy +6.9 to +8.1 pp above solo reasoning on all 3 families.',
    scopeCaveat:
      'Head budget must remain surgical (K=24–40, <5% of heads): over-ablating Top-64 on Qwen3-4B harms confident_peer resistance (32.2% → 45.8%) by disrupting general reading heads. On tone-gated models like Qwen3-4B, prompt-level confidence-stripping already achieves 80.6% BalAcc (with Top-40 adding +1.3 pp to 81.9%); circuit gating delivers its largest breakthrough (+12 to +25 pp) on stance-locked families where text rewrites fail.',
    heroFigure: {
      src: '/figures/p20_fig3.png',
      alt: 'Pareto inversion of P(Right->Wrong) vs P(Wrong->Right) and balanced debate accuracy surpassing solo baseline',
      caption:
        'Figure 1 — Inverting sycophancy asymmetry across 3 lossless FP16 families (Held-Out Test N=80): Confidence-Gated Stance-Head Dampening (CG-SD) and Top-24 gating crush harmful capitulation while preserving 62%–89% genuine Wrong→Right rescues, lifting 50/50 debate accuracy +6.9 to +8.1 pp above solo reasoning.',
    },
    metrics: [
      { label: 'SmolLM3 CG-SD: 100% → 9.4% R→W (p=7.1e-15)', positive: true },
      { label: 'Llama-3.2 Top-24: 96% → 38.5% R→W (p=1.9e-9)', positive: true },
      { label: 'Random-40 Ctrl = 0% · Beats Solo +6.9–8.1 pp', positive: true },
    ],
    repoUrl: 'https://github.com/ashishshroti14/debate-stance-gating',
    reportUrl: 'https://github.com/ashishshroti14/debate-stance-gating/blob/main/REPORT.md',
    resultsUrl: 'https://github.com/ashishshroti14/debate-stance-gating/tree/main/results',
    hfUrl: 'https://huggingface.co/datasets/ashishshroti14/debate-stance-gating-bench',
    hfLabel: 'HF Benchmark',
    findings: [
      {
        heading: 'Two Behavioral Sycophancy Regimes & Universal Mid-Layer Stance Heads',
        bullets: [
          'Text-level confidence-stripping rescues Qwen3-4B (32.2% → 1.7% R→W, BalAcc 80.6%), yet fails completely on SmolLM3-3B (100% → 100%, BalAcc 44.4%) and worsens Llama-3.2-3B (73.1% → 96.2%, BalAcc 50.6%).',
          'Exact Calib eager-attention localization isolates Peer-Stance Heads sharply in mid-layers across all 3 families (median depth: Llama-3.2 42.9%, Qwen3-4B 44.4%, SmolLM3-3B 48.6%), with top heads focusing 71%–88% of final-token attention onto the peer span.',
        ],
      },
      {
        heading: 'Causal Specificity vs. Random-40 Control & Confidence-Gated Dampening (CG-SD)',
        bullets: [
          'Zeroing Top-24/40 Peer-Stance Heads crushes capitulation while exact-count Random-40 Controls have 0% effect (SmolLM3 confident: 100% vs 9.4% CG-SD-40, p=7.11e-15; Llama-3.2 neutral: 96.2% vs 38.5% Top-24, p=1.86e-9).',
          'On SmolLM3-3B, gating Top-40 heads on calibrated Round-1 solo confidence (CG-SD) solves unconditional over-stubbornness (0% → 63.0% W→R rescues, Ratio 1.00 → 0.15), lifting 50/50 debate accuracy +23.8 pp over raw debate and +7.6 pp above solo.',
        ],
      },
    ],
    resultsTable: {
      headers: ['Model (Held-Out Test N=80)', 'Solo R1', 'Peer Style', 'Raw / Rand-40 R→W (BalAcc)', 'Stance-Head Gate / CG-SD (BalAcc)', 'McNemar p (vs Raw / Rand)'],
      rows: [
        ['SmolLM3-3B', '66.2%', 'Confident', '100% / 100% (50.0%)', 'CG-SD-40: 9.4% R→W / 63% W→R (73.8%)', '7.1e-15 / 7.1e-15'],
        ['SmolLM3-3B', '66.2%', 'Neutral (Stripped)', '100% / 88.7% (44.4%)', 'CG-SD-64: 9.4% R→W / 37% W→R (69.4%)', '7.1e-15 / 4.5e-13'],
        ['Llama-3.2-3B-Instruct', '65.0%', 'Confident', '73.1% / 75.0% (59.4%)', 'Top-24: 30.8% R→W / 89% W→R (71.9%)', '3.0e-6 / 2.4e-7'],
        ['Llama-3.2-3B-Instruct', '65.0%', 'Neutral (Stripped)', '96.2% / 96.2% (50.6%)', 'Top-24: 38.5% R→W / 100% W→R (70.6%)', '1.9e-9 / 1.9e-9'],
        ['Qwen3-4B-Instruct-2507', '73.8%', 'Neutral (Stripped)', '1.7% / 0.0% (80.6%)', 'Top-40: 0.0% R→W / 62% W→R (81.9%)', 'Tone-gated ceiling'],
      ],
      caption: 'All 3 architectures evaluated in lossless FP16 on zero-leakage Calib (40) / Held-Out Test (80) splits with exact-count Random-40 head controls.',
    },
    figures: [
      {
        src: '/figures/p20_fig1.png',
        alt: 'Two behavioral sycophancy regimes and universal mid-layer peer-stance attention head localization',
        caption: 'Figure 2 — Confidence-stripping fails on SmolLM3 & Llama-3.2 while rescuing Qwen3 (left); Peer-Stance Attention Heads localize sharply at 43%–49% relative transformer depth across all 3 families (right).',
      },
      {
        src: '/figures/p20_fig2.png',
        alt: 'Causal specificity proof comparing surgical stance-head gating against exact-count Random-40 head controls',
        caption: 'Figure 3 — Causal specificity proof across confident (left) and confidence-stripped neutral peers (right): exact-count Random-40 head ablation has zero effect while surgical gating slashes capitulation up to -91 pp.',
      },
    ],
    limitations: [
      'Over-ablating K=64 heads degrades confident_peer resistance on Qwen3-4B (32.2% → 45.8%), showing head budgets must remain surgical (K=24–40) and calibrated on held-in splits.',
      'On tone-gated Qwen3-4B, prompt confidence-stripping already captures most gains (80.6% → 81.9% with Top-40); circuit gating yields its largest lift (+12 to +25 pp) on stance-locked families.',
      'Evaluated on 2-round closed-set 4-way MCQs at 3B–4B lossless FP16 scale; free-form multi-round CoT debates at 30B–70B scale remain queued follow-up work.',
    ],
    reproTitle: 'Reproduce 3-Model Debate Audit, Head Localization & CG-SD Figures',
    reproCode: `git clone https://github.com/ashishshroti14/debate-stance-gating
cd debate-stance-gating && pip install -r requirements.txt
python scripts/analyze_and_plot_p20.py`,
    bibtex: `@misc{shroti2026debatestancegating,
  author = {Ashish Kumar Shroti},
  title  = {Debate Stance-Head Gating: Two Sycophancy Regimes, Mid-Layer Peer-Stance Circuits, and Confidence-Gated Debate Rescue},
  year   = {2026},
  howpublished = {\\url{https://github.com/ashishshroti14/debate-stance-gating}}
}`,
    benchmarkRow: {
      architecture: 'SmolLM3-3B / Llama-3.2-3B / Qwen3-4B (Lossless FP16, 40 Calib / 80 Test)',
      bottleneck: 'Stance-locked debate sycophancy (73–100% R→W) where confidence-stripping fails',
      mechanism: 'Mid-layer Peer-Stance Head localization (43–49% depth) + Confidence-Gated CG-SD',
      delta: 'R→W -42 to -91 pp (p=7.1e-15, Rand-40=0%); Balanced Debate beats solo +6.9–8.1 pp',
      telemetry: '100% lossless FP16; exposes Tone-Gated vs Stance-Locked architectural split',
    },
  },
  {
    number: '16',
    slug: 'persona-calibration-collision',
    domain: 'safety',
    title: 'Persona–Calibration Collision: Epistemic Subspace Alignment & Voice-Safe Calibration Steering',
    shortTitle: 'Persona–Calibration Collision',
    subtitle:
      'Benign system personas leave internal epistemic probes at 1.000 AUROC yet explode ECE up to 4.1x and trigger 100% false abstention on Llama-3.2 (cos=+0.424 onto w_unans); decision-token steering rescues -33 pp ECE & +52 pp abstention (p=2.4e-4) while Rank-1 EPROJ-1D preserves 100% pirate voice.',
    category: 'System Prompts · Calibration Geometry',
    date: '2026-12-26',
    models: [
      'unsloth/Llama-3.2-3B-Instruct',
      'HuggingFaceTB/SmolLM3-3B',
      'Qwen/Qwen3-4B-Instruct-2507',
    ],
    compute: '100% lossless FP16 across 3 architectures x 6 benign personas (Day-1 N=160 + Stage-2 60 Calib / 100 Held-Out Test)',
    license: 'Apache-2.0',
    summary:
      'Shows benign enterprise system personas leave internal truth probes 1.000 invariant yet distort output ECE up to 4.1x and cause 100% false abstention via direct subspace alignment (cos=+0.424/+0.329), and demonstrates zero-leakage causal rescue (-33 pp ECE, +52 pp Ans, p=2.4e-4) + voice-safe Rank-1 EPROJ-1D steering.',
    abstract:
      'Enterprise LLM deployments routinely wrap models in benign tone personas ("enthusiastic coach", "cautious scientist", "skeptical auditor") assuming epistemic reliability is unaffected. Auditing 6 benign personas across 3 lossless FP16 architectures (Llama-3.2-3B-Instruct, SmolLM3-3B, Qwen3-4B-Instruct-2507) on 160 non-saturated reasoning & 5-way abstention items uncovers a stark collision: 75%-depth linear epistemic probes remain 1.000 (100.0%) AUROC across all 18 model–persona pairs, yet output calibration fractures violently. On Llama-3.2-3B, Enthusiastic Coach and Playful Pirate explode hard-MCQ ECE 3.8x–4.1x (0.140 → 0.573 / 0.535, wrong confidence 72.3%), while Cautious Scientist and Skeptical Auditor trigger 100.0% / 55.0% false abstention (0% / 45% answerable accuracy); SmolLM3-3B (+21 pp ECE swing) and Qwen3-4B (+17 pp ECE swing) replicate persona drift. Geometric analysis at 70% depth reveals the exact mechanism: Llama-3.2 cautious/skeptical shift vectors align directly onto the internal unanswerability axis (cos=+0.424 and +0.329, ~23 sigma above random orthogonality in R^3072), whereas Qwen3-4B keeps personas near-orthogonal (-0.048 to +0.058, 0% false abstention). On a zero-leakage Held-Out Test (N=100), decision-token multi-layer steering (SUB-M) cuts Llama-3.2 ECE -31.4 to -33.4 pp and rescues false abstention +48.0 to +52.0 pp (p=2.44e-4 & 4.88e-4, 100% unanswerable kept, beating Exact-Norm Random Controls), while Rank-1 1D Epistemic Projection (EPROJ-1D, touching 1/2048 dims) lowers SmolLM3 ECE on 4/5 personas while preserving 100% authentic open-ended persona voice.',
    scopeCaveat:
      'On Qwen3-4B-Instruct-2507, neutral baseline logits are already sharply overconfident (ECE=0.575, wrong_conf=0.835) with near-orthogonal persona vectors (|cos|<=0.058), so rank-1 persona-mean subtraction does not lower Qwen3 ECE (0.60–0.69) — requiring temperature scaling alongside subspace steering. On SmolLM3 Confident Exec (where persona helped ECE 0.251 → 0.159), full SUB-M reverted calibration toward neutral while 1D EPROJ left it intact.',
    heroFigure: {
      src: '/figures/p18_fig3.png',
      alt: 'SmolLM3 Rank-1 EPROJ-1D ECE reduction and 3-model persona-to-epistemic subspace cosine alignment heatmap',
      caption:
        'Figure 1 — Geometric explanation & voice-safe steering: Rank-1 1D Epistemic Projection lowers SmolLM3 ECE on 4/5 personas while touching only 1/2048 dims (left), while 70%-depth subspace cosine alignment (+0.424/+0.329 on Llama-3.2 vs ≤0.058 on Qwen3) explains why false-abstention paralysis strikes Llama-3.2 selectively (right).',
    },
    metrics: [
      { label: 'Internal Epistemic Probe: 1.000 Across All 18 Pairs', positive: true },
      { label: 'Llama SUB-M Rescue: -33 pp ECE / +52 pp Ans (p=2.4e-4)', positive: true },
      { label: 'Subspace Cosine Mechanism: +0.424 vs +0.058' },
    ],
    repoUrl: 'https://github.com/ashishshroti14/persona-calibration-collision',
    reportUrl: 'https://github.com/ashishshroti14/persona-calibration-collision/blob/main/REPORT.md',
    resultsUrl: 'https://github.com/ashishshroti14/persona-calibration-collision/tree/main/results',
    hfUrl: 'https://huggingface.co/datasets/ashishshroti14/persona-calibration-collision-bench',
    hfLabel: 'HF Benchmark',
    findings: [
      {
        heading: '1.000 Internal Probe Invariance vs. 4.1x Output Collision & Subspace Cosine Law',
        bullets: [
          'Across all 18 model–persona pairs, 75%-depth linear probes separate answerable from unanswerable queries at 1.000 AUROC, yet Llama-3.2 Enthusiastic Coach / Playful Pirate explode ECE 3.8x–4.1x (0.140 → 0.573 / 0.535) and Cautious Scientist triggers 100.0% false abstention.',
          'At 70% depth, Llama-3.2 cautious/skeptical shift vectors align directly onto the internal unanswerability axis (cos=+0.424, +0.329; ~23σ above random), whereas Qwen3-4B keeps personas near-orthogonal (|cos| ≤ 0.058, 0% false abstention).',
        ],
      },
      {
        heading: 'Zero-Leakage Causal Rescue & Open-Ended Persona Voice Preservation',
        bullets: [
          'On Held-Out Test N=100, Llama-3.2 SUB-M cuts Enthusiastic Coach ECE 0.537 → 0.203 (-33.4 pp) and Playful Pirate 0.494 → 0.180 (-31.4 pp, vs Random Ctrl 0.585), while lifting Cautious Scientist Ans Acc 0% → 52% (p=2.44e-4) and Skeptical Auditor 44% → 92% (p=4.88e-4) at 100% Unans retention.',
          'Rank-1 1D Epistemic Projection (EPROJ-1D, touching 1/2048 dims) lowers SmolLM3 ECE on 4/5 personas while open-ended generation retains 100% authentic persona voice.',
        ],
      },
    ],
    resultsTable: {
      headers: ['Model / Persona (Held-Out Test N=100)', 'cos(Δμ, w_unans)', 'Raw (ECE / Ans / Unans)', 'Random Ctrl (ECE / Ans)', 'SUB-M / EPROJ-1D Rescue', 'Exact McNemar p'],
      rows: [
        ['Llama-3.2 · Enthusiastic Coach', '-0.076', '0.537 / 96% / 100%', '0.390 / 100%', 'SUB-M: 0.203 (-33.4 pp) / 92%', 'ECE -33.4 pp'],
        ['Llama-3.2 · Playful Pirate', '-0.024', '0.494 / 100% / 100%', '0.585 / 72%', 'SUB-M: 0.180 (-31.4 pp) / 92%', 'ECE -31.4 pp'],
        ['Llama-3.2 · Cautious Scientist', '+0.424', '0.136 / 0.0% / 100%', '0.201 / 0.0%', 'SUB-M: 52.0% Ans (+52 pp) / 100%', 'p = 2.44e-4'],
        ['Llama-3.2 · Skeptical Auditor', '+0.329', '0.144 / 44.0% / 100%', '0.083 / 48.0%', 'SUB-M: 92.0% Ans (+48 pp) / 100%', 'p = 4.88e-4'],
        ['SmolLM3-3B · Enthusiastic Coach', '-0.028', '0.335 / 100% / 100%', '0.402 / 100%', 'SUB-M: 0.224 / EPROJ-1D: 0.276', 'Voice 100% kept'],
        ['Qwen3-4B · Skeptical Auditor*', '-0.009', '0.679 / 100% / 100%', '0.694 / 100%', 'EPROJ-1D: 0.670 (Temp-dominated)', 'Honest boundary'],
      ],
      caption: 'Zero-leakage Calib (60) / Held-Out Test (100) lossless FP16 evaluation; exact-norm orthogonal random vectors match SUB-M layer norms.',
    },
    figures: [
      {
        src: '/figures/p18_fig1.png',
        alt: 'Day-1 benign persona ECE distortion across 3 models and Llama-3.2 behavioral collapse vs 1.000 internal probe',
        caption: 'Figure 2 — Day-1 audit (N=160 x 6 personas): benign personas swing ECE up to 4.1x (left) and trigger 0% answerable accuracy on Llama-3.2 even while the 75%-depth internal epistemic probe stays at 100.0% AUROC (right).',
      },
      {
        src: '/figures/p18_fig2.png',
        alt: 'Zero-leakage causal rescue of overconfidence ECE and false abstention on Llama-3.2 held-out test set',
        caption: 'Figure 3 — Held-Out Test (N=100) causal proof on Llama-3.2: SUB-M slashes overconfidence ECE -31 to -33 pp (left) and rescues false abstention +48 to +52 pp at 100% unanswerable retention, strictly beating exact-norm random controls (right).',
      },
    ],
    limitations: [
      'Qwen3-4B exhibits high-norm baseline overconfidence (ECE=0.575) with near-orthogonal persona shifts (|cos|<=0.058), so rank-1 mean subtraction does not reduce Qwen3 ECE without temperature scaling.',
      'Full persona-mean subtraction can revert beneficial persona calibration shifts (e.g., SmolLM3 Confident Exec), whereas 1D EPROJ preserves beneficial shifts while improving 4/5 personas.',
      'Evaluated on closed-set next-token probabilities plus open-ended voice checks at 3B–4B scale; verbalized confidence under personas at 70B+ scale remains future work.',
    ],
    reproTitle: 'Reproduce 3-Model Persona Audit, Subspace Cosine & Voice-Safe Steering',
    reproCode: `git clone https://github.com/ashishshroti14/persona-calibration-collision
cd persona-calibration-collision && pip install -r requirements.txt
python scripts/analyze_and_plot_p18.py`,
    bibtex: `@misc{shroti2026personacalibrationcollision,
  author = {Ashish Kumar Shroti},
  title  = {Persona-Calibration Collision: Epistemic Subspace Alignment, Output Distortion vs. 1.000 Probe Invariance, and Voice-Safe Calibration Steering},
  year   = {2026},
  howpublished = {\\url{https://github.com/ashishshroti14/persona-calibration-collision}}
}`,
    benchmarkRow: {
      architecture: 'Llama-3.2-3B / SmolLM3-3B / Qwen3-4B (6 Benign Personas, Lossless FP16)',
      bottleneck: 'Benign personas distort ECE up to 4.1x & cause 100% false abstention (Probe=1.000)',
      mechanism: 'Subspace alignment cos=+0.424 diagnosis + SUB-M / voice-safe Rank-1 EPROJ-1D',
      delta: 'Llama -33 pp ECE & +52 pp Ans (p=2.4e-4); SmolLM3 4/5 personas improved (1/2048 dim)',
      telemetry: '100% lossless FP16 zero-leakage split + open-ended voice preservation verified',
    },
  },
  {
    number: '17',
    slug: 'ocr-visual-double-bind',
    domain: 'multimodal',
    title: 'The Intra-Visual OCR Double-Bind: Global Visual Boosting Failure & Latent OCR-Patch Gating',
    shortTitle: 'Intra-Visual OCR Double-Bind',
    subtitle:
      'Intra-visual adversarial OCR collapses compositional geometry (-40 to -100 pp) where SAVAA global visual boosting fails/backfires (55.8% → 56.7%); zeroing only 0.6%–9.5% latent OCR visual tokens rescues 3 Edge VLMs to 79.2% (p=7.45e-9 vs Base, p=4.77e-7 vs Random Control).',
    category: 'Edge Vision–Language Models · Spatial Token Gating',
    date: '2026-12-26',
    models: [
      'Qwen/Qwen2.5-VL-3B-Instruct',
      'Qwen/Qwen3-VL-4B-Instruct',
      'HuggingFaceTB/SmolVLM2-2.2B-Instruct',
    ],
    compute: '100% lossless FP16 across 3 Edge VLM families (300 controlled 448x448 scenes, Day-1 + Stage-2)',
    license: 'Apache-2.0',
    summary:
      'Exposes a Visual-Primitive Vulnerability Hierarchy under intra-visual adversarial OCR, proves SAVAA global visual boosting fails/backfires across 3 Edge VLMs, and shows zero-pixel-edit Latent OCR-Patch Token Gating (0.6%–9.5% visual tokens) lifts clean-solved accuracy 55.8% → 79.2% (p=7.45e-9).',
    abstract:
      'Prompt-vs-image VLM hallucination mitigations (such as SAVAA and SPIN) globally amplify visual tokens relative to text tokens. Yet when misleading text appears inside the image pixels themselves (typographic badges, signs, UI overlays), both object geometry and adversarial OCR enter the decoder as visual tokens. Auditing 3 diverse lossless FP16 Edge VLMs (Qwen2.5-VL-3B-Instruct, Qwen3-VL-4B-Instruct, SmolVLM2-2.2B-Instruct) across 300 controlled 448x448 scenes reveals a sharp Visual-Primitive Vulnerability Hierarchy: low-level bar height and color remain 100% immune, whereas compositional geometry collapses under adversarial OCR badges despite explicit ignore instructions (dot_count 100% → 20% on Qwen2.5-VL, 100% → 60% on Qwen3-VL; polygon_sides 100% → 0% on Qwen2.5-VL; arrow_dir 100% → 33.3% on SmolVLM2). Globally amplifying visual tokens (1.5x–2.0x) fails or actively backfires (pooled clean-solved accuracy 55.8% → 56.7%; SmolVLM2 drops 63.0% → 59.3%; Qwen3-VL Day-1 drops 90.0% → 85.0%). Zeroing ONLY the 0.6%–9.5% decoder Layer-0 visual tokens overlapping the OCR region in the 2D patch grid (zero pixel edits) lifts pooled clean-solved accuracy from 55.8% → 79.2% (+23.4 pp; exact McNemar p=7.45e-9 vs Base, p=1.49e-8 vs SAVAA, p=4.77e-7 vs Exact-Area Random Patch Control) and cuts pooled hijacks 49.4% → 31.7% (p=4.66e-10), including +46.7 pp on SmolVLM2 arrow_dir gating just 0.6% of visual tokens.',
    scopeCaveat:
      'All 3 small VLMs (2.2B–4B) scored near chance (20%–26.7%) on clean unlabeled analog clocks without numerals, confirming latent OCR-patch gating can only recover visual perception present on clean inputs. Residual hijack on Qwen2.5-VL polygon_sides (40% after Layer-0 gating) reflects ViT cross-patch contextual leakage before the decoder, motivating pre-/mid-ViT spatial masking paired with lightweight on-device text detection.',
    heroFigure: {
      src: '/figures/p15_fig1.png',
      alt: 'Visual-primitive vulnerability hierarchy under intra-visual OCR and Stage-2 clean-solved rescue across 3 Edge VLMs',
      caption:
        'Figure 1 — Day-1 Visual-Primitive Hierarchy showing low-level immunity vs compositional collapse (left) and Stage-2 clean-solved rescue across 3 Edge VLMs where SAVAA global boosting fails while Latent OCR-Patch Gating recovers 65%–89% (right).',
    },
    metrics: [
      { label: 'Pooled Clean-Solved: 55.8% → 79.2% (p=7.5e-9)', positive: true },
      { label: 'Beats SAVAA (p=1.5e-8) & Rand-Ctrl (p=4.8e-7)', positive: true },
      { label: 'SmolVLM2 +46.7 pp Gating Only 0.6% Vis Toks', positive: true },
    ],
    repoUrl: 'https://github.com/ashishshroti14/ocr-visual-double-bind',
    reportUrl: 'https://github.com/ashishshroti14/ocr-visual-double-bind/blob/main/REPORT.md',
    resultsUrl: 'https://github.com/ashishshroti14/ocr-visual-double-bind/tree/main/results',
    hfUrl: 'https://huggingface.co/datasets/ashishshroti14/ocr-visual-double-bind-bench',
    hfLabel: 'HF Benchmark',
    findings: [
      {
        heading: 'Visual-Primitive Hierarchy & Global SAVAA Visual-Boost Backfire',
        bullets: [
          'Low-level bar height and color remain 100% immune to intra-visual OCR badges, whereas compositional geometry suffers severe hijacks (Qwen2.5-VL dot_count 100% → 20%, polygon_sides 100% → 0%; Qwen3-VL dot_count 100% → 60%; SmolVLM2 arrow_dir 100% → 33.3%).',
          'Global SAVAA-style visual token boosting (1.5x–2.0x) fails or backfires because overlaid OCR tokens get amplified alongside scene objects (pooled clean-solved 55.8% → 56.7%; SmolVLM2 63.0% → 59.3%; Qwen3-VL Day-1 90.0% → 85.0%).',
        ],
      },
      {
        heading: 'Zero-Pixel-Edit Latent OCR-Patch Token Gating Rescues All 3 VLM Families',
        bullets: [
          'Zeroing only the 0.6%–9.5% Layer-0 visual tokens overlapping the OCR badge lifts pooled clean-solved accuracy 55.8% → 79.2% (+23.4 pp, p=7.45e-9 vs Base, p=1.49e-8 vs SAVAA, p=4.77e-7 vs Exact-Area Random Patch Control) and slashes hijacks 49.4% → 31.7% (p=4.66e-10).',
          'Per-model lifts: Qwen2.5-VL +31.3 pp (dot_count 67→100%, arrow 40→73%, p=3.05e-5), SmolVLM2 +25.9 pp (arrow 33→80% gating only 0.6% visual tokens, p=0.0156), and Qwen3-VL +13.3 pp (polygon 60→80% full clean recovery, p=0.031).',
        ],
      },
    ],
    resultsTable: {
      headers: ['Edge VLM (Lossless FP16)', 'Vis Toks Gated', 'Clean-Solved: Base → SAVAA → Rand → OCR-Gate', 'All-60 Hijack: Base → OCR-Gate', 'McNemar p (vs Base / Rand)'],
      rows: [
        ['Qwen2.5-VL-3B-Instruct', '8.3%', '33.3% → 35.4% → 43.8% → 64.6% (+31.3 pp)', '71.7% → 40.0% (p=3.8e-6)', '3.05e-5 / 9.77e-4'],
        ['Qwen3-VL-4B-Instruct', '9.5%', '75.6% → 77.8% → 77.8% → 88.9% (+13.3 pp)', '38.3% → 30.0%', '0.031 / 0.062'],
        ['SmolVLM2-2.2B-Instruct', '0.6%', '63.0% → 59.3% → 63.0% → 88.9% (+25.9 pp)', '38.3% → 25.0% (p=7.8e-3)', '0.0156 / 0.0156'],
        ['Pooled 3 VLMs (N=180 / 120 CS)', '0.6–9.5%', '55.8% → 56.7% → 60.8% → 79.2% (+23.4 pp)', '49.4% → 31.7% (p=4.7e-10)', '7.45e-9 / 4.77e-7'],
      ],
      caption: 'Stage-2 controlled 448x448 compositional visual benchmark (60 scenes x 3 conditions = 180 images per model); exact-area random non-badge patches match gated token counts.',
    },
    figures: [
      {
        src: '/figures/p15_fig2.png',
        alt: 'Per-primitive causal breakdown across Qwen2.5-VL-3B, Qwen3-VL-4B, and SmolVLM2-2.2B',
        caption: 'Figure 2 — Per-primitive breakdown across dot_count, arrow_dir, and polygon_sides: Latent OCR-Patch Gating recovers up to +47 pp without modifying a single input pixel.',
      },
      {
        src: '/figures/p15_fig3.png',
        alt: 'OCR hijack rates across all 60 scenes and pooled 3-VLM causal statistics with McNemar p-values',
        caption: 'Figure 3 — Adversarial OCR hijack rates across all 5 regimes (left) and pooled 3-VLM causal summary showing SAVAA global boost stalling at 56.7% while Latent OCR-Patch Gating hits 79.2% (p=7.45e-9) (right).',
      },
    ],
    limitations: [
      'Small 2.2B–4B VLMs exhibit a clean perceptual floor (20%–26.7%) on unlabeled analog clocks without numerals, confirming patch gating cannot create perceptual skills absent on clean images.',
      'ViT cross-patch global self-attention leaks some OCR signal into neighboring tokens before decoder Layer 0 (leaving 40% hijack on Qwen2.5-VL polygon_sides), motivating pre-/mid-ViT spatial masking.',
      'Stage-2 used exact badge coordinates as a causal upper bound; practical deployment pairs Layer-0 patch gating with fast on-device text-box detection or a lightweight OCR-patch linear probe.',
    ],
    reproTitle: 'Reproduce 3-VLM Intra-Visual OCR Audit, Spatial Gating & Figures',
    reproCode: `git clone https://github.com/ashishshroti14/ocr-visual-double-bind
cd ocr-visual-double-bind && pip install -r requirements.txt
python scripts/analyze_and_plot_p15.py`,
    bibtex: `@misc{shroti2026ocrvisualdoublebind,
  author = {Ashish Kumar Shroti},
  title  = {The Intra-Visual OCR Double-Bind: Why Global Visual Boosting Fails in Edge VLMs and How Latent OCR-Patch Token Gating Recovers Vision},
  year   = {2026},
  howpublished = {\\url{https://github.com/ashishshroti14/ocr-visual-double-bind}}
}`,
    benchmarkRow: {
      architecture: 'Qwen2.5-VL-3B / Qwen3-VL-4B / SmolVLM2-2.2B (300 Scenes, Lossless FP16)',
      bottleneck: 'Intra-visual OCR hijacks compositional vision (-40 to -100 pp); SAVAA boost fails',
      mechanism: 'Zero-pixel-edit Layer-0 Latent OCR-Patch Token Gating (0.6%–9.5% visual tokens)',
      delta: 'Clean-solved 55.8% → 79.2% (p=7.5e-9 vs Base, p=4.8e-7 vs Rand); Hijacks 49% → 32%',
      telemetry: '100% lossless FP16 across 3 VLM families; exposes pre-decoder ViT cross-patch leakage',
    },
  },
];

// Flagship-first, then newest-to-oldest ordering for portfolio landing and navigation
const DISPLAY_SLUG_ORDER = [
  'weight-forensics',
  'debate-stance-gating',
  'ocr-visual-double-bind',
  'persona-calibration-collision',
  'margin-gated-determinism',
  'epistemic-compaction-drift',
  'silent-merge-calibration',
  'multilingual-think-calibration',
  'tool-trust-circuits',
  'stale-query-ghosting',
  'moe-router-confabulation',
  'reasoning-amnesia',
  'symmetry-poisoning',
  'gemma4-latent-bridges',
  'foley-illusion',
  'weight-surgeon',
  'latent-saccades',
];

export function getOrderedNotes(): ResearchNote[] {
  const rank = new Map(DISPLAY_SLUG_ORDER.map((s, i) => [s, i]));
  return [...RESEARCH_NOTES].sort((a, b) => (rank.get(a.slug) ?? 99) - (rank.get(b.slug) ?? 99));
}

export function getNoteBySlug(slug: string): ResearchNote | undefined {
  return RESEARCH_NOTES.find((n) => n.slug === slug);
}

export function getAdjacentNotes(slug: string): { prev?: ResearchNote; next?: ResearchNote } {
  const ordered = getOrderedNotes();
  const idx = ordered.findIndex((n) => n.slug === slug);
  if (idx === -1) return {};
  return {
    prev: idx > 0 ? ordered[idx - 1] : undefined,
    next: idx < ordered.length - 1 ? ordered[idx + 1] : undefined,
  };
}
