import { CATALOG_PRODUCTS, CATEGORIES } from '../data/catalog';
import { sanitizeSafeImageUrl } from './liveBanners';
import {
  CatalogProduct,
  CategoryId,
  extractTechSpecBadge,
  formatBrl,
  formatInstallment,
} from './quoteEngine';
import { supabase } from './supabase';

type ValidCategoryId = Exclude<CategoryId, 'all'>;

const VALID_CATEGORY_SET = new Set<string>(CATEGORIES.map(c => c.id));

interface RawSiteProduct {
  id: string;
  slug: string;
  item_code?: string | null;
  title: string;
  category_id: string | null;
  category_label: string | null;
  brand: string | null;
  price: number | string | null;
  specs: string | null;
  description: string | null;
  image_url: string | null;
  gallery_urls?: string[] | string | null;
  featured: boolean | null;
  active: boolean | null;
}

const MAX_PRODUCT_IMAGES = 3;
const ITEM_CODE_TAG_RE = /\s*\[C[oó]d:\s*([^\]]+)\]\s*/gi;
const GALLERY_TAG_RE = /\s*\[Fotos:\s*([^\]]+)\]\s*/gi;

function extractFallbackItemCode(description: string | null | undefined): string {
  const match = (description ?? '').match(/\[C[oó]d:\s*([^\]]+)\]/i);
  return match ? match[1].replace(/\s+/g, ' ').trim() : '';
}

function extractFallbackGalleryUrls(description: string | null | undefined): string[] {
  const match = (description ?? '').match(/\[Fotos:\s*([^\]]+)\]/i);
  if (!match) return [];
  return match[1]
    .split('|')
    .map(u => u.trim())
    .filter(Boolean);
}

function stripFallbackItemCode(description: string | null | undefined): string {
  return (description ?? '')
    .replace(ITEM_CODE_TAG_RE, ' ')
    .replace(GALLERY_TAG_RE, ' ')
    .replace(/\s+\n/g, '\n')
    .trim();
}

export function resolveSafeProductGallery(
  rawImageUrl: string | null | undefined,
  rawGalleryUrls: string[] | string | null | undefined,
  rawDescription: string | null | undefined,
  fallbackImage?: string
): string[] {
  const rawCandidates: string[] = [];
  if (rawImageUrl) rawCandidates.push(rawImageUrl);

  if (Array.isArray(rawGalleryUrls)) {
    for (const item of rawGalleryUrls) {
      if (typeof item === 'string' && item.trim()) rawCandidates.push(item);
    }
  } else if (typeof rawGalleryUrls === 'string' && rawGalleryUrls.trim()) {
    const trimmed = rawGalleryUrls.trim();
    if (trimmed.startsWith('[')) {
      try {
        const parsed = JSON.parse(trimmed);
        if (Array.isArray(parsed)) {
          for (const item of parsed) {
            if (typeof item === 'string' && item.trim()) rawCandidates.push(item);
          }
        }
      } catch {
        // ignore malformed json
      }
    } else {
      rawCandidates.push(...trimmed.split('|'));
    }
  }

  rawCandidates.push(...extractFallbackGalleryUrls(rawDescription));

  const seen = new Set<string>();
  const safeImages: string[] = [];
  for (const candidate of rawCandidates) {
    const safe = sanitizeSafeImageUrl(candidate);
    if (!safe || seen.has(safe)) continue;
    seen.add(safe);
    safeImages.push(safe);
    if (safeImages.length >= MAX_PRODUCT_IMAGES) break;
  }

  if (safeImages.length === 0) {
    safeImages.push(fallbackImage || '/media/logo-dark.svg');
  }
  return safeImages;
}

const FALLBACK_BY_SLUG = new Map<string, CatalogProduct>(
  CATALOG_PRODUCTS.map(p => [p.slug, p])
);

function normalizeCategoryId(raw: string | null | undefined): ValidCategoryId {
  if (raw && VALID_CATEGORY_SET.has(raw)) {
    return raw as ValidCategoryId;
  }
  return 'acessorios';
}

function mapRowToCatalogProduct(row: RawSiteProduct): CatalogProduct {
  const categoryId = normalizeCategoryId(row.category_id);
  const categoryLabel =
    (row.category_label ?? '').trim() ||
    CATEGORIES.find(c => c.id === categoryId)?.label ||
    'Peças e Acessórios';

  const parsedPrice =
    row.price !== null && row.price !== undefined && Number(row.price) > 0
      ? Number(row.price)
      : null;

  const fallbackLocal = FALLBACK_BY_SLUG.get(row.slug);
  const rawDescription = row.description ?? '';
  const images = resolveSafeProductGallery(
    row.image_url,
    row.gallery_urls,
    rawDescription,
    fallbackLocal?.image
  );
  const image = images[0];
  const title = (row.title ?? '').trim() || 'Equipamento Refrimaq';
  const itemCode = (row.item_code ?? '').trim() || extractFallbackItemCode(rawDescription);
  const description =
    stripFallbackItemCode(rawDescription) ||
    fallbackLocal?.description ||
    `Equipamento da linha ${categoryLabel} fornecido pela Refrimaq com suporte técnico especializado.`;
  const specs = (row.specs ?? '').trim() || extractTechSpecBadge(title, description);

  return {
    id: row.id,
    slug: row.slug,
    ...(itemCode ? { itemCode } : {}),
    title,
    categoryId,
    categoryLabel,
    price: parsedPrice,
    priceLabel: parsedPrice !== null ? formatBrl(parsedPrice) : 'Valor sob consulta',
    installments:
      parsedPrice !== null ? formatInstallment(parsedPrice, 10) : 'Até 10x sem juros',
    description,
    specs,
    image,
    images,
    featured: Boolean(row.featured),
    brand: (row.brand ?? '').trim() || 'Memo',
  };
}

/**
 * Loads live published products from Supabase `site_products` (managed inside Refrimaq Connect).
 * Gracefully falls back to the local static catalog if Supabase is not configured,
 * offline, or if the table has not been populated yet.
 */
export async function fetchLiveSiteCatalog(): Promise<{
  products: CatalogProduct[];
  source: 'supabase' | 'static';
}> {
  if (!supabase) {
    return { products: CATALOG_PRODUCTS, source: 'static' };
  }

  try {
    const all: CatalogProduct[] = [];
    const PAGE_SIZE = 1000;
    let from = 0;
    let hasMore = true;

    while (hasMore) {
      const { data, error } = await supabase
        .from('site_products')
        .select('*')
        .eq('active', true)
        .order('sort_order', { ascending: true })
        .order('title', { ascending: true })
        .range(from, from + PAGE_SIZE - 1);

      if (error) {
        return { products: CATALOG_PRODUCTS, source: 'static' };
      }

      if (data && data.length > 0) {
        all.push(...(data as RawSiteProduct[]).map(mapRowToCatalogProduct));
        from += PAGE_SIZE;
        if (data.length < PAGE_SIZE) hasMore = false;
      } else {
        hasMore = false;
      }
    }

    if (all.length === 0) {
      return { products: CATALOG_PRODUCTS, source: 'static' };
    }

    return { products: all, source: 'supabase' };
  } catch {
    return { products: CATALOG_PRODUCTS, source: 'static' };
  }
}
