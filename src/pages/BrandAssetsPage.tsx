import { ArrowLeft, Download, ExternalLink, FileText, FolderArchive } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { BUSINESS_CONFIG } from '../config/business';
import { useWanzahStore } from '../store/useStore';

interface AssetEntry {
  id: string;
  titleEn: string;
  titleAr: string;
  usageEn: string;
  usageAr: string;
  dimensions: string;
  pdf: string;
  svg: string;
  pngDark: string;
  pngIvory: string;
  previewClassName: string;
  wide?: boolean;
}

const ASSETS: AssetEntry[] = [
  {
    id: 'emblem',
    titleEn: 'Botanical Emblem',
    titleAr: 'الرمز النباتي (الأيقونة)',
    usageEn: 'Standalone three-leaf icon for social avatars, wax seals, stickers, and favicons.',
    usageAr: 'أيقونة الأوراق الثلاثية المستقلة لصور الحسابات والأختام والملصقات وأيقونة الموقع.',
    ...BUSINESS_CONFIG.brand.logoParts.emblem,
    previewClassName: 'max-h-36 w-auto',
  },
  {
    id: 'wordmark',
    titleEn: 'Combined Wordmark',
    titleAr: 'الشعار النصي المدمج (عربي وإنجليزي)',
    usageEn: 'Bilingual Arabic and Latin typography lockup without the botanical emblem.',
    usageAr: 'الاسم العربي والإنجليزي معاً دون الرمز النباتي، مثالي للهيدر أو البطاقات العريضة.',
    ...BUSINESS_CONFIG.brand.logoParts.wordmark,
    previewClassName: 'max-h-32 w-auto',
  },
  {
    id: 'arabic',
    titleEn: 'Arabic Wordmark (وَنكُه)',
    titleAr: 'الشعار النصي العربي (وَنكُه)',
    usageEn: 'Arabic calligraphy wordmark with full diacritics for ribbons, boxes, and stationery.',
    usageAr: 'الاسم العربي بالتشكيل الكامل للشرائط والعلب والمطبوعات الرسمية.',
    ...BUSINESS_CONFIG.brand.logoParts.arabic,
    previewClassName: 'max-h-32 w-auto',
  },
  {
    id: 'latin',
    titleEn: 'Latin Wordmark (WANKAH)',
    titleAr: 'الشعار النصي الإنجليزي (WANKAH)',
    usageEn: 'Clean uppercase Latin mark for slim horizontal ribbons, invoices, and packaging edges.',
    usageAr: 'الاسم الإنجليزي المستقل للحواف الرفيعة والفواتير وتغليف الباقات.',
    ...BUSINESS_CONFIG.brand.logoParts.latin,
    previewClassName: 'max-h-14 w-auto',
  },
  {
    id: 'full',
    titleEn: 'Full Horizontal Lockup',
    titleAr: 'الشعار الكامل الأفقي',
    usageEn: 'Complete tightly cropped vector lockup combining the botanical emblem and bilingual wordmark.',
    usageAr: 'النسخة الكاملة المقصوصة بدقة والتي تجمع بين الرمز النباتي والشعار النصي الثنائي اللغة.',
    ...BUSINESS_CONFIG.brand.logoParts.full,
    previewClassName: 'max-h-32 w-auto',
    wide: true,
  },
];

