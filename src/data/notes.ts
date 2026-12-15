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

export interface ResearchNote {
  number: string;
  slug: string;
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
];

export function getNoteBySlug(slug: string): ResearchNote | undefined {
  return RESEARCH_NOTES.find((n) => n.slug === slug);
}
