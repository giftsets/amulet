#!/usr/bin/env node
/**
 * Generates 36 SEO-ready static HTML pages (p/1/..p/36/), the root hub +
 * legacy ?index= redirect page (index.html), sitemap.xml, robots.txt,
 * manifest.json, service-worker cleanup script, and assets/data.js.
 */

import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ts = require('/Users/obang/Workspace/Amulet/app/node_modules/typescript');

const APP_DATA_DIR = '/Users/obang/Workspace/Amulet/app/src/res/amulet_data';
const SITE_ROOT = '/Users/obang/Workspace_react/amulet_share_page';
const BASE_URL = 'https://giftsets.github.io/amulet';
const PLAY_STORE_URL = 'https://play.google.com/store/apps/details?id=com.giftsets.amulet.third';
const APP_STORE_URL = 'https://apps.apple.com/app/id1474239446';
const TODAY_ISO = '2026-12-15';

function loadTsModule(filePath) {
  const source = fs.readFileSync(filePath, 'utf8');
  const transpiled = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2020,
      esModuleInterop: true,
    },
  }).outputText;

  const mod = { exports: {} };
  const fakeRequire = (id) => {
    if (id.includes('amulet_detail')) return {};
    return id;
  };
  const fn = new Function('exports', 'module', 'require', transpiled);
  fn(mod.exports, mod, fakeRequire);
  return mod.exports.default || mod.exports;
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function truncateText(text, maxLen = 155) {
  const clean = String(text).replace(/\s+/g, ' ').trim();
  if (clean.length <= maxLen) return clean;
  return clean.slice(0, maxLen - 1).trimEnd() + '…';
}

