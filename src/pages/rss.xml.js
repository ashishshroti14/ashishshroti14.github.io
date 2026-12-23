import rss from '@astrojs/rss';
import { RESEARCH_NOTES } from '../data/notes';

export function GET(context) {
  const sorted = [...RESEARCH_NOTES].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  return rss({
    title: 'Ashish Kumar Shroti — Mechanistic Systems & Model Auditing',
    description:
      'Independent AI research notes on zero-base weight forensics, Sparse MoE routing, masked diffusion LLMs, multi-turn RLVR reasoning, quantization stability, looped VLMs, and multimodal causality.',
    site: context.site,
    items: sorted.map((note) => ({
      title: note.title,
      pubDate: new Date(note.date),
      description: note.summary,
      link: `/notes/${note.slug}/`,
    })),
    customData: `<language>en-us</language>`,
  });
}
