(() => {
  const mount = document.querySelector('#care-learning');
  if (!mount) return;
  const id = CareLang.isID;
  const entries = [
    {zh:'照顧時怎麼說',id:'Berbicara saat merawat lansia',zhCopy:'中印文對照的看護工中文基礎教材，可選擇需要的課次閱讀。',idCopy:'Materi Mandarin–Indonesia untuk pendamping lansia. Buka halaman dan pilih pelajaran yang diperlukan.',source:'勞動部勞動力發展署 · WDA',href:'https://fw.wda.gov.tw/wda-employer/home/textbook/2c9552e063b3dc6d0163b48cb6490047',actionZh:'開啟中印文教材',actionId:'Buka materi Mandarin–Indonesia'},
    {zh:'用藥安全',id:'Penggunaan obat yang aman',zhCopy:'院方提供的印尼語用藥影片。對藥袋或服藥方式有疑問時，請再向藥師或醫療人員確認。',idCopy:'Video rumah sakit dalam bahasa Indonesia. Jika petunjuk obat belum jelas, tanyakan kepada apoteker atau tenaga kesehatan.',source:'新竹臺大分院 · Hsinchu NTU Hospital',href:'https://www.hch.gov.tw/?aid=627&iid=251&page_name=detail&pid=0',actionZh:'開啟印尼語用藥影片頁',actionId:'Buka halaman video obat'},
    {zh:'與失智長者溝通',id:'Berkomunikasi dengan orang dengan demensia',zhCopy:'國健署中、英、越、印尼文溝通單張；進入頁面後選擇印尼文教材。',idCopy:'Lembar komunikasi dari HPA. Pilih berkas berbahasa Indonesia pada halaman resmi.',source:'衛生福利部國民健康署 · HPA',href:'https://www.hpa.gov.tw/Pages/Detail.aspx?nodeid=871&pid=14131&sid=14130',actionZh:'開啟多語溝通單張',actionId:'Buka lembar komunikasi'},
    {zh:'平日學習CPR與噎到急救',id:'Belajar CPR dan pertolongan saat tersedak',zhCopy:'消防局提供的多語急救教學，頁內可選印尼語影片。適合平日學習；緊急時直接撥119並依接線人員指示。',idCopy:'Video pertolongan pertama dari dinas pemadam. Pilih “CPR+哈姆立克急救教學 (印尼語版 Bahasa Indonesia)”. Untuk belajar; saat darurat hubungi 119 dan ikuti petugas.',source:'金門縣消防局／金寧鄉衛生所 · Pemerintah Kinmen',href:'https://jinninghc.kinmen.gov.tw/News_Content.aspx?n=3C6678B762C21300&s=915DDC047C335C63&sms=A2C62D68901B977C',actionZh:'開啟印尼語急救影片入口',actionId:'Buka halaman video pertolongan'}
  ];
  const heading = document.createElement('div');heading.className='section-heading';
  const h2=document.createElement('h2');h2.textContent=id?'Belajar merawat dalam bahasa Indonesia':'印尼語照顧學習與溝通';
  const lead=document.createElement('p');lead.textContent=id?'Materi resmi untuk dipelajari dan dibicarakan bersama keluarga atau tenaga kesehatan.':'看護工可以用熟悉的語言學習，再與家屬或專業人員一起確認。';heading.append(h2,lead);
  const urgent=document.createElement('p');urgent.className='learning-urgent';urgent.textContent=id?'Dalam keadaan darurat, hubungi 119. Jangan menunggu selesai menonton video.':'遇到緊急狀況先撥119，不要等看完教學影片才求救。';
  const grid=document.createElement('div');grid.className='learning-grid';
  for(const entry of entries){
    const article=document.createElement('article');article.className='learning-card';
    const title=document.createElement('h3');title.textContent=id?entry.id:entry.zh;
    const copy=document.createElement('p');copy.textContent=id?entry.idCopy:entry.zhCopy;
    const source=document.createElement('p');source.className='learning-source';source.textContent=entry.source;source.dataset.keepZh='';
    const a=document.createElement('a');a.href=entry.href;a.target='_blank';a.rel='noopener noreferrer';a.textContent=id?entry.actionId:entry.actionZh;
    article.append(title,copy,source,a);grid.append(article);
  }
  mount.append(heading,urgent,grid);
  const nav=document.createElement('a');nav.href='#care-learning';nav.className='learning-nav';nav.textContent=id?'Materi perawatan berbahasa Indonesia':'印尼語照顧教材';
  document.querySelector('.hero-actions')?.after(nav);
})();