const UI_STRINGS = {
  ko: {
    appName: '나를 지켜주는 부적',
    shareBadge: '소중한 분이 보내주신 부적',
    secSituations: '이런 상태일 때 지니세요',
    secEnergy: '이 부적이 지키는 기운',
    secRitual: '이렇게 간직하면 좋습니다',
    secAffirmation: '마음속 한 줄 축원',
    ctaTitle: '이 부적을 내 스마트폰에 간직해 보세요',
    ctaSub: '홈 화면 위젯·잠금화면 등록부터 오늘의 운세까지 무료로 만나보세요.',
    benefit1: '전통 무료 부적 36종 위젯 · 잠금화면 바로 등록',
    benefit2: '매일 확인하는 오늘의 운세 · 사주 · 길일 알림',
    benefit3: '내 소원을 직접 새기는 나만의 맞춤 부적',
    downloadGooglePlay: 'Google Play에서 무료 다운로드',
    downloadAppStore: 'App Store에서 무료 다운로드',
    shortGooglePlay: 'Google Play 다운로드',
    shortAppStore: 'App Store 다운로드',
    altAndroidLink: 'Android 기기에서 받기 →',
    altIosLink: 'iOS(iPhone)에서 받기 →',
    copyLink: '링크 복사',
    copied: '복사됨 ✓',
    viewAllAmulets: '전체 부적 36종 둘러보기',
    stickySub: '위젯·잠금화면으로 간직하기',
    stickyBtn: '앱 다운로드',
    hubDocTitle: '나를 지켜주는 부적 - 36종 전통 부적·소원·오늘의 운세',
    hubTitle: '나를 지켜주는 부적',
    hubDesc:
      '재물·연애·시험·건강·삼재까지 지금 나에게 필요한 전통 부적 36종을 스마트폰 위젯과 잠금화면으로 간직해 보세요.',
    hubGridTitle: '무료 부적 36종 전체 보기',
    footerCopy: '© DomiLabs · 나를 지켜주는 부적',
  },
  en: {
    appName: 'Guardian Amulet',
    shareBadge: 'Someone sent you a guardian talisman',
    secSituations: 'When to Carry This Talisman',
    secEnergy: 'Energy It Protects',
    secRitual: 'How to Keep It Close',
    secAffirmation: 'Quiet Affirmation',
    ctaTitle: 'Keep this talisman on your smartphone',
    ctaSub: 'Add it to your home widget or lock screen and explore daily fortune insights.',
    benefit1: '36 traditional talismans for home widget & lock screen',
    benefit2: 'Daily fortune, saju insights & auspicious hour alerts',
    benefit3: 'Craft a custom talisman engraved with your own wish',
    downloadGooglePlay: 'Get it free on Google Play',
    downloadAppStore: 'Download free on App Store',
    shortGooglePlay: 'Google Play',
    shortAppStore: 'App Store',
    altAndroidLink: 'Get for Android →',
    altIosLink: 'Get for iPhone (iOS) →',
    copyLink: 'Copy link',
    copied: 'Copied ✓',
    viewAllAmulets: 'Browse all 36 talismans',
    stickySub: 'Save to widget & lock screen',
    stickyBtn: 'Get App',
    hubDocTitle: 'Guardian Amulet - 36 Traditional Talismans & Daily Fortune',
    hubTitle: 'Guardian Amulet',
    hubDesc:
      'Discover 36 traditional talismans for wealth, love, focus, health, and protection—ready to keep as your phone widget or lock screen.',
    hubGridTitle: 'All 36 Traditional Talismans',
    footerCopy: '© DomiLabs · Guardian Amulet',
  },
  'zh-TW': {
    appName: '守護我的靈符',
    shareBadge: '親友為您送上守護靈符',
    secSituations: '適合配戴的時刻',
    secEnergy: '這道靈符守護的能量',
    secRitual: '日常隨身小撇步',
    secAffirmation: '心中一念祝禱',
    ctaTitle: '將這道靈符珍藏在手機裡',
    ctaSub: '立即免費設為桌面小工具與鎖定畫面，並探索每日運勢指引。',
    benefit1: '36 種傳統靈符一鍵設為小工具 · 鎖定畫面',
    benefit2: '每日運勢解析 · 八字命理 · 吉時提醒',
    benefit3: '親筆許願打造專屬客製靈符與每日祈福',
    downloadGooglePlay: '前往 Google Play 免費下載',
    downloadAppStore: '前往 App Store 免費下載',
    shortGooglePlay: 'Google Play 下載',
    shortAppStore: 'App Store 下載',
    altAndroidLink: '前往 Android 版下載 →',
    altIosLink: '前往 iOS (iPhone) 版下載 →',
    copyLink: '複製連結',
    copied: '已複製 ✓',
    viewAllAmulets: '瀏覽全部 36 種靈符',
    stickySub: '設為桌面小工具與鎖定畫面',
    stickyBtn: '下載 App',
    hubDocTitle: '守護我的靈符 - 36種傳統開運靈符與每日運勢',
    hubTitle: '守護我的靈符',
    hubDesc:
      '匯集財運、愛情、考運、健康與避凶等 36 種傳統靈符，隨時設為手機小工具與鎖定畫面安穩守護。',
    hubGridTitle: '全部 36 種免費靈符一覽',
    footerCopy: '© DomiLabs · 守護我的靈符',
  },
  ja: {
    appName: '私を守るお守り',
    shareBadge: '大切な方から贈られたお守り',
    secSituations: 'このような時にお持ちください',
    secEnergy: 'このお守りが宿す気運',
    secRitual: 'おすすめの持ち歩き方',
    secAffirmation: '心に唱える一言の祈り',
    ctaTitle: 'このお守りをスマートフォンで大切に持ち歩く',
    ctaSub: 'ホーム画面ウィジェット・壁紙設定から今日の運勢まで無料でご利用いただけます。',
    benefit1: '伝統のお守り36種をウィジェット・待受画面にすぐ設定',
    benefit2: '毎日確認できる今日の運勢・四柱推命・吉日リマインダー',
    benefit3: 'あなたの願いを直接込めるオーダーメイドお守り作成',
    downloadGooglePlay: 'Google Playで無料ダウンロード',
    downloadAppStore: 'App Storeで無料ダウンロード',
    shortGooglePlay: 'Google Play',
    shortAppStore: 'App Store',
    altAndroidLink: 'Android版をダウンロード →',
    altIosLink: 'iPhone (iOS)版をダウンロード →',
    copyLink: 'リンクをコピー',
    copied: 'コピーしました ✓',
    viewAllAmulets: '全36種のお守りを見る',
    stickySub: 'ウィジェット・壁紙として持ち歩く',
    stickyBtn: 'アプリを入手',
    hubDocTitle: '私を守るお守り - 伝統のお守り36種・願い・今日の運勢',
    hubTitle: '私を守るお守り',
    hubDesc:
      '金運・恋愛・合格・健康・厄除けまで、今のあなたに必要な伝統のお守り36種をスマートフォンのウィジェットや壁紙で毎日お持ちいただけます。',
    hubGridTitle: '無料のお守り36種一覧',
    footerCopy: '© DomiLabs · 私を守るお守り',
  },
};

