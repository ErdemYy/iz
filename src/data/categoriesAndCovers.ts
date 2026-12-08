import type { CollectionCategoryId, CollectionSortOption } from '../types/iz';

export interface CategoryDefinition {
  id: CollectionCategoryId;
  label: string;
  defaultCoverAssetId: string;
}

export interface PresetCoverDefinition {
  id: string; // e.g. 'preset:hero-seyahatler'
  label: string;
  url: string;
  alt: string;
}

export const PRESET_COVERS: PresetCoverDefinition[] = [
  {
    id: 'preset:hero-seyahatler',
    label: 'Dağ Zirvesi',
    url: '/images/hero-seyahatler.jpg',
    alt: 'Gün batımında dağ zirvesinden manzaraya bakan gezgin',
  },
  {
    id: 'preset:hero-kapadokya',
    label: 'Kapadokya',
    url: '/images/hero-kapadokya.jpg',
    alt: 'Kapadokya semalarında gün doğumunda süzülen sıcak hava balonları',
  },
  {
    id: 'preset:cover-deneyimler',
    label: 'Peri Bacaları',
    url: '/images/cover-deneyimler.jpg',
    alt: 'Gün doğumunda Kapadokya peri bacaları ve balonlar',
  },
  {
    id: 'preset:cover-kitaplar',
    label: 'Gün Batımı',
    url: '/images/cover-kitaplar.jpg',
    alt: 'İstanbul ufku üzerinde sakin gün batımı ışığı',
  },
  {
    id: 'preset:preset-kitaplar',
    label: 'Okuma Masası',
    url: '/images/preset-kitaplar.jpg',
    alt: 'Sıcak ahşap masada açık kitap ve sabah dinginliği',
  },
  {
    id: 'preset:preset-projeler',
    label: 'Çalışma Alanı',
    url: '/images/preset-projeler.jpg',
    alt: 'Minimal beyaz masada defter ve çalışma notları',
  },
  {
    id: 'preset:preset-ogrenme',
    label: 'Defter & Yazı',
    url: '/images/preset-ogrenme.jpg',
    alt: 'Ahşap masada defter ve sakin çalışma köşesi',
  },
  {
    id: 'preset:iz-galata',
    label: 'Galata',
    url: '/images/iz-galata.jpg',
    alt: 'Gün batımı ışığında Galata Kulesi',
  },
  {
    id: 'preset:iz-akdeniz',
    label: 'Akdeniz Koyu',
    url: '/images/iz-akdeniz.jpg',
    alt: 'Turkuaz Akdeniz koyu ve güneşli kayalıklar',
  },
  {
    id: 'preset:iz-karli-daglar',
    label: 'Karlı Zirveler',
    url: '/images/iz-karli-daglar.jpg',
    alt: 'Açık mavi gökyüzü altında karlı dağ zirvesi',
  },
  {
    id: 'preset:iz-kackar-sis',
    label: 'Sisli Dağlar',
    url: '/images/iz-kackar-sis.jpg',
    alt: 'Sabah ışığında sisli dağ sırtları',
  },
  {
    id: 'preset:iz-kaputas-sahil',
    label: 'Kıyı',
    url: '/images/iz-kaputas-sahil.jpg',
    alt: 'Kayalıkların arasında berrak turkuaz sahil',
  },
];

export const PRESET_IMAGE_MAP: Record<string, { url: string; alt: string }> = {
  ...Object.fromEntries(PRESET_COVERS.map((p) => [p.id, { url: p.url, alt: p.alt }])),
  'preset:iz-kapadokya-vadisi': {
    url: '/images/iz-kapadokya-vadisi.jpg',
    alt: 'Kapadokya vadileri üzerinde sabah balonları',
  },
};

export const COLLECTION_CATEGORIES: CategoryDefinition[] = [
  { id: 'seyahatler', label: 'Seyahatler', defaultCoverAssetId: 'preset:hero-seyahatler' },
  { id: 'deneyimler', label: 'Deneyimler', defaultCoverAssetId: 'preset:cover-deneyimler' },
  { id: 'kitaplar', label: 'Kitaplar', defaultCoverAssetId: 'preset:preset-kitaplar' },
  { id: 'filmler', label: 'Filmler ve Diziler', defaultCoverAssetId: 'preset:cover-kitaplar' },
  { id: 'projeler', label: 'Projeler', defaultCoverAssetId: 'preset:preset-projeler' },
  { id: 'basarilar', label: 'Başarılar', defaultCoverAssetId: 'preset:hero-kapadokya' },
  { id: 'spor', label: 'Spor', defaultCoverAssetId: 'preset:iz-karli-daglar' },
  { id: 'ogrenme', label: 'Öğrenme', defaultCoverAssetId: 'preset:preset-ogrenme' },
  { id: 'anilar', label: 'Anılar', defaultCoverAssetId: 'preset:iz-akdeniz' },
  { id: 'diger', label: 'Diğer', defaultCoverAssetId: 'preset:iz-kackar-sis' },
];

export function getCategoryDefinition(id: CollectionCategoryId): CategoryDefinition {
  return (
    COLLECTION_CATEGORIES.find((cat) => cat.id === id) ??
    COLLECTION_CATEGORIES[COLLECTION_CATEGORIES.length - 1]
  );
}

export const SORT_OPTIONS: { id: CollectionSortOption; label: string }[] = [
  { id: 'newest', label: 'En yeni' },
  { id: 'oldest', label: 'En eski' },
  { id: 'alphabetical', label: 'Alfabetik' },
  { id: 'most_items', label: 'En çok iz içeren' },
];
