export interface SeriesEpisode {
  seasonSlug: string;
  seasonTitle: string;
  seasonOrder: number;
  slug: string;
  number: number;
  title: string;
  date: string;
  field: string;
  logline: string;
  body: string;
}

export interface SeriesSeason {
  slug: string;
  title: string;
  order: number;
  dek: string;
  episodes: SeriesEpisode[];
}

const SEASON_META: Record<string, { title: string; order: number; dek: string }> = {
  'season-01': {
    title: 'The Map',
    order: 1,
    dek: 'Basics across every major field — a survey of discoveries and inventions.',
  },
  'season-02': {
    title: 'Medicine and Public Health',
    order: 2,
    dek: 'Germs, vaccines, antibiotics, sanitation, surgery, and the modern clinic.',
  },
  'season-03': {
    title: 'Astrophysics and the Cosmos',
    order: 3,
    dek: 'Astronomy, gravity, relativity, cosmology, and the measurement of the universe.',
  },
  'season-04': {
    title: 'Food and Agriculture',
    order: 4,
    dek: 'Fertilisers, high-yield crops, cold chains, and feeding billions.',
  },
  'season-05': {
    title: 'Machines and Energy',
    order: 5,
    dek: 'Steam, engines, electrification, and industrial power.',
  },
  'season-06': {
    title: 'Computing and Information',
    order: 6,
    dek: 'Semiconductors, computers, networks, and software.',
  },
  'season-07': {
    title: 'Chemistry and Materials',
    order: 7,
    dek: 'The periodic table, synthesis, polymers, metals, and modern materials.',
  },
  'season-08': {
    title: 'Biology and Genetics',
    order: 8,
    dek: 'Inheritance, molecular biology, genomics, and biotechnology — map planned.',
  },
  'season-09': {
    title: 'Earth System and Climate',
    order: 9,
    dek: 'Tectonics, climate physics, and Earth observation — map planned.',
  },
  'season-10': {
    title: 'Measurement and Instruments',
    order: 10,
    dek: 'Clocks, standards, optics, and metrology — map planned.',
  },
  'season-11': {
    title: 'Communications',
    order: 11,
    dek: 'Telegraph, radio, telephony, and information theory — map planned.',
  },
  'season-12': {
    title: 'Nuclear Science and Energy',
    order: 12,
    dek: 'Radioactivity, fission, reactors, and isotopes — map planned.',
  },
  'season-13': {
    title: 'Civil Infrastructure',
    order: 13,
    dek: 'Concrete, steel, water works, and ports — map planned.',
  },
  'season-14': {
    title: 'Statistics and Risk',
    order: 14,
    dek: 'Probability, trials, epidemiology maths, and evidence — map planned.',
  },
};

const files = import.meta.glob('../../../seasons/season-*/episodes/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>;

function parseEpisode(filePath: string, raw: string): SeriesEpisode {
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/);
  const meta = match?.[1] ?? '';
  const body = (match?.[2] ?? raw).trim();
  const read = (key: string) => meta.match(new RegExp(`^${key}:\\s*(.+)$`, 'm'))?.[1]?.trim() ?? '';
  const parts = filePath.replace(/\\/g, '/').split('/');
  const seasonSlug = parts[parts.length - 3];
  const filename = parts[parts.length - 1] ?? filePath;
  const season = SEASON_META[seasonSlug];
  return {
    seasonSlug,
    seasonTitle: season?.title ?? seasonSlug,
    seasonOrder: season?.order ?? 99,
    slug: filename.replace(/^\d+-/, '').replace(/\.md$/, ''),
    number: Number(read('number') || 0),
    title: read('title'),
    date: read('date'),
    field: read('field'),
    logline: read('logline'),
    body,
  };
}

export function getSeriesSeasons(): SeriesSeason[] {
  const bySeason = new Map<string, SeriesEpisode[]>();
  for (const [path, raw] of Object.entries(files)) {
    const episode = parseEpisode(path, raw);
    const list = bySeason.get(episode.seasonSlug) ?? [];
    list.push(episode);
    bySeason.set(episode.seasonSlug, list);
  }
  return Object.entries(SEASON_META)
    .map(([slug, meta]) => ({
      slug,
      title: meta.title,
      order: meta.order,
      dek: meta.dek,
      episodes: (bySeason.get(slug) ?? []).sort((a, b) => a.number - b.number),
    }))
    .sort((a, b) => a.order - b.order);
}

export function getSeriesSeason(slug: string): SeriesSeason | undefined {
  return getSeriesSeasons().find((season) => season.slug === slug);
}

export function getSeriesEpisode(seasonSlug: string, slug: string): SeriesEpisode | undefined {
  return getSeriesSeason(seasonSlug)?.episodes.find((episode) => episode.slug === slug);
}

export function getAllSeriesEpisodes(): SeriesEpisode[] {
  return getSeriesSeasons().flatMap((season) => season.episodes);
}