function loadLocaleBundle(langFileSuffix) {
  const list = loadTsModule(path.join(APP_DATA_DIR, `amulet_data_${langFileSuffix}.ts`));

  const byId = {};
  for (let id = 1; id <= 36; id++) {
    const entry = list.find((item) => item.id === id);
    if (!entry || !entry.tags || !entry.lead || !entry.situations || !entry.energy || !entry.ritualTip || !entry.affirmation) {
      throw new Error(`Missing data for ${langFileSuffix} id=${id}`);
    }
    byId[id] = {
      id,
      title: entry.amuletTitle,
      tags: entry.tags,
      lead: entry.lead,
      situations: entry.situations,
      energy: entry.energy,
      ritualTip: entry.ritualTip,
      affirmation: entry.affirmation,
    };
  }
  return byId;
}

function buildHeaderHtml(rootPrefix) {
  const ui = UI_STRINGS.ko;
  return `
  <header class="site-header">
    <div class="header-inner">
      <a class="brand-link" href="${rootPrefix}">
        <img class="brand-icon" src="${rootPrefix}ic_app.png" alt="${escapeHtml(ui.appName)}" width="28" height="28" />
        <span class="brand-name" data-i18n="appName">${escapeHtml(ui.appName)}</span>
      </a>
      <div class="lang-switcher" role="group" aria-label="Language">
        <button type="button" class="lang-btn is-active" data-lang="ko">KO</button>
        <button type="button" class="lang-btn" data-lang="en">EN</button>
        <button type="button" class="lang-btn" data-lang="zh-TW">繁體</button>
        <button type="button" class="lang-btn" data-lang="ja">日本語</button>
      </div>
    </div>
  </header>`;
}

function buildStickyBarHtml(rootPrefix) {
  const ui = UI_STRINGS.ko;
  return `
  <div class="sticky-bar">
    <div class="sticky-inner">
      <div class="sticky-brand">
        <img class="sticky-icon" src="${rootPrefix}ic_app.png" alt="" width="34" height="34" />
        <div class="sticky-copy">
          <div class="sticky-title" data-i18n="appName">${escapeHtml(ui.appName)}</div>
          <div class="sticky-sub" data-i18n="stickySub">${escapeHtml(ui.stickySub)}</div>
        </div>
      </div>
      <div class="sticky-actions" id="sticky-actions">
        <a class="sticky-btn" href="${PLAY_STORE_URL}" target="_blank" rel="noopener noreferrer">Android</a>
        <a class="sticky-btn-ghost" href="${APP_STORE_URL}" target="_blank" rel="noopener noreferrer">iOS</a>
      </div>
    </div>
  </div>`;
}

