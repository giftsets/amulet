(function () {
  var PLAY_STORE_URL =
    'https://play.google.com/store/apps/details?id=com.giftsets.amulet.third';
  var APP_STORE_URL = 'https://apps.apple.com/app/id1474239446';

  function detectOS() {
    var ua = navigator.userAgent || navigator.vendor || '';
    if (/iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)) {
      return 'ios';
    }
    if (/android/i.test(ua)) {
      return 'android';
    }
    return 'desktop';
  }

  function normalizeLang(raw) {
    if (!raw) return null;
    var lower = String(raw).toLowerCase();
    if (lower === 'ko' || lower.indexOf('ko-') === 0) return 'ko';
    if (
      lower === 'zh-tw' ||
      lower === 'zh-hant' ||
      lower === 'zh-hk' ||
      lower === 'zh-mo' ||
      lower.indexOf('zh') === 0
    ) {
      return 'zh-TW';
    }
    if (lower === 'en' || lower.indexOf('en-') === 0) return 'en';
    if (lower === 'ja' || lower.indexOf('ja-') === 0) return 'ja';
    return null;
  }

  function detectInitialLang() {
    var params = new URLSearchParams(window.location.search);
    var fromQuery = normalizeLang(params.get('lang'));
    if (fromQuery) return fromQuery;

    try {
      var saved = normalizeLang(window.localStorage.getItem('amulet_site_lang'));
      if (saved) return saved;
    } catch (e) {}

    var nav = normalizeLang(navigator.language || (navigator.languages && navigator.languages[0]));
    return nav || 'ko';
  }

  function getStoreButtonsHtml(os, ui) {
    if (os === 'ios') {
      return (
        '<a class="btn-store btn-store-primary" href="' +
        APP_STORE_URL +
        '" target="_blank" rel="noopener noreferrer">' +
        escapeHtml(ui.downloadAppStore) +
        '</a>'
      );
    }
    if (os === 'android') {
      return (
        '<a class="btn-store btn-store-primary" href="' +
        PLAY_STORE_URL +
        '" target="_blank" rel="noopener noreferrer">' +
        escapeHtml(ui.downloadGooglePlay) +
        '</a>'
      );
    }
    return (
      '<a class="btn-store btn-store-primary" href="' +
      PLAY_STORE_URL +
      '" target="_blank" rel="noopener noreferrer">' +
      escapeHtml(ui.shortGooglePlay) +
      '</a>' +
      '<a class="btn-store btn-store-secondary" href="' +
      APP_STORE_URL +
      '" target="_blank" rel="noopener noreferrer">' +
      escapeHtml(ui.shortAppStore) +
      '</a>'
    );
  }

  function getStickyActionsHtml(os, ui) {
    if (os === 'ios') {
      return (
        '<a class="sticky-btn" href="' +
        APP_STORE_URL +
        '" target="_blank" rel="noopener noreferrer">' +
        escapeHtml(ui.stickyBtn) +
        '</a>'
      );
    }
    if (os === 'android') {
      return (
        '<a class="sticky-btn" href="' +
        PLAY_STORE_URL +
        '" target="_blank" rel="noopener noreferrer">' +
        escapeHtml(ui.stickyBtn) +
        '</a>'
      );
    }
    return (
      '<a class="sticky-btn" href="' +
      PLAY_STORE_URL +
      '" target="_blank" rel="noopener noreferrer">Android</a>' +
      '<a class="sticky-btn-ghost" href="' +
      APP_STORE_URL +
      '" target="_blank" rel="noopener noreferrer">iOS</a>'
    );
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function applyUI(lang, os) {
    var data = window.AMULET_SITE_DATA;
    if (!data || !data.ui) return;

    var ui = data.ui[lang] || data.ui.ko;
    document.documentElement.lang = lang === 'zh-TW' ? 'zh-Hant' : lang;

    var langButtons = document.querySelectorAll('.lang-btn[data-lang]');
    langButtons.forEach(function (btn) {
      btn.classList.toggle('is-active', btn.getAttribute('data-lang') === lang);
    });

    var textNodes = document.querySelectorAll('[data-i18n]');
    textNodes.forEach(function (el) {
      var key = el.getAttribute('data-i18n');
      if (ui[key]) {
        el.textContent = ui[key];
      }
    });

    var storeContainer = document.getElementById('store-buttons');
    if (storeContainer) {
      storeContainer.classList.toggle('is-two-col', os === 'desktop');
      storeContainer.innerHTML = getStoreButtonsHtml(os, ui);
    }

    var altLink = document.getElementById('alt-store-link');
    if (altLink) {
      if (os === 'ios') {
        altLink.href = PLAY_STORE_URL;
        altLink.textContent = ui.altAndroidLink;
        altLink.classList.remove('is-hidden');
      } else if (os === 'android') {
        altLink.href = APP_STORE_URL;
        altLink.textContent = ui.altIosLink;
        altLink.classList.remove('is-hidden');
      } else {
        altLink.classList.add('is-hidden');
      }
    }

    var stickyActions = document.getElementById('sticky-actions');
    if (stickyActions) {
      stickyActions.innerHTML = getStickyActionsHtml(os, ui);
    }

    var pageIdAttr = document.body.getAttribute('data-amulet-id');
    if (pageIdAttr) {
      var amuletId = Number(pageIdAttr);
      var item = data.amulets && data.amulets[lang] && data.amulets[lang][amuletId];
      if (item) {
        var titleEl = document.getElementById('amulet-title');
        var tagsEl = document.getElementById('amulet-tags');
        var leadEl = document.getElementById('amulet-lead');
        var situationsEl = document.getElementById('amulet-situations');
        var energyEl = document.getElementById('amulet-energy');
        var ritualEl = document.getElementById('amulet-ritual');
        var affirmationEl = document.getElementById('amulet-affirmation');

        if (titleEl) titleEl.textContent = item.title;
        if (tagsEl) {
          tagsEl.innerHTML = item.tags
            .map(function (t) {
              return '<span class="tag-chip">#' + escapeHtml(t) + '</span>';
            })
            .join('');
        }
        if (leadEl) leadEl.textContent = item.lead;
        if (situationsEl) {
          situationsEl.innerHTML = item.situations
            .map(function (s) {
              return (
                '<li class="situation-item"><span class="situation-bullet">·</span><span>' +
                escapeHtml(s) +
                '</span></li>'
              );
            })
            .join('');
        }
        if (energyEl) energyEl.textContent = item.energy;
        if (ritualEl) ritualEl.textContent = item.ritualTip;
        if (affirmationEl) affirmationEl.textContent = '“' + item.affirmation + '”';

        document.title = item.title + ' | ' + ui.appName;
      }
    } else {
      // Root hub page
      var cards = document.querySelectorAll('.grid-card[data-amulet-id]');
      cards.forEach(function (card) {
        var id = Number(card.getAttribute('data-amulet-id'));
        var entry = data.amulets && data.amulets[lang] && data.amulets[lang][id];
        if (!entry) return;
        var cardTitle = card.querySelector('.grid-card-title');
        var cardTags = card.querySelector('.grid-card-tags');
        if (cardTitle) cardTitle.textContent = entry.title;
        if (cardTags) {
          cardTags.textContent = entry.tags
            .map(function (t) {
              return '#' + t;
            })
            .join(' ');
        }
      });
      document.title = ui.hubDocTitle;
    }
  }

  function preventAmuletSave(event) {
    var target = event.target;
    if (
      target &&
      target.closest &&
      target.closest('.amulet-frame, .grid-card-img-wrap, .amulet-img, .grid-card-img')
    ) {
      event.preventDefault();
    }
  }

  function init() {
    var os = detectOS();
    var currentLang = detectInitialLang();
    applyUI(currentLang, os);

    document.addEventListener('contextmenu', preventAmuletSave);
    document.addEventListener('dragstart', preventAmuletSave);

    document.querySelectorAll('.lang-btn[data-lang]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var nextLang = btn.getAttribute('data-lang');
        if (!nextLang) return;
        currentLang = nextLang;
        try {
          window.localStorage.setItem('amulet_site_lang', nextLang);
        } catch (e) {}
        applyUI(nextLang, os);
      });
    });

    var copyBtn = document.getElementById('copy-link-btn');
    if (copyBtn) {
      copyBtn.addEventListener('click', function () {
        var data = window.AMULET_SITE_DATA;
        var ui = (data && data.ui && (data.ui[currentLang] || data.ui.ko)) || {};
        var url = window.location.href;
        var done = function () {
          copyBtn.textContent = ui.copied || '복사됨';
          setTimeout(function () {
            copyBtn.textContent = ui.copyLink || '링크 복사';
          }, 1800);
        };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(url).then(done).catch(done);
        } else {
          var ta = document.createElement('textarea');
          ta.value = url;
          ta.style.position = 'fixed';
          ta.style.opacity = '0';
          document.body.appendChild(ta);
          ta.select();
          try {
            document.execCommand('copy');
          } catch (e) {}
          document.body.removeChild(ta);
          done();
        }
      });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
