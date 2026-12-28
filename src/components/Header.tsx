import {
  ChevronDown,
  Globe,
  Heart,
  Home,
  LayoutGrid,
  MapPin,
  Menu,
  MessageCircle,
  Search,
  ShoppingBag,
  X,
} from 'lucide-react';
import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { BUSINESS_CONFIG } from '../config/business';
import {
  ARRANGEMENT_LIST,
  BUDGET_BANDS,
  COLOR_LIST,
  FLOWER_TYPE_LIST,
  OCCASION_LIST,
} from '../data/catalog';
import { UI_COPY } from '../data/translations';
import { useWanzahStore } from '../store/useStore';
import { buildWhatsAppUrl } from '../utils/whatsapp';

export function Header() {
  const {
    language,
    setLanguage,
    selectedAreaId,
    setSelectedAreaId,
    promoBannerDismissed,
    dismissPromoBanner,
    cart,
    wishlist,
    setCartDrawerOpen,
    setWishlistDrawerOpen,
    setSearchModalOpen,
  } = useWanzahStore();

  const [megaMenuOpen, setMegaMenuOpen] = useState<'shop' | 'occasions' | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [locationDropdownOpen, setLocationDropdownOpen] = useState(false);
  const location = useLocation();

  const copy = UI_COPY[language];
  const isAr = language === 'ar';
  const totalBagCount = cart.reduce((acc, item) => acc + item.quantity, 0);
  const activeArea =
    BUSINESS_CONFIG.deliveryAreas.find((a) => a.id === selectedAreaId) ??
    BUSINESS_CONFIG.deliveryAreas[0];

  const conciergeUrl = buildWhatsAppUrl(
    isAr
      ? 'مرحباً فريق ونكة، أود الاستفسار عن تنسيقات الزهور.'
      : 'Hello Wankah Atelier, I would like to inquire about a floral arrangement.',
  );

  return (
    <>
      <header
        className="sticky top-0 z-40 bg-[#FAF7F2]/98 md:bg-[#FAF7F2]/95 md:backdrop-blur-md border-b border-[#263D32]/12"
        onMouseLeave={() => setMegaMenuOpen(null)}
      >
        {/* Slim dismissible promo bar (<= 34px) */}
        {BUSINESS_CONFIG.promotionalBanner.enabled && !promoBannerDismissed && (
          <div className="bg-[#263D32] text-[#FAF7F2] text-[11px] sm:text-xs px-3 sm:px-4 py-1 flex items-center justify-between gap-2 sm:gap-4 min-h-[32px]">
            <span className="w-7 hidden sm:block" aria-hidden="true" />
            <p className="truncate text-center font-normal tracking-wide">
              {isAr
                ? BUSINESS_CONFIG.promotionalBanner.textAr
                : BUSINESS_CONFIG.promotionalBanner.textEn}
            </p>
            <button
              type="button"
              onClick={dismissPromoBanner}
              aria-label={isAr ? 'إغلاق الإعلان' : 'Dismiss banner'}
              className="text-[#FAF7F2]/80 hover:text-[#FAF7F2] w-7 h-7 flex items-center justify-center shrink-0 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Primary Header Row */}
        <div className="max-w-[1440px] mx-auto px-3 sm:px-4 lg:px-6 h-14 sm:h-16 flex items-center justify-between gap-2 sm:gap-4">
          {/* Brand Logo */}
          <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label={isAr ? 'فتح القائمة' : 'Open navigation menu'}
              className="lg:hidden w-10 h-10 -ms-1.5 flex items-center justify-center text-[#252525] hover:text-[#263D32] cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
            <Link
              to="/"
              onClick={() => setMegaMenuOpen(null)}
              className="flex items-center shrink-0 focus-visible:outline-2 focus-visible:outline-[#263D32]"
              aria-label={isAr ? BUSINESS_CONFIG.brand.nameAr : BUSINESS_CONFIG.brand.nameEn}
            >
              <img
                src={BUSINESS_CONFIG.brand.logoDark}
                alt={`${BUSINESS_CONFIG.brand.nameEn} Logo`}
                className="h-8 w-auto object-contain"
              />
            </Link>
          </div>

          {/* Desktop Navigation with Mega Menu */}
          <nav
            aria-label={isAr ? 'التنقل الرئيسي' : 'Primary navigation'}
            className="hidden lg:flex items-center gap-4 xl:gap-5 text-[13px] font-medium text-[#252525]"
          >
            <Link
              to="/"
              className={`whitespace-nowrap shrink-0 py-2 hover:text-[#263D32] transition-colors ${
                location.pathname === '/' ? 'text-[#263D32] underline underline-offset-4' : ''
              }`}
            >
              {copy.nav.home}
            </Link>

            <button
              type="button"
              onMouseEnter={() => setMegaMenuOpen('shop')}
              onClick={() =>
                setMegaMenuOpen(megaMenuOpen === 'shop' ? null : 'shop')
              }
              aria-expanded={megaMenuOpen === 'shop'}
              className="inline-flex items-center gap-1 whitespace-nowrap shrink-0 py-2 hover:text-[#263D32] transition-colors cursor-pointer"
            >
              <span>{copy.nav.shop}</span>
              <ChevronDown className="w-3.5 h-3.5 opacity-60" />
            </button>

            <button
              type="button"
              onMouseEnter={() => setMegaMenuOpen('occasions')}
              onClick={() =>
                setMegaMenuOpen(megaMenuOpen === 'occasions' ? null : 'occasions')
              }
              aria-expanded={megaMenuOpen === 'occasions'}
              className="inline-flex items-center gap-1 whitespace-nowrap shrink-0 py-2 hover:text-[#263D32] transition-colors cursor-pointer"
            >
              <span>{copy.nav.occasions}</span>
              <ChevronDown className="w-3.5 h-3.5 opacity-60" />
            </button>

            <Link
              to="/shop?luxury=1"
              onClick={() => setMegaMenuOpen(null)}
              className="whitespace-nowrap shrink-0 py-2 hover:text-[#263D32] transition-colors"
            >
              {copy.nav.luxury}
            </Link>

            <Link
              to="/shop?gift=Chocolates"
              onClick={() => setMegaMenuOpen(null)}
              className="whitespace-nowrap shrink-0 py-2 hover:text-[#263D32] transition-colors"
            >
              {copy.nav.gifts}
            </Link>

            <Link
              to="/build-bouquet"
              onClick={() => setMegaMenuOpen(null)}
              className={`whitespace-nowrap shrink-0 py-2 hover:text-[#263D32] transition-colors ${
                location.pathname === '/build-bouquet'
                  ? 'text-[#263D32] underline underline-offset-4'
                  : ''
              }`}
            >
              {copy.nav.buildBouquet}
            </Link>

            <Link
              to="/events"
              onClick={() => setMegaMenuOpen(null)}
              className={`whitespace-nowrap shrink-0 py-2 hover:text-[#263D32] transition-colors ${
                location.pathname === '/events'
                  ? 'text-[#263D32] underline underline-offset-4'
                  : ''
              }`}
            >
              {copy.nav.events}
            </Link>

            <Link
              to="/about"
              onClick={() => setMegaMenuOpen(null)}
              className="whitespace-nowrap shrink-0 py-2 hover:text-[#263D32] transition-colors"
            >
              {copy.nav.about}
            </Link>

            <Link
              to="/contact"
              onClick={() => setMegaMenuOpen(null)}
              className="whitespace-nowrap shrink-0 py-2 hover:text-[#263D32] transition-colors"
            >
              {copy.nav.contact}
            </Link>
          </nav>

          {/* Utility & Action Cluster */}
          <div className="flex items-center gap-1 sm:gap-2.5 shrink-0">
            {/* Delivery Location Selector */}
            <div className="relative hidden md:block">
              <button
                type="button"
                onClick={() => setLocationDropdownOpen((v) => !v)}
                aria-expanded={locationDropdownOpen}
                aria-label={copy.nav.deliverTo}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs text-[#5C5954] hover:text-[#252525] border border-[#263D32]/15 whitespace-nowrap cursor-pointer"
              >
                <MapPin className="w-3.5 h-3.5 text-[#263D32]" />
                <span className="max-w-[110px] truncate">
                  {isAr ? activeArea.cityAr : activeArea.cityEn}
                </span>
                <ChevronDown className="w-3 h-3 opacity-60" />
              </button>

              {locationDropdownOpen && (
                <div className="absolute end-0 mt-2 w-64 bg-[#FAF7F2] border border-[#263D32]/15 shadow-lg py-2 z-50">
                  <div className="px-3 py-1.5 text-[11px] text-[#5C5954] border-b border-[#263D32]/10">
                    {copy.nav.deliverTo}
                  </div>
                  {BUSINESS_CONFIG.deliveryAreas.map((area) => (
                    <button
                      key={area.id}
                      type="button"
                      onClick={() => {
                        setSelectedAreaId(area.id);
                        setLocationDropdownOpen(false);
                      }}
                      className={`w-full text-start px-3 py-2 text-xs flex items-center justify-between hover:bg-[#F2ECE2] ${
                        area.id === selectedAreaId
                          ? 'text-[#263D32] font-semibold bg-[#F2ECE2]/60'
                          : 'text-[#252525]'
                      }`}
                    >
                      <span>{isAr ? area.nameAr : area.nameEn}</span>
                      <span className="tabular-nums text-[#5C5954]">
                        {area.feeSar} {copy.common.sar}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Search */}
            <button
              type="button"
              onClick={() => setSearchModalOpen(true)}
              aria-label={copy.nav.search}
              className="w-9 h-9 flex items-center justify-center text-[#252525] hover:text-[#263D32] transition-colors cursor-pointer"
            >
              <Search className="w-4 h-4 stroke-[1.75]" />
            </button>

            {/* EN / AR Switcher */}
            <button
              type="button"
              onClick={() => setLanguage(isAr ? 'en' : 'ar')}
              aria-label={isAr ? 'Switch to English' : 'التبديل إلى العربية'}
              className="inline-flex items-center justify-center gap-1 min-h-[36px] px-2 text-xs font-medium text-[#252525] border border-[#263D32]/15 hover:border-[#263D32] transition-colors whitespace-nowrap cursor-pointer"
            >
              <Globe className="w-3.5 h-3.5 text-[#263D32]" />
              <span>{isAr ? 'EN' : 'AR'}</span>
            </button>

            {/* Wishlist */}
            <button
              type="button"
              onClick={() => setWishlistDrawerOpen(true)}
              aria-label={`${copy.nav.wishlist} (${wishlist.length})`}
              className="relative w-9 h-9 hidden sm:flex items-center justify-center text-[#252525] hover:text-[#263D32] transition-colors cursor-pointer"
            >
              <Heart className="w-4 h-4 stroke-[1.75]" />
              {wishlist.length > 0 && (
                <span className="absolute -top-0.5 -end-0.5 min-w-[16px] h-4 px-1 bg-[#B79A68] text-[#FAF7F2] text-[10px] font-semibold flex items-center justify-center tabular-nums">
                  {wishlist.length}
                </span>
              )}
            </button>

            {/* Shopping Bag */}
            <button
              type="button"
              onClick={() => setCartDrawerOpen(true)}
              aria-label={`${copy.nav.bag} (${totalBagCount})`}
              className="relative inline-flex items-center justify-center gap-1.5 min-h-[36px] px-2.5 text-xs font-medium text-[#252525] hover:text-[#263D32] border border-[#263D32]/15 cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4 stroke-[1.75]" />
              <span className="tabular-nums font-semibold">{totalBagCount}</span>
            </button>

            {/* WhatsApp Concierge */}
            <a
              href={conciergeUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={copy.nav.whatsapp}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#263D32] text-[#FAF7F2] text-xs font-medium hover:bg-[#1B2C24] transition-colors whitespace-nowrap shrink-0"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>{copy.nav.whatsapp}</span>
            </a>
          </div>
        </div>

        {/* Mega Menu Dropdown */}
        {megaMenuOpen && (
          <div className="hidden lg:block border-t border-[#263D32]/10 bg-[#FAF7F2] shadow-lg">
            <div className="max-w-[1440px] mx-auto px-8 py-8">
              {megaMenuOpen === 'shop' ? (
                <div className="grid grid-cols-4 gap-8">
                  <div>
                    <h4 className="font-editorial text-lg font-semibold text-[#263D32] mb-3">
                      {isAr ? 'حسب نوع الزهرة' : 'By Flower Type'}
                    </h4>
                    <ul className="space-y-1.5 text-xs">
                      {FLOWER_TYPE_LIST.map((f) => (
                        <li key={f.id}>
                          <Link
                            to={`/shop?flower=${encodeURIComponent(f.id)}`}
                            onClick={() => setMegaMenuOpen(null)}
                            className="text-[#5C5954] hover:text-[#263D32] transition-colors"
                          >
                            {isAr ? f.labelAr : f.labelEn}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <h4 className="font-editorial text-lg font-semibold text-[#263D32] mb-3">
                      {isAr ? 'حسب نوع التنسيق' : 'By Arrangement'}
                    </h4>
                    <ul className="space-y-1.5 text-xs">
                      {ARRANGEMENT_LIST.map((a) => (
                        <li key={a.id}>
                          <Link
                            to={`/shop?arrangement=${encodeURIComponent(a.id)}`}
                            onClick={() => setMegaMenuOpen(null)}
                            className="text-[#5C5954] hover:text-[#263D32] transition-colors"
                          >
                            {isAr ? a.labelAr : a.labelEn}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <h4 className="font-editorial text-lg font-semibold text-[#263D32] mb-3">
                      {isAr ? 'حسب اللون' : 'By Color Palette'}
                    </h4>
                    <ul className="space-y-1.5 text-xs">
                      {COLOR_LIST.map((c) => (
                        <li key={c.id}>
                          <Link
                            to={`/shop?color=${encodeURIComponent(c.id)}`}
                            onClick={() => setMegaMenuOpen(null)}
                            className="inline-flex items-center gap-2 text-[#5C5954] hover:text-[#263D32] transition-colors"
                          >
                            <span
                              className="w-2.5 h-2.5 rounded-full border border-black/15 inline-block"
                              style={{ backgroundColor: c.swatchHex }}
                            />
                            <span>{isAr ? c.labelAr : c.labelEn}</span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <h4 className="font-editorial text-lg font-semibold text-[#263D32] mb-3">
                      {isAr ? 'حسب الميزانية' : 'By Budget'}
                    </h4>
                    <ul className="space-y-1.5 text-xs mb-6">
                      {BUDGET_BANDS.map((b) => (
                        <li key={b.id}>
                          <Link
                            to={`/shop?budget=${encodeURIComponent(b.id)}`}
                            onClick={() => setMegaMenuOpen(null)}
                            className="text-[#5C5954] hover:text-[#263D32] transition-colors"
                          >
                            {isAr ? b.labelAr : b.labelEn}
                          </Link>
                        </li>
                      ))}
                    </ul>
                    <Link
                      to="/shop"
                      onClick={() => setMegaMenuOpen(null)}
                      className="inline-block px-4 py-2 bg-[#263D32] text-[#FAF7F2] text-xs font-medium hover:bg-[#1B2C24]"
                    >
                      {isAr ? 'عرض جميع التنسيقات' : 'View Full Catalog'}
                    </Link>
                  </div>
                </div>
              ) : (
                <div>
                  <h4 className="font-editorial text-lg font-semibold text-[#263D32] mb-4">
                    {isAr ? 'جميع المناسبات (٢٠ مناسبة)' : 'All 20 Celebrated Occasions'}
                  </h4>
                  <div className="grid grid-cols-5 gap-3 text-xs">
                    {OCCASION_LIST.map((occ) => (
                      <Link
                        key={occ.id}
                        to={`/shop?occasion=${encodeURIComponent(occ.id)}`}
                        onClick={() => setMegaMenuOpen(null)}
                        className="py-1.5 text-[#5C5954] hover:text-[#263D32] border-b border-[#263D32]/10 transition-colors"
                      >
                        {isAr ? occ.labelAr : occ.labelEn}
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Mobile Full Slide-Over Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/45"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative w-80 max-w-[85vw] bg-[#FAF7F2] h-full overflow-y-auto p-6 safe-bottom-nav flex flex-col justify-between z-10">
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-[#263D32]/12">
                <img
                  src={BUSINESS_CONFIG.brand.logoDark}
                  alt={BUSINESS_CONFIG.brand.nameEn}
                  className="h-8 w-auto"
                />
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label={isAr ? 'إغلاق القائمة' : 'Close menu'}
                  className="w-10 h-10 -me-2 flex items-center justify-center text-[#252525] cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="mt-5 space-y-1 text-sm font-medium">
                {[
                  { to: '/', label: copy.nav.home },
                  { to: '/shop', label: copy.nav.shop },
                  { to: '/shop?luxury=1', label: copy.nav.luxury },
                  { to: '/shop?gift=Chocolates', label: copy.nav.gifts },
                  { to: '/build-bouquet', label: copy.nav.buildBouquet },
                  { to: '/events', label: copy.nav.events },
                  { to: '/care-guide', label: copy.nav.careGuide },
                  { to: '/about', label: copy.nav.about },
                  { to: '/contact', label: copy.nav.contact },
                ].map((item) => (
                  <Link
                    key={item.to}
                    to={item.to}
                    onClick={() => setMobileMenuOpen(false)}
                    className="block py-2.5 border-b border-[#263D32]/10 text-[#252525] hover:text-[#263D32]"
                  >
                    {item.label}
                  </Link>
                ))}
              </div>

              <div className="mt-6">
                <label
                  htmlFor="mobile-area-select"
                  className="block text-xs text-[#5C5954] mb-1.5"
                >
                  {copy.nav.deliverTo}
                </label>
                <select
                  id="mobile-area-select"
                  value={selectedAreaId}
                  onChange={(e) => setSelectedAreaId(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-white border border-[#263D32]/20"
                >
                  {BUSINESS_CONFIG.deliveryAreas.map((a) => (
                    <option key={a.id} value={a.id}>
                      {isAr ? a.nameAr : a.nameEn} ({a.feeSar} {copy.common.sar})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <a
              href={conciergeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6 w-full py-3 bg-[#263D32] text-[#FAF7F2] text-xs font-medium flex items-center justify-center gap-2"
            >
              <MessageCircle className="w-4 h-4" />
              <span>{copy.footer.whatsappConcierge}</span>
            </a>
          </aside>
        </div>
      )}

      {/* Mobile Bottom Navigation Bar with safe-area support & active state */}
      <nav
        aria-label={isAr ? 'شريط التنقل السفلي' : 'Mobile quick navigation'}
        className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-[#FAF7F2]/98 border-t border-[#263D32]/15 safe-bottom-nav px-1 grid grid-cols-5 items-stretch text-[10px] font-medium text-[#5C5954]"
      >
        <Link
          to="/"
          className={`flex flex-col items-center justify-center gap-0.5 min-h-[56px] px-1 transition-colors ${
            location.pathname === '/' ? 'text-[#263D32] font-semibold' : 'hover:text-[#263D32]'
          }`}
        >
          <Home className="w-[18px] h-[18px]" />
          <span className="truncate">{copy.nav.home}</span>
        </Link>
        <Link
          to="/shop"
          className={`flex flex-col items-center justify-center gap-0.5 min-h-[56px] px-1 transition-colors ${
            location.pathname.startsWith('/shop') ? 'text-[#263D32] font-semibold' : 'hover:text-[#263D32]'
          }`}
        >
          <LayoutGrid className="w-[18px] h-[18px]" />
          <span className="truncate">{isAr ? 'المتجر' : 'Shop'}</span>
        </Link>
        <button
          type="button"
          onClick={() => setSearchModalOpen(true)}
          className="flex flex-col items-center justify-center gap-0.5 min-h-[56px] px-1 hover:text-[#263D32] cursor-pointer"
        >
          <Search className="w-[18px] h-[18px]" />
          <span className="truncate">{copy.nav.search}</span>
        </button>
        <button
          type="button"
          onClick={() => setWishlistDrawerOpen(true)}
          aria-label={`${copy.nav.wishlist} (${wishlist.length})`}
          className="relative flex flex-col items-center justify-center gap-0.5 min-h-[56px] px-1 hover:text-[#263D32] cursor-pointer"
        >
          <span className="relative">
            <Heart className="w-[18px] h-[18px]" />
            {wishlist.length > 0 && (
              <span className="absolute -top-1.5 -end-2.5 min-w-[15px] h-[15px] px-0.5 rounded-full bg-[#B79A68] text-[#FAF7F2] text-[9px] font-semibold flex items-center justify-center tabular-nums">
                {wishlist.length}
              </span>
            )}
          </span>
          <span className="truncate">{isAr ? 'المفضلة' : 'Saved'}</span>
        </button>
        <button
          type="button"
          onClick={() => setCartDrawerOpen(true)}
          aria-label={`${copy.nav.bag} (${totalBagCount})`}
          className="relative flex flex-col items-center justify-center gap-0.5 min-h-[56px] px-1 text-[#263D32] font-semibold cursor-pointer"
        >
          <span className="relative">
            <ShoppingBag className="w-[18px] h-[18px]" />
            {totalBagCount > 0 && (
              <span className="absolute -top-1.5 -end-2.5 min-w-[15px] h-[15px] px-0.5 rounded-full bg-[#263D32] text-[#FAF7F2] text-[9px] font-semibold flex items-center justify-center tabular-nums">
                {totalBagCount}
              </span>
            )}
          </span>
          <span className="truncate">{copy.nav.bag}</span>
        </button>
      </nav>
    </>
  );
}