function renderDetailPage(id, item) {
  const padded = String(id).padStart(2, '0');
  const ui = UI_STRINGS.ko;
  const canonicalUrl = `${BASE_URL}/p/${id}/`;
  const ogImageUrl = `${BASE_URL}/assets/og/og_${padded}.jpg`;
  const pageTitle = `${item.title} - ${item.tags.slice(0, 2).join('·')} | ${ui.appName}`;
  const metaDesc = truncateText(`${item.lead} ${item.energy}`, 155);
  const keywords = `${item.title}, ${item.tags.join(', ')}, 부적, 무료 부적, 스마트폰 부적, 위젯 부적, ${ui.appName}`;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Article',
        headline: item.title,
        description: metaDesc,
        image: ogImageUrl,
        inLanguage: 'ko',
        mainEntityOfPage: canonicalUrl,
        publisher: {
          '@type': 'Organization',
          name: 'DomiLabs',
          logo: {
            '@type': 'ImageObject',
            url: `${BASE_URL}/logo512.png`,
          },
        },
      },
      {
        '@type': 'SoftwareApplication',
        name: ui.appName,
        operatingSystem: 'Android, iOS',
        applicationCategory: 'LifestyleApplication',
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'KRW',
        },
        downloadUrl: PLAY_STORE_URL,
      },
    ],
  };

  const tagsHtml = item.tags
    .map((tag) => `<span class="tag-chip">#${escapeHtml(tag)}</span>`)
    .join('');

  const situationsHtml = item.situations
    .map(
      (s) =>
        `<li class="situation-item"><span class="situation-bullet">·</span><span>${escapeHtml(
          s,
        )}</span></li>`,
    )
    .join('');

  return `<!doctype html>
<html lang="ko">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
  <meta name="theme-color" content="#110E0B" />
  <meta name="google-site-verification" content="fMZUpldjIPcAedRYUxesnDbzhC1x7SFdv7zifJrAyag" />
  <title>${escapeHtml(pageTitle)}</title>
  <meta name="description" content="${escapeHtml(metaDesc)}" />
  <meta name="keywords" content="${escapeHtml(keywords)}" />
  <link rel="canonical" href="${canonicalUrl}" />

  <link rel="icon" href="../../favicon.ico" sizes="any" />
  <link rel="icon" type="image/png" sizes="32x32" href="../../favicon-32x32.png" />
  <link rel="apple-touch-icon" sizes="180x180" href="../../apple-touch-icon.png" />
  <link rel="manifest" href="../../manifest.json" />

  <meta property="og:type" content="article" />
  <meta property="og:site_name" content="${escapeHtml(ui.appName)}" />
  <meta property="og:title" content="${escapeHtml(item.title)} | ${escapeHtml(ui.appName)}" />
  <meta property="og:description" content="${escapeHtml(item.lead)}" />
  <meta property="og:url" content="${canonicalUrl}" />
  <meta property="og:image" content="${ogImageUrl}" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />

  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${escapeHtml(item.title)} | ${escapeHtml(ui.appName)}" />
  <meta name="twitter:description" content="${escapeHtml(item.lead)}" />
  <meta name="twitter:image" content="${ogImageUrl}" />

  <script type="application/ld+json">${JSON.stringify(jsonLd)}</script>
  <link rel="stylesheet" href="../../assets/styles.css" />
  <script src="../../assets/data.js" defer></script>
  <script src="../../assets/app.js" defer></script>
</head>
<body data-amulet-id="${id}">
  <div class="page-bg" aria-hidden="true"></div>
  <div class="page-vignette" aria-hidden="true"></div>
  ${buildHeaderHtml('../../')}

  <main class="container">
    <section class="detail-hero">
      <div class="share-badge" data-i18n="shareBadge">${escapeHtml(ui.shareBadge)}</div>
      <div class="amulet-frame">
        <img
          class="amulet-img"
          src="../../assets/amulet/amulet_${padded}.png"
          alt="${escapeHtml(item.title)}"
          draggable="false"
          width="280"
          height="410"
        />
      </div>
      <h1 class="amulet-title" id="amulet-title">${escapeHtml(item.title)}</h1>
      <div class="tag-row" id="amulet-tags">${tagsHtml}</div>
      <p class="lead-text" id="amulet-lead">${escapeHtml(item.lead)}</p>
    </section>

    <div class="divider"></div>

    <section class="section-block">
      <h2 class="section-title" data-i18n="secSituations">${escapeHtml(ui.secSituations)}</h2>
      <ul class="situation-list" id="amulet-situations">${situationsHtml}</ul>
    </section>

    <section class="section-block">
      <h2 class="section-title" data-i18n="secEnergy">${escapeHtml(ui.secEnergy)}</h2>
      <p class="section-body" id="amulet-energy">${escapeHtml(item.energy)}</p>
    </section>

    <section class="section-block">
      <h2 class="section-title" data-i18n="secRitual">${escapeHtml(ui.secRitual)}</h2>
      <div class="ritual-box" id="amulet-ritual">${escapeHtml(item.ritualTip)}</div>
    </section>

    <section class="section-block">
      <h2 class="section-title" data-i18n="secAffirmation">${escapeHtml(ui.secAffirmation)}</h2>
      <blockquote class="affirmation-box" id="amulet-affirmation">“${escapeHtml(
        item.affirmation,
      )}”</blockquote>
    </section>

    <section class="cta-card">
      <div class="cta-head">
        <img class="cta-app-icon" src="../../ic_app.png" alt="" width="48" height="48" />
        <div>
          <h2 class="cta-heading" data-i18n="ctaTitle">${escapeHtml(ui.ctaTitle)}</h2>
          <p class="cta-sub" data-i18n="ctaSub">${escapeHtml(ui.ctaSub)}</p>
        </div>
      </div>

      <ul class="cta-benefits">
        <li><span class="cta-check">✓</span><span data-i18n="benefit1">${escapeHtml(ui.benefit1)}</span></li>
        <li><span class="cta-check">✓</span><span data-i18n="benefit2">${escapeHtml(ui.benefit2)}</span></li>
        <li><span class="cta-check">✓</span><span data-i18n="benefit3">${escapeHtml(ui.benefit3)}</span></li>
      </ul>

      <div class="store-buttons is-two-col" id="store-buttons">
        <a class="btn-store btn-store-primary" href="${PLAY_STORE_URL}" target="_blank" rel="noopener noreferrer">${escapeHtml(
    ui.shortGooglePlay,
  )}</a>
        <a class="btn-store btn-store-secondary" href="${APP_STORE_URL}" target="_blank" rel="noopener noreferrer">${escapeHtml(
    ui.shortAppStore,
  )}</a>
      </div>

      <div class="alt-store-row">
        <a class="alt-store-link is-hidden" id="alt-store-link" href="${APP_STORE_URL}" target="_blank" rel="noopener noreferrer"></a>
        <button type="button" class="btn-copy-link" id="copy-link-btn" data-i18n="copyLink">${escapeHtml(
          ui.copyLink,
        )}</button>
      </div>
    </section>

    <div class="hub-return-wrap">
      <a class="hub-return-link" href="../../" data-i18n="viewAllAmulets">${escapeHtml(
        ui.viewAllAmulets,
      )}</a>
    </div>

    <footer class="site-footer" data-i18n="footerCopy">${escapeHtml(ui.footerCopy)}</footer>
  </main>

  ${buildStickyBarHtml('../../')}
</body>
</html>
`;
}

