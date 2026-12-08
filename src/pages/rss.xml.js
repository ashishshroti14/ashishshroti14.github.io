import rss from '@astrojs/rss';
import { RESEARCH_NOTES } from '../data/notes';

export function GET(context) {
  return rss({
    title: 'Ashish Kumar Shroti — Mechanistic Systems & Model Auditing',
    description:
      'Independent AI research notes on mechanistic interpretability, quantization stability, looped VLMs, multimodal causality, and zero-base weight forensics.',
    site: context.site,
    items: RESEARCH_NOTES.map((note) => ({
      title: note.title,
      pubDate: new Date(note.date),
      description: note.summary,
      link: `/notes/${note.slug}/`,
    })),
    customData: `<language>en-us</language>`,
  });
}
