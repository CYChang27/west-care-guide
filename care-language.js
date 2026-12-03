/* Shared, local-only language preference. Resource records remain one dataset. */
(() => {
  'use strict';
  const params = new URLSearchParams(location.search);
  let saved = '';
  try { saved = localStorage.getItem('zhongxi-language') || ''; } catch {}
  const requested = params.get('lang');
  const language = ['id', 'zh'].includes(requested) ? requested : (saved === 'id' ? 'id' : 'zh');
  const isID = language === 'id';
  document.documentElement.lang = isID ? 'id' : 'zh-Hant';
  document.documentElement.dataset.language = language;
  if (requested === 'id' || requested === 'zh') {
    try { localStorage.setItem('zhongxi-language', language); } catch {}
  }
  const dictionary = {...(window.CARE_ID_UI || {}), ...(window.CARE_ID_RESOURCES || {})};
  const districts = {中區:'Zhong',西區:'Xi',東區:'Dong',南區:'Nan',北區:'Bei',北屯:'Beitun',西屯:'Xitun',南屯:'Nantun',大里:'Dali',霧峰:'Wufeng',烏日:'Wuri',太平:'Taiping',豐原:'Fengyuan',后里:'Houli',潭子:'Tanzi',大雅:'Daya',神岡:'Shengang',沙鹿:'Shalu',龍井:'Longjing',梧棲:'Wuqi',清水:'Qingshui',大甲:'Dajia',大安:'Da’an',外埔:'Waipu',大肚:'Dadu',石岡:'Shigang',新社:'Xinshe',東勢:'Dongshi',和平:'Heping'};
  function area(value) {
    if (!isID) return value;
    if (value === '全區') return 'Seluruh wilayah yang tercantum';
    if (value === '各項服務範圍不同，請查看下方服務細項') return 'Wilayah berbeda untuk setiap layanan. Lihat rincian di bawah.';
    if (value === '臺中市，實際派車範圍請向車隊確認') return 'Taichung; konfirmasikan jangkauan penjemputan dengan operator taksi.';
    if (value === '臺中市合作運動場館') return 'Fasilitas olahraga yang bekerja sama di Taichung';
    return String(value).split(/([、；])/).map(part => {
      if (part === '、') return ', ';
      if (part === '；') return '; ';
      const key = Object.hasOwn(districts, part) ? part : part.replace(/區$/, '');
      return districts[key] ? `${districts[key]} (${part})` : part === '全區' ? 'seluruh wilayah yang tercantum' : part;
    }).join('');
  }
  function t(value) {
    const s = String(value ?? '');
    if (!isID || !s) return s;
    const dict = dictionary;
    if (Object.hasOwn(dict, s)) return dict[s];
    if (/^共 \d+ 筆，現在顯示 \d+ 筆$/.test(s)) return s.replace(/^共 (\d+) 筆，現在顯示 (\d+) 筆$/, '$1 hasil; menampilkan $2');
    if (/^找到 \d+ 筆相關資源，先列出 \d+ 筆供查詢。$/.test(s)) return s.replace(/^找到 (\d+) 筆相關資源，先列出 (\d+) 筆供查詢。$/, 'Ditemukan $1 layanan. Menampilkan $2 terlebih dahulu.');
    const more = s.match(/^查看全部(\d+)筆(.+)$/);
    if (more) return `Lihat semua ${more[1]} hasil: ${t(more[2])}`;
    if (/^收錄\s*\d+\s*筆名冊/.test(s)) {
      const nums = s.match(/收錄\s*(\d+).*另有\s*(\d+)/);
      return nums ? `${nums[1]} catatan layanan dan ${nums[2]} tautan resmi. Versi daftar: 25 November 2026; diperbarui: 3 Desember 2026.` : s;
    }
    for (const [prefix, label] of [['服務時段：','Jam layanan: '],['活動時間：','Jadwal kegiatan: '],['服務地點補充：','Keterangan lokasi: '],['服務地址：','Alamat layanan: '],['資料來源：','Sumber: '],['名冊所列服務：','Layanan dalam daftar: ']]) {
      if (s.startsWith(prefix)) return label + t(s.slice(prefix.length));
    }
    if (s.startsWith('服務範圍：')) return 'Wilayah layanan: ' + area(s.slice(5));
    const phone = s.match(/^(.+?)\s+((?:04|0800|09|19|11)[\d\s()#—\-]+(?:分機\s*\d+)?)$/);
    if (phone) return `${t(phone[1])} ${phone[2].replace('分機', 'ekst.')}`;
    if (s.startsWith('使用 Google 地圖導航到 ')) return 'Petunjuk Google Maps ke ' + s.slice('使用 Google 地圖導航到 '.length);
    if (s.startsWith('聯絡時可以這樣說：')) return 'Contoh kalimat: ' + s.slice(9);
    if (s.includes('｜中西區照顧導航')) return s.replace('｜中西區照顧導航', ' | Panduan Perawatan Zhong–Xi');
    return s;
  }
  function url(href, selectedLanguage = language) {
    if (!href || href.startsWith('#') || /^(?:tel:|mailto:)/.test(href)) return href;
    const target = new URL(href, location.href);
    const folder = location.pathname.slice(0, location.pathname.lastIndexOf('/') + 1);
    if (target.origin !== location.origin || !target.pathname.startsWith(folder) || !/(?:\/(?:index|result|combined)\.html|\/)$/.test(target.pathname)) return href;
    target.searchParams.set('lang', selectedLanguage);
    return target.pathname + target.search + target.hash;
  }
  function apply(root = document.body) {
    if (!root) return;
    if (isID) {
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      const changes = [];
      while (walker.nextNode()) {
        const node = walker.currentNode;
        if (!node.parentElement || node.parentElement.closest('script,style,noscript,[data-keep-zh],.brand-mark,.resource-address-text,.resource-name')) continue;
        const value = node.nodeValue;
        const trimmed = value.trim();
        const translated = t(trimmed);
        if (translated !== trimmed) changes.push([node, value.replace(trimmed, translated)]);
      }
      changes.forEach(([node, text]) => { node.nodeValue = text; });
      root.querySelectorAll('[aria-label],[placeholder],[alt],[title]').forEach(el => {
        if (el.closest('[data-keep-zh]')) return;
        for (const attr of ['aria-label','placeholder','alt','title']) if (el.hasAttribute(attr)) el.setAttribute(attr, t(el.getAttribute(attr)));
      });
    }
    root.querySelectorAll('a[href]').forEach(a => {
      if (a.closest('.language-switch')) return;
      const href = a.getAttribute('href');
      const next = url(href);
      if (next !== href) a.setAttribute('href', next);
    });
  }
  function searchable(resource) {
    const categories = [resource.category, ...(resource.categories || []), ...(resource.supportedServices || [])];
    const extra = categories.map(t).join(' ') + ' ' + t(resource.description);
    const words = {'高齡藥局':'obat apotek farmasi', '餐飲服務':'makanan makan antar katering', '外籍看護':'indonesia pekerja migran penerjemah bahasa', '輔具資源':'kursi roda alat bantu tongkat', '交通接送':'mobil transportasi antar jemput', '社區據點':'kegiatan komunitas makan bersama', '失智支持':'demensia pikun', '心理支持':'stres konseling psikolog', '醫療院所':'dokter rumah sakit klinik', '居家長照':'mandi perawatan rumah', '照顧者':'istirahat lelah dukungan'};
    return extra + ' ' + categories.map(c => words[c] || '').join(' ');
  }
  function communication(idText, zhText) {
    const box = document.createElement('div');
    box.className = 'communication-card';
    const label = document.createElement('strong');
    label.textContent = 'Kalimat untuk ditunjukkan kepada keluarga atau petugas';
    const id = document.createElement('p'); id.lang = 'id'; id.textContent = idText;
    box.append(label, id);
    if (zhText) {
      const zh = document.createElement('p'); zh.lang = 'zh-Hant'; zh.dataset.keepZh = ''; zh.className = 'communication-chinese'; zh.textContent = zhText;
      box.append(zh);
    }
    return box;
  }
  function prepareBilingual() {
    if (!isID) return;
    document.querySelectorAll('#bathing-guide .bathing-script').forEach(p => {
        const chinese = [...p.childNodes].filter(n => n.nodeType === Node.TEXT_NODE).map(n => n.textContent).join('').trim();
        const id = t(chinese);
        if (id !== chinese) p.replaceWith(communication(id, chinese));
      });
  }
  window.CareLang = {isID, language, t, url, apply, area, searchable, communication, prepareBilingual};
  document.addEventListener('DOMContentLoaded', () => {
    const tools = document.querySelector('.reading-tools');
    const switcher = document.createElement('nav');
    switcher.className = 'language-switch'; switcher.setAttribute('aria-label', '語言 / Bahasa');
    for (const [lang, label] of [['zh','繁體中文'], ['id','Bahasa Indonesia']]) {
      const link = document.createElement('a'); link.lang = lang === 'zh' ? 'zh-Hant' : 'id'; link.textContent = label;
      const target = new URL(location.href); target.searchParams.set('lang', lang); link.href = target.pathname + target.search + target.hash;
      if (lang === language) link.setAttribute('aria-current', 'true');
      link.addEventListener('click', event => {
        const next = new URL(link.href, location.href);
        const filter = document.querySelector('.filter.active');
        const district = document.querySelector('.district-filter.active');
        const search = document.querySelector('#resource-search');
        if (filter) next.searchParams.set('category', filter.dataset.filter);
        if (district) next.searchParams.set('district', district.dataset.district);
        if (search?.value) next.searchParams.set('q', search.value);
        else if (search) next.searchParams.delete('q');
        const choice = document.querySelector('#scenario-location');
        if (choice && !choice.closest('[hidden]')) next.searchParams.set('district', choice.value);
        const form = document.querySelector('#combined-form');
        if (form) {
          const values = new FormData(form);
          next.searchParams.set('needs', values.getAll('need').join(','));
          next.searchParams.set('status', values.get('care-status') || 'unknown');
          if (!document.querySelector('#combined-results').hidden) next.searchParams.set('show', '1');
          else next.searchParams.delete('show');
        }
        link.href = next.pathname + next.search + next.hash;
      });
      switcher.append(link);
    }
    if (tools) tools.prepend(switcher); else document.querySelector('.site-header')?.after(switcher);
    if (isID) {
      document.querySelectorAll('.scenario[data-topic]').forEach(card => {
        const item = window.CARE_ID_SCENARIOS?.[card.dataset.topic];
        if (item) { card.querySelector('strong').textContent = item.cardLabel; card.querySelector('small').textContent = item.cardSubtitle; }
      });
      const migrant = document.querySelector('.q-migrant');
      if (migrant) document.querySelector('.quick-title').after(migrant);
      document.querySelectorAll('.q-migrant small').forEach(el => {el.textContent = 'Bahasa Indonesia · gratis · 24 jam';});
      document.querySelectorAll('.q-ltc small').forEach(el => {el.textContent = 'Bersama keluarga: konsultasi layanan lansia';});
      const note = document.createElement('p'); note.className = 'language-note';
      note.textContent = 'Nama dan alamat layanan tetap dalam bahasa Mandarin agar dapat ditunjukkan kepada keluarga, petugas, atau pengemudi. Halaman resmi yang dibuka mungkin berbahasa Mandarin. Untuk bantuan bahasa, hubungi 1955.';
      const target = document.querySelector('#resources .resource-note') || document.querySelector('#result-intro') || document.querySelector('#combined-heading');
      target?.after(note);
      document.title = 'Panduan Perawatan Zhong–Xi | Bahasa Indonesia';
    }
    apply();
  });
})();