function renderHubPage(koAmulets) {
  const ui = UI_STRINGS.ko;
  const canonicalUrl = `${BASE_URL}/`;
  const ogImageUrl = `${BASE_URL}/assets/og/og_home.jpg`;
  const keywords =
    '나를 지켜주는 부적, 무료 부적, 스마트폰 부적, 재물 부적, 사랑 부적, 합격 부적, 삼재 부적, 건강 부적, 위젯 부적';

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        name: ui.appName,
        url: canonicalUrl,
        description: ui.hubDesc,
        inLanguage: 'ko',
      },
      {
        '@type': 'SoftwareApplication',
        name: ui.appName,
        operatingSystem: 'Android, iOS',
        applicationCategory: 'LifestyleApplication',
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'KRW',
        },
        downloadUrl: PLAY_STORE_URL,
      },
    ],
  };

  // Ordered nicely: popular ones first, then remaining 1..36
  const preferredOrder = [16, 24, 5, 8, 32, 15, 13, 34, 25, 11, 28, 19, 3, 26, 27, 12, 10, 21, 14, 18, 29, 6, 7, 30, 36, 33, 17, 2, 1, 4, 9, 23, 20, 35, 22, 31];
  const cardsHtml = preferredOrder
    .map((id) => {
      const item = koAmulets[id];
      const padded = String(id).padStart(2, '0');
      const tagsLine = item.tags.map((t) => `#${t}`).join(' ');
      return `
        <a class="grid-card" href="./p/${id}/" data-amulet-id="${id}">
          <div class="grid-card-img-wrap">
            <img
              class="grid-card-img"
              src="./assets/amulet/amulet_${padded}.png"
              alt="${escapeHtml(item.title)}"
              loading="lazy"
              draggable="false"
              width="280"
              height="410"
            />
          </div>
          <div class="grid-card-body">
            <div class="grid-card-title">${escapeHtml(item.title)}</div>
            <div class="grid-card-tags">${escapeHtml(tagsLine)}</div>
          </div>
        </a>`;
    })
    .join('');

  return `<!doctype html>
<html lang="ko">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
  <meta name="theme-color" content="#110E0B" />
  <meta name="google-site-verification" content="fMZUpldjIPcAedRYUxesnDbzhC1x7SFdv7zifJrAyag" />
  <title>${escapeHtml(ui.hubDocTitle)}</title>
  <meta name="description" content="${escapeHtml(ui.hubDesc)}" />
  <meta name="keywords" content="${escapeHtml(keywords)}" />
  <link rel="canonical" href="${canonicalUrl}" />

  <script>
    (function () {
      var params = new URLSearchParams(window.location.search);
      var rawId = params.get('id');
      var rawIdx = params.get('index');
      var lang = params.get('lang');
      var targetId = null;
      if (rawId !== null && rawId !== '') {
        var parsedId = Number(rawId);
        if (Number.isFinite(parsedId) && parsedId >= 1 && parsedId <= 36) {
          targetId = Math.floor(parsedId);
        }
      } else if (rawIdx !== null && rawIdx !== '') {
        var parsedIdx = Number(rawIdx);
        if (Number.isFinite(parsedIdx) && parsedIdx >= 0) {
          targetId = parsedIdx >= 36 ? 36 : Math.floor(parsedIdx) + 1;
        }
      }
      if (targetId !== null) {
        var nextUrl = './p/' + targetId + '/' + (lang ? '?lang=' + encodeURIComponent(lang) : '');
        window.location.replace(nextUrl);
      }
    })();
  </script>

  <link rel="icon" href="./favicon.ico" sizes="any" />
  <link rel="icon" type="image/png" sizes="32x32" href="./favicon-32x32.png" />
  <link rel="apple-touch-icon" sizes="180x180" href="./apple-touch-icon.png" />
  <link rel="manifest" href="./manifest.json" />

  <meta property="og:type" content="website" />
  <meta property="og:site_name" content="${escapeHtml(ui.appName)}" />
  <meta property="og:title" content="${escapeHtml(ui.hubDocTitle)}" />
  <meta property="og:description" content="${escapeHtml(ui.hubDesc)}" />
  <meta property="og:url" content="${canonicalUrl}" />
  <meta property="og:image" content="${ogImageUrl}" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />

  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${escapeHtml(ui.hubDocTitle)}" />
  <meta name="twitter:description" content="${escapeHtml(ui.hubDesc)}" />
  <meta name="twitter:image" content="${ogImageUrl}" />

  <script type="application/ld+json">${JSON.stringify(jsonLd)}</script>
  <link rel="stylesheet" href="./assets/styles.css" />
  <script src="./assets/data.js" defer></script>
  <script src="./assets/app.js" defer></script>
</head>
<body>
  <div class="page-bg" aria-hidden="true"></div>
  <div class="page-vignette" aria-hidden="true"></div>
  ${buildHeaderHtml('./')}

  <main class="container">
    <section class="hub-hero">
      <img class="hub-icon" src="./ic_app.png" alt="${escapeHtml(ui.appName)}" width="68" height="68" />
      <h1 class="hub-title" data-i18n="hubTitle">${escapeHtml(ui.hubTitle)}</h1>
      <p class="hub-desc" data-i18n="hubDesc">${escapeHtml(ui.hubDesc)}</p>
    </section>

    <section class="cta-card" style="margin-top: 18px;">
      <div class="store-buttons is-two-col" id="store-buttons" style="margin-top: 0;">
        <a class="btn-store btn-store-primary" href="${PLAY_STORE_URL}" target="_blank" rel="noopener noreferrer">${escapeHtml(
    ui.shortGooglePlay,
  )}</a>
        <a class="btn-store btn-store-secondary" href="${APP_STORE_URL}" target="_blank" rel="noopener noreferrer">${escapeHtml(
    ui.shortAppStore,
  )}</a>
      </div>
      <div class="alt-store-row">
        <a class="alt-store-link is-hidden" id="alt-store-link" href="${APP_STORE_URL}" target="_blank" rel="noopener noreferrer"></a>
      </div>
    </section>

    <div class="divider"></div>

    <section>
      <h2 class="hub-section-heading" data-i18n="hubGridTitle">${escapeHtml(ui.hubGridTitle)}</h2>
      <div class="amulet-grid">${cardsHtml}</div>
    </section>

    <footer class="site-footer" data-i18n="footerCopy">${escapeHtml(ui.footerCopy)}</footer>
  </main>

  ${buildStickyBarHtml('./')}
</body>
</html>
`;
}

