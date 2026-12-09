import { BUDGET_BANDS } from '../data/catalog';
import type {
  ArrangementType,
  AvailabilityStatus,
  BudgetBand,
  ColorTone,
  FlowerType,
  GiftCollectionTag,
  OccasionType,
  Product,
} from '../types/floral';

export type SortOption = 'recommended' | 'newest' | 'price_asc' | 'price_desc';

export interface CatalogFilters {
  searchQuery?: string;
  occasion?: OccasionType | '';
  flowerType?: FlowerType | '';
  arrangement?: ArrangementType | '';
  color?: ColorTone | '';
  budget?: BudgetBand | '';
  availability?: AvailabilityStatus | '';
  giftCollection?: GiftCollectionTag | '';
  luxuryOnly?: boolean;
  sortBy?: SortOption;
}

export function filterAndSortProducts(
  products: Product[],
  filters: CatalogFilters,
): Product[] {
  const query = (filters.searchQuery ?? '').trim().toLowerCase();

  const filtered = products.filter((p) => {
    if (filters.luxuryOnly && !p.isSignatureLuxury) return false;
    if (filters.occasion && !p.occasions.includes(filters.occasion)) return false;
    if (filters.flowerType && !p.flowerTypes.includes(filters.flowerType)) return false;
    if (filters.arrangement && p.arrangement !== filters.arrangement) return false;
    if (filters.color && !p.colors.includes(filters.color)) return false;
    if (filters.availability && p.availability !== filters.availability) return false;
    if (filters.giftCollection && !(p.giftCollections ?? []).includes(filters.giftCollection)) {
      return false;
    }

    if (filters.budget) {
      const band = BUDGET_BANDS.find((b) => b.id === filters.budget);
      if (band && (p.basePriceSar < band.min || p.basePriceSar > band.max)) {
        return false;
      }
    }

    if (query) {
      const haystack = [
        p.sku,
        p.nameEn,
        p.nameAr,
        p.shortDescEn,
        p.shortDescAr,
        p.arrangement,
        ...p.flowerTypes,
        ...p.occasions,
        ...p.colors,
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(query)) return false;
    }

    return true;
  });

  const sortBy = filters.sortBy ?? 'recommended';

  return [...filtered].sort((a, b) => {
    if (sortBy === 'price_asc') return a.basePriceSar - b.basePriceSar;
    if (sortBy === 'price_desc') return b.basePriceSar - a.basePriceSar;
    if (sortBy === 'newest') {
      const aNew = a.isNewArrival ? 0 : 1;
      const bNew = b.isNewArrival ? 0 : 1;
      if (aNew !== bNew) return aNew - bNew;
      return a.curatedRank - b.curatedRank;
    }
    return a.curatedRank - b.curatedRank;
  });
}