export function BrandAssetsPage() {
  const { language } = useWanzahStore();
  const isAr = language === 'ar';
  const [surface, setSurface] = useState<'ivory' | 'forest'>('ivory');

  return (
    <div className="bg-[#FAF7F2] min-h-screen py-14 lg:py-20">
      <div className="max-w-[1320px] mx-auto px-6 lg:px-10">
        {/* Back link */}
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.16em] text-[#263D32]/75 hover:text-[#263D32] transition-colors mb-8"
        >
          <ArrowLeft className={`w-3.5 h-3.5 ${isAr ? 'rotate-180' : ''}`} />
          <span>{isAr ? 'العودة إلى الرئيسية' : 'Back to Boutique'}</span>
        </Link>

        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 pb-10 border-b border-[#252525]/15">
          <div className="max-w-2xl">
            <p className="text-[11px] uppercase tracking-[0.22em] text-[#B79A68] mb-3">
              {isAr ? 'ملفات الشعار المقسمة' : 'Divided Vector Brand Kit'}
            </p>
            <h1 className="font-editorial text-4xl lg:text-5xl font-semibold text-[#263D32] leading-[1.08] mb-4">
              {isAr ? 'ملفات الهوية البصرية (PDF / SVG / PNG)' : 'Brand Identity Assets'}
            </h1>
            <p className="text-sm lg:text-[15px] text-[#252525]/75 leading-relaxed">
              {isAr
                ? 'تم تقسيم ملف الشعار الأصلي (logo 4.pdf) بدقة فيكتور كاملة دون أي فقدان للجودة إلى أربعة أجزاء مستقلة بالإضافة إلى النسخة الكاملة المقصوصة، مع توفير صيغ PDF وSVG وPNG باللون الداكن والعاجي.'
                : 'Your single-page logo 4.pdf has been losslessly divided into four standalone vector elements plus a tightly cropped full lockup—exported as print-ready PDFs, scalable SVGs, and high-resolution transparent PNGs.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <a
              href={BUSINESS_CONFIG.brand.logoKitZip}
              download="wankah-divided-brand-kit.zip"
              className="inline-flex items-center gap-2 bg-[#263D32] text-[#FAF7F2] px-5 py-3 text-xs font-medium uppercase tracking-[0.14em] hover:bg-[#1E3128] transition-colors"
            >
              <FolderArchive className="w-4 h-4 text-[#B79A68]" />
              <span>{isAr ? 'تحميل الحزمة الكاملة (ZIP)' : 'Download All (ZIP)'}</span>
            </a>
            <a
              href={BUSINESS_CONFIG.brand.logoSourcePdf}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 border border-[#263D32]/30 text-[#263D32] px-5 py-3 text-xs font-medium uppercase tracking-[0.14em] hover:border-[#263D32] transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>{isAr ? 'الملف الأصلي' : 'Original PDF'}</span>
            </a>
          </div>
        </div>

        {/* Preview surface toggle */}
        <div className="flex flex-wrap items-center justify-between gap-4 py-6">
          <p className="text-xs text-[#252525]/65">
            {isAr
              ? 'اختر لون الخلفية لمعاينة النسخة الداكنة أو العاجية'
              : 'Toggle preview background to inspect dark and ivory exports'}
          </p>
          <div className="inline-flex border border-[#252525]/20">
            <button
              type="button"
              onClick={() => setSurface('ivory')}
              className={`px-4 py-2 text-xs uppercase tracking-[0.14em] transition-colors ${
                surface === 'ivory'
                  ? 'bg-[#263D32] text-[#FAF7F2]'
                  : 'bg-transparent text-[#252525]/70 hover:text-[#252525]'
              }`}
            >
              {isAr ? 'خلفية عاجية' : 'Ivory Surface'}
            </button>
            <button
              type="button"
              onClick={() => setSurface('forest')}
              className={`px-4 py-2 text-xs uppercase tracking-[0.14em] transition-colors border-s border-[#252525]/20 ${
                surface === 'forest'
                  ? 'bg-[#263D32] text-[#FAF7F2]'
                  : 'bg-transparent text-[#252525]/70 hover:text-[#252525]'
              }`}
            >
              {isAr ? 'أخضر داكن' : 'Botanical Green'}
            </button>
          </div>
        </div>

        {/* Assets Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
          {ASSETS.map((asset) => {
            const previewSrc = surface === 'ivory' ? asset.pngDark : asset.pngIvory;
            return (
              <article
                key={asset.id}
                className={`border border-[#252525]/12 bg-white/70 flex flex-col ${
                  asset.wide ? 'md:col-span-2' : ''
                }`}
              >
                <div
                  className={`flex items-center justify-center p-10 border-b border-[#252525]/10 h-[232px] transition-colors ${
                    surface === 'ivory' ? 'bg-[#FAF7F2]' : 'bg-[#263D32]'
                  }`}
                >
                  <img
                    src={previewSrc}
                    alt={isAr ? asset.titleAr : asset.titleEn}
                    className={`${asset.previewClassName} object-contain select-none`}
                  />
                </div>

                <div className="p-6 lg:p-7 flex flex-col flex-1 justify-between gap-5">
                  <div>
                    <div className="flex items-baseline justify-between gap-4 mb-2">
                      <h2 className="font-editorial text-2xl font-semibold text-[#263D32]">
                        {isAr ? asset.titleAr : asset.titleEn}
                      </h2>
                      <span className="text-[11px] font-mono text-[#252525]/55 shrink-0">
                        {asset.dimensions}
                      </span>
                    </div>
                    <p className="text-sm text-[#252525]/70 leading-relaxed">
                      {isAr ? asset.usageAr : asset.usageEn}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5 pt-4 border-t border-[#252525]/10">
                    <a
                      href={asset.pdf}
                      download
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-[#263D32] bg-[#263D32] text-[#FAF7F2] text-[11px] font-medium uppercase tracking-[0.12em] hover:bg-[#1E3128] transition-colors"
                    >
                      <FileText className="w-3.5 h-3.5 text-[#B79A68]" />
                      <span>PDF</span>
                    </a>
                    <a
                      href={asset.svg}
                      download
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-[#263D32]/30 text-[#263D32] text-[11px] font-medium uppercase tracking-[0.12em] hover:border-[#263D32] transition-colors"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>SVG</span>
                    </a>
                    <a
                      href={asset.pngDark}
                      download
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-[#252525]/20 text-[#252525] text-[11px] font-medium uppercase tracking-[0.12em] hover:border-[#252525] transition-colors"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>{isAr ? 'PNG داكن' : 'PNG Dark'}</span>
                    </a>
                    <a
                      href={asset.pngIvory}
                      download
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-[#B79A68]/50 text-[#263D32] text-[11px] font-medium uppercase tracking-[0.12em] hover:border-[#B79A68] transition-colors"
                    >
                      <Download className="w-3.5 h-3.5 text-[#B79A68]" />
                      <span>{isAr ? 'PNG عاجي' : 'PNG Ivory'}</span>
                    </a>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </div>
  );
}