function buildSitemapXml() {
  const urls = [`  <url>\n    <loc>${BASE_URL}/</loc>\n    <lastmod>${TODAY_ISO}</lastmod>\n    <priority>1.0</priority>\n  </url>`];
  for (let id = 1; id <= 36; id++) {
    urls.push(
      `  <url>\n    <loc>${BASE_URL}/p/${id}/</loc>\n    <lastmod>${TODAY_ISO}</lastmod>\n    <priority>0.8</priority>\n  </url>`,
    );
  }
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join(
    '\n',
  )}\n</urlset>\n`;
}

function cleanLegacyCraArtifacts() {
  const legacyPaths = ['static', 'asset-manifest.json'];
  for (const rel of legacyPaths) {
    const full = path.join(SITE_ROOT, rel);
    if (fs.existsSync(full)) {
      fs.rmSync(full, { recursive: true, force: true });
    }
  }
  for (const name of fs.readdirSync(SITE_ROOT)) {
    if (name.startsWith('precache-manifest.') && name.endsWith('.js')) {
      fs.rmSync(path.join(SITE_ROOT, name), { force: true });
    }
  }
}

function main() {
  const ko = loadLocaleBundle('ko');
  const en = loadLocaleBundle('en');
  const zhTw = loadLocaleBundle('zh_tw');
  const ja = loadLocaleBundle('ja');

  // 1. assets/data.js
  const siteData = {
    ui: UI_STRINGS,
    amulets: {
      ko,
      en,
      'zh-TW': zhTw,
      ja,
    },
  };
  fs.mkdirSync(path.join(SITE_ROOT, 'assets'), { recursive: true });
  fs.writeFileSync(
    path.join(SITE_ROOT, 'assets/data.js'),
    `window.AMULET_SITE_DATA = ${JSON.stringify(siteData)};\n`,
    'utf8',
  );

  // 2. 36 static SEO pages
  for (let id = 1; id <= 36; id++) {
    const pageDir = path.join(SITE_ROOT, 'p', String(id));
    fs.mkdirSync(pageDir, { recursive: true });
    fs.writeFileSync(path.join(pageDir, 'index.html'), renderDetailPage(id, ko[id]), 'utf8');
  }

  // 3. Root hub + ?index= redirect page
  fs.writeFileSync(path.join(SITE_ROOT, 'index.html'), renderHubPage(ko), 'utf8');

  // 4. sitemap.xml & robots.txt
  fs.writeFileSync(path.join(SITE_ROOT, 'sitemap.xml'), buildSitemapXml(), 'utf8');
  fs.writeFileSync(
    path.join(SITE_ROOT, 'robots.txt'),
    `User-agent: *\nAllow: /\n\nSitemap: ${BASE_URL}/sitemap.xml\n`,
    'utf8',
  );

  // 5. manifest.json
  const manifest = {
    short_name: '나를 지켜주는 부적',
    name: '나를 지켜주는 부적 - 36종 전통 부적·소원·운세',
    icons: [
      { src: 'favicon.ico', sizes: '48x48 32x32 16x16', type: 'image/x-icon' },
      { src: 'logo192.png', type: 'image/png', sizes: '192x192' },
      { src: 'logo512.png', type: 'image/png', sizes: '512x512' },
    ],
    start_url: '.',
    display: 'standalone',
    theme_color: '#110E0B',
    background_color: '#110E0B',
  };
  fs.writeFileSync(
    path.join(SITE_ROOT, 'manifest.json'),
    JSON.stringify(manifest, null, 2) + '\n',
    'utf8',
  );

  // 6. Auto-unregister legacy CRA service worker so returning visitors get fresh pages
  const swCleanup = `self.addEventListener('install', function () {
  self.skipWaiting();
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (key) { return caches.delete(key); }));
    }).then(function () {
      return self.registration.unregister();
    }).then(function () {
      return self.clients.matchAll({ type: 'window' });
    }).then(function (clients) {
      clients.forEach(function (client) {
        if (client.url && 'navigate' in client) {
          client.navigate(client.url);
        }
      });
    })
  );
});
`;
  fs.writeFileSync(path.join(SITE_ROOT, 'service-worker.js'), swCleanup, 'utf8');

  // 7. Remove legacy CRA build files
  cleanLegacyCraArtifacts();

  console.log('Generated 36 SEO pages, root hub, sitemap.xml, robots.txt, manifest.json, service-worker.js, and assets/data.js.');
}

main();
