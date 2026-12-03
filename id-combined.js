/* Indonesian care plans share the Chinese version's routing and resource keys. */
window.buildCarePlanID = function buildCarePlanID(needs, status) {
  const healthCenter = {text: 'Hubungi pusat kesehatan Zhong–Xi: 04-2222-3811', href: 'tel:0422223811'};
  const ltc = {text: 'Hubungi layanan perawatan jangka panjang: 1966', href: 'tel:1966'};
  const workerHelp = {text: 'Bantuan pekerja migran dalam bahasa Indonesia: 1955', href: 'tel:1955'};
  const link = (topic, text) => ({text, href: `result.html?topic=${topic}`});
  const welfareLink = text => ({text, href: `index.html?category=${encodeURIComponent('社會福利')}#resources`});
  const has = key => needs.includes(key);
  const plans = [];
  const taxiNeeded = has('wheelchair-taxi') || has('senior-taxi');
  const rideNeeded = has('transport') || taxiNeeded;
  const hasAppointment = has('vaccine') || has('senior-medical');

  if (has('health')) plans.push({
    key: 'health', title: 'Sampaikan perubahan kondisi kepada fasilitas kesehatan yang biasa dikunjungi',
    detail: 'Catat kapan keluhan mulai muncul, perubahan obat, dan jadwal kontrol berikutnya. Beri tahu keluarga dan tenaga kesehatan. Jika juga ingin vaksinasi, jelaskan kondisi kesehatan saat ini.',
    script: 'Kondisi kesehatan atau penggunaan obat orang yang saya rawat berubah. Apakah perlu kontrol lebih awal? Informasi apa yang perlu kami bawa?',
    scriptZh: '我照顧的長者最近健康或用藥狀況有變化。請問需要提早回診嗎？我們要帶哪些資料？',
    contact: healthCenter, secondaryContact: true,
    contactHint: 'Utamakan fasilitas kesehatan yang biasa merawat lansia. Jika belum tahu harus menghubungi siapa, tanyakan kepada pusat kesehatan Zhong–Xi.'
  });
  if (has('senior-medical')) plans.push({
    key: 'senior-medical', title: 'Pastikan tempat berobat dan penggunaan kartu lansia',
    detail: 'Bersama keluarga, pilih fasilitas kesehatan sesuai kebutuhan. Tanyakan apakah menerima kartu Jinglao Aixin, biaya apa yang dapat dibayar dengan kartu, dokumen yang dibutuhkan, dan biaya yang harus dibayar sendiri.' + (rideNeeded ? ' Setelah waktu dan alamat kunjungan pasti, atur perjalanan pergi dan pulang.' : ''),
    script: 'Kami ingin membuat janji berobat. Biaya apa yang dapat dibayar dengan kartu Jinglao Aixin? Dokumen apa yang perlu dibawa, dan berapa biaya yang harus dibayar sendiri?',
    scriptZh: '我們想預約看診。請問敬老愛心卡可以用在哪些費用？要帶哪些資料？還有哪些費用需要自己支付？',
    contact: link('senior-medical', 'Lihat fasilitas kesehatan yang menerima kartu lansia')
  });
  if (has('vaccine')) plans.push({
    key: 'vaccine', title: 'Pastikan tempat, jenis vaksin, dan waktu vaksinasi',
    detail: 'Tanyakan kepada fasilitas kesehatan tentang syarat penerima vaksin, ketersediaan, biaya, dan cara membuat janji.' + (rideNeeded ? ' Setelah tempat dan waktunya pasti, sampaikan kepada penyedia transportasi. Pastikan jenis perjalanan ini dapat dilayani.' : ''),
    script: 'Kami ingin menanyakan vaksinasi. Apakah vaksinnya tersedia? Perlukah membuat janji, dan dokumen apa yang perlu dibawa?' + (rideNeeded ? ' Kami juga perlu mengatur transportasi, jadi ingin memastikan tempat dan waktunya dahulu.' : ''),
    scriptZh: '我們想詢問疫苗接種。請問目前有提供疫苗嗎？需要預約嗎？要帶哪些資料？' + (rideNeeded ? '我們也需要安排交通，想先確認接種地點與時間。' : ''),
    contact: link('vaccine', 'Lihat tempat vaksinasi dan nomor telepon')
  });

  const careNeeds = ['care', 'rest', 'safety', 'assistive', 'transport', 'dining']
    .filter(key => has(key) && (key !== 'transport' || !taxiNeeded));
  const groupCare = has('care') || has('rest');
  if (groupCare) {
    const concerns = {
      care: has('dining') ? 'memerlukan bantuan mandi, berpakaian, dan perawatan sehari-hari' : 'memerlukan bantuan mandi, menyiapkan makanan, dan perawatan sehari-hari',
      rest: 'memerlukan orang yang dapat menggantikan perawatan untuk sementara',
      safety: 'memiliki risiko jatuh atau kesulitan bergerak dengan aman',
      assistive: 'memerlukan penilaian alat bantu atau kondisi rumah',
      transport: 'memerlukan transportasi untuk berobat atau rehabilitasi',
      dining: 'kesulitan menyiapkan atau mendapatkan makanan'
    };
    const concernText = careNeeds.map(key => concerns[key]).join('; ');
    const concernsZh = {
      care: has('dining') ? '洗澡、穿衣等日常照顧需要幫忙' : '洗澡、備餐等日常照顧需要幫忙',
      rest: '需要有人暫時接手照顧',
      safety: '有跌倒或移動安全的疑慮',
      assistive: '需要評估輔具或居家環境',
      transport: '需要就醫或復健接送',
      dining: '備餐或取得餐食有困難'
    };
    const concernTextZh = careNeeds.map(key => concernsZh[key]).join('、');
    const routes = {
      existing: {
        title: 'Bersama keluarga, hubungi pengelola layanan lansia yang sudah ada',
        detail: 'Sampaikan semua kebutuhan dalam satu konsultasi. Tanyakan layanan dan jadwal yang bisa disesuaikan serta apakah perlu penilaian ulang.',
        script: 'Orang yang saya rawat sudah menggunakan layanan perawatan jangka panjang. Saat ini ia ' + concernText + '. Bisakah pengaturan layanannya dinilai kembali?',
        scriptZh: '我照顧的長者目前已經使用長照服務，現在' + concernTextZh + '。能不能請您重新評估服務安排？',
        contact: healthCenter, secondaryContact: true,
        contactHint: 'Hubungi dahulu pengelola kasus yang selama ini mengatur layanan. Jika nomor teleponnya tidak diketahui, tanyakan kepada pusat kesehatan Zhong–Xi.'
      },
      new: {
        title: 'Bersama keluarga, tanyakan kebutuhan perawatan kepada 1966',
        detail: 'Jelaskan pengaturan perawatan di rumah saat ini. Petugas akan menilai syarat penerima dan bantuan yang sesuai untuk lansia.',
        script: 'Orang yang saya rawat belum menggunakan layanan perawatan jangka panjang. Saat ini ia ' + concernText + '. Bagaimana cara mengajukan penilaian dan layanan?',
        scriptZh: '我照顧的長者目前沒有使用長照服務，現在' + concernTextZh + '。請問要怎麼申請評估與服務？',
        contact: ltc
      },
      unknown: {
        title: 'Cari tahu siapa yang mengatur layanan lansia saat ini',
        detail: 'Bersama keluarga, siapkan nama penyedia layanan atau dokumen yang sudah ada. Tanyakan kepada pusat kesehatan siapa yang perlu dihubungi.',
        script: 'Orang yang saya rawat saat ini ' + concernText + '. Saya belum tahu apakah layanan yang digunakan termasuk perawatan jangka panjang. Siapa yang dapat kami hubungi?',
        scriptZh: '我照顧的長者現在' + concernTextZh + '。我不確定目前使用的是不是長照服務，請問我們可以聯絡誰？',
        contact: healthCenter
      }
    };
    const plan = {key: 'care', ...(routes[status] || routes.unknown), links: []};
    if (has('rest')) {
      plan.detail += ' Jika Anda sendiri membutuhkan istirahat atau bantuan tentang kondisi kerja dan hak pekerja, Anda dapat langsung menghubungi 1955 dalam bahasa Indonesia. Anda tidak perlu menunggu keluarga mengajukan layanan lansia.';
      plan.links.push(workerHelp);
    }
    if (has('assistive')) {
      plan.detail += ' Untuk subsidi alat bantu, pastikan dahulu proses penilaian dan persetujuan sebelum membeli, menyewa, atau mengubah rumah.';
      plan.links.push(link('assistive', 'Lihat tempat konsultasi dan penilaian alat bantu'));
    }
    if (has('transport') && !taxiNeeded) {
      plan.detail += ' Transportasi dan orang yang mendampingi saat berobat perlu ditanyakan secara terpisah. ' + (hasAppointment ? 'Sampaikan tempat dan waktu berobat atau vaksinasi yang sudah pasti, lalu tanyakan apakah perjalanan tersebut dapat dilayani.' : 'Siapkan tempat, waktu pergi-pulang, dan informasi penggunaan kursi roda.');
      plan.links.push(link('transport', 'Lihat transportasi dan layanan bus aksesibel'));
    }
    if (has('dining')) {
      plan.detail += ' Jelaskan apakah kesulitannya menyiapkan makanan, mengambil makanan, atau membantu lansia makan. Tanyakan apakah perlu penilaian layanan makanan, wilayah layanan, dan cara memperoleh makanan.';
      plan.links.push(link('dining', 'Lihat layanan makanan dan nomor telepon'));
    }
    if (has('assistive') && has('welfare')) {
      plan.detail += ' Sampaikan juga kendala biaya dan tanyakan subsidi alat bantu yang sesuai. Untuk kebutuhan bahan pokok atau bantuan lain, buka portal bantuan sosial.';
      plan.links.push(welfareLink('Cari bantuan kebutuhan sehari-hari lainnya'));
    }
    plans.push(plan);
  } else {
    if (has('assistive')) plans.push({
      key: 'assistive', title: has('welfare') ? 'Tanyakan alat bantu dan biaya dalam satu konsultasi' : 'Pastikan alat bantu yang sesuai dan cara penilaiannya',
      detail: 'Jelaskan kepada pusat alat bantu kesulitan bergerak, mandi, atau naik-turun tangga. Tanyakan penilaian dan penyewaan.' + (has('welfare') ? ' Bersama keluarga, pastikan subsidi yang sesuai, tempat pengajuan, dan biaya sendiri. Selesaikan penilaian dan persetujuan yang diperlukan sebelum membeli atau mengubah rumah.' : ' Jika membutuhkan subsidi, bersama keluarga pastikan proses pengajuan dan persetujuan sebelum membeli atau mengubah rumah.'),
      script: 'Orang yang saya rawat memerlukan alat bantu sehari-hari. Bagaimana cara mendapatkan penilaian? Apakah alat dapat disewa?' + (has('welfare') ? ' Subsidi apa yang tersedia, dan berapa biaya yang harus dibayar sendiri?' : ''),
      scriptZh: '我照顧的長者在日常生活中需要輔具。請問要怎麼評估？可以租借嗎？' + (has('welfare') ? '有哪些補助？需要自己支付多少費用？' : ''),
      contact: link('assistive', 'Lihat pusat alat bantu dan informasi pengajuan'),
      links: has('welfare') ? [welfareLink('Cari bantuan bahan pokok dan bantuan sosial lain')] : []
    });
    if (has('safety') && !has('assistive')) plans.push({
      key: 'safety', title: 'Jelaskan lokasi dan keadaan yang paling berisiko',
      detail: 'Misalnya kamar mandi, pintu rumah, atau perjalanan di luar rumah. Jika lansia sudah memiliki pengelola kasus, bersama keluarga diskusikan keamanan rumah dan bantuan yang tersedia.',
      contact: link('safety', 'Lihat bantuan untuk keamanan sehari-hari')
    });
    if (has('transport') && !taxiNeeded) plans.push({
      key: 'transport', title: hasAppointment ? 'Selanjutnya, pastikan syarat dan perjalanan pergi-pulang' : 'Pastikan transportasi yang sesuai untuk perjalanan ini',
      detail: (hasAppointment ? 'Sampaikan tempat dan waktu berobat atau vaksinasi yang sudah pasti. ' : 'Siapkan tanggal, tujuan, dan waktu pergi-pulang untuk berobat atau rehabilitasi. ') + 'Bersama keluarga, tanyakan transportasi perawatan jangka panjang kepada pengelola kasus atau 1966. Untuk bus aksesibel, tanyakan syarat dan pemesanan melalui layanan wilayah 5. Pastikan tujuan perjalanan, kursi roda, serta bantuan naik-turun tangga. Pendampingan saat berobat perlu diatur terpisah.',
      script: 'Orang yang saya rawat memerlukan transportasi. Apa syaratnya? Apakah perjalanan ini dapat dilayani? Bagaimana biaya dan pemesanan perjalanan pulang?',
      scriptZh: '我照顧的長者需要接送。請問有哪些搭乘條件？這趟行程能安排嗎？費用與回程要怎麼預約？',
      contact: link('transport', 'Lihat pilihan transportasi dan nomor telepon')
    });
  }
  if (has('dining') && !groupCare) plans.push({
    key: 'dining', title: 'Jelaskan kesulitan lansia memperoleh makanan',
    detail: 'Sampaikan wilayah tempat tinggal, hari yang membutuhkan makanan, serta kesulitan menyiapkan atau mengambil makanan. Bersama keluarga, tanyakan pengajuan atau penilaian, wilayah layanan, biaya, dan pengaturan makanan. Alamat dalam daftar belum tentu tempat untuk makan di lokasi.' + (has('community') ? ' Jika juga ingin mengikuti makan bersama di komunitas, tanyakan jadwal dan pendaftarannya secara terpisah. Kedua layanan ini berbeda.' : ''),
    script: 'Lansia yang saya rawat tinggal di Distrik Tengah atau Barat dan kesulitan menyiapkan atau mendapatkan makanan. Apa wilayah layanan, cara mengajukan, biaya, dan pilihan penyediaan makanannya?',
    scriptZh: '我照顧的長者住在中區或西區，備餐或取得餐食有困難。請問服務範圍、申請方式、費用，以及可以怎麼供餐？',
    contact: link('dining', 'Lihat penyedia layanan makanan'),
    links: [ltc]
  });
  if (has('community')) plans.push({
    key: 'community', title: 'Pastikan kegiatan komunitas dan cara menuju lokasi',
    detail: 'Cari tempat terdekat, lalu tanyakan kegiatan, makan bersama, kelas, dan pendaftaran.' + (has('rest') ? ' Jika memerlukan orang yang menggantikan perawatan, tanyakan layanan dan jadwalnya secara terpisah. Mengikuti kegiatan komunitas belum berarti ada pengganti perawat.' : '') + (rideNeeded ? ' Pastikan waktu, tempat, dan cara menuju lokasi. Tanyakan secara khusus apakah transportasi perawatan jangka panjang atau bus aksesibel dapat digunakan untuk kegiatan ini.' : '') + (has('dining') ? ' Makan bersama di komunitas dan layanan makanan memiliki cara pengajuan, pengaturan, dan jadwal yang berbeda.' : ''),
    contact: link('community', 'Lihat kegiatan komunitas, jadwal, dan telepon')
  });
  if (has('exercise')) plans.push({
    key: 'exercise', title: 'Pastikan tempat olahraga dan waktu yang sesuai',
    detail: 'Tanyakan fasilitas, kelas, jam buka, dan akses kursi roda. Pastikan juga penggunaan kartu Jinglao Aixin atau potongan lain serta biaya sendiri.' + (rideNeeded ? ' Setelah waktu dan alamat pasti, atur transportasi. Potongan biaya olahraga dan perjalanan harus dikonfirmasi secara terpisah.' : ''),
    script: 'Saya ingin mendampingi lansia berolahraga. Fasilitas atau kelas apa yang sesuai? Apakah perlu memesan? Untuk kegiatan apa kartu Jinglao Aixin dapat digunakan?',
    scriptZh: '我想陪長者來運動。請問哪些設施或課程適合參加？需要預約嗎？敬老愛心卡可以用在哪些項目？',
    contact: link('exercise', 'Lihat informasi tempat olahraga dan potongan biaya')
  });
  if (taxiNeeded) {
    const accessible = has('wheelchair-taxi');
    const card = has('senior-taxi');
    const plan = {
      key: 'taxi',
      title: accessible && card ? 'Pastikan kendaraan aksesibel dan pembayaran kartu dalam satu pemesanan' : accessible ? 'Pesan kendaraan yang sesuai dengan kursi roda' : 'Sebutkan penggunaan kartu lansia saat memesan taksi',
      detail: (hasAppointment || has('exercise') || has('community') ? 'Sampaikan tujuan dan waktu yang sudah pasti. ' : 'Siapkan tempat penjemputan, tujuan, serta waktu pergi dan pulang. ') +
        (accessible ? 'Jelaskan jenis kursi roda, apakah penumpang harus tetap duduk di kursi roda selama perjalanan, dan jumlah pendamping. Minta perusahaan taksi memastikan jenis kendaraan serta bantuan naik-turun. ' : '') +
        (card ? 'Saat memesan lewat telepon atau aplikasi perusahaan, sebutkan penggunaan kartu Jinglao Aixin. Pastikan kendaraan yang dikirim menerima kartu, syarat penggunaan, dan biaya yang harus dibayar sendiri. ' : '') +
        (accessible && card ? 'Daftar taksi aksesibel dan daftar taksi penerima kartu lansia berbeda. Pastikan keduanya: kendaraan yang sesuai dan cara pembayaran. Tercantum dalam satu daftar saja belum memastikan keduanya. ' : '') +
        (has('transport') ? 'Jika juga mempertimbangkan transportasi perawatan jangka panjang atau bus aksesibel, bandingkan syarat, tujuan perjalanan, biaya, dan ketersediaan pemesanan. Pilih satu setelah pasti agar tidak memesan dua kendaraan.' : ''),
      script: 'Orang yang saya rawat ' + (accessible ? 'menggunakan kursi roda dan memerlukan kendaraan aksesibel yang sesuai' : 'perlu naik taksi') + (card ? ', serta ingin menggunakan kartu Jinglao Aixin' : '') + '. Apakah perjalanan ini dapat dilayani? Bagaimana biaya, bantuan naik kendaraan, dan pemesanan pulang?',
      scriptZh: '我照顧的長者' + (accessible ? '使用輪椅，需要合適的無障礙車輛' : '需要搭計程車') + (card ? '，也想使用敬老愛心卡' : '') + '。請問這趟能安排嗎？費用、上車協助與回程要怎麼確認？',
      contact: link(accessible ? 'wheelchair-taxi' : 'senior-taxi', accessible ? 'Lihat perusahaan taksi aksesibel dan telepon pemesanan' : 'Lihat taksi penerima kartu lansia dan telepon pemesanan'),
      links: []
    };
    if (accessible && card) plan.links.push(link('senior-taxi', 'Periksa juga daftar taksi penerima kartu lansia'));
    if (has('transport')) plan.links.push(link('transport', 'Bandingkan transportasi perawatan jangka panjang dan bus aksesibel'));
    plans.push(plan);
  }
  if (has('welfare') && !has('assistive')) plans.push({
    key: 'welfare', title: 'Pastikan cara mengajukan bantuan biaya atau kebutuhan pokok',
    detail: 'Bersama keluarga, jelaskan apakah kebutuhannya biaya perawatan, bahan pokok, atau dukungan keluarga lainnya. Tanyakan syarat penerima, dokumen, dan tempat mengajukan. Syarat untuk lansia dan keluarga tidak otomatis sama dengan syarat untuk pekerja migran.',
    contact: {text: 'Buka portal bantuan sosial Kota Taichung', href: 'https://i-welfare.taichung.gov.tw/people/index'}
  });
  if (has('migrant')) plans.push({
    key: 'migrant', title: 'Cari bantuan bahasa, hak pekerja, atau materi perawatan',
    detail: 'Untuk bantuan komunikasi, pekerjaan, dan hak pekerja, Anda dapat langsung menghubungi 1955 dalam bahasa Indonesia. Anda tidak perlu menunggu keluarga mengajukan layanan. Untuk belajar merawat, buka materi resmi multibahasa. Jika lansia memerlukan alat bantu atau perubahan layanan, sampaikan bersama keluarga kepada pengelola layanan yang sudah ada.',
    contact: workerHelp,
    extra: {text: 'Buka materi perawatan multibahasa', href: 'https://fw.wda.gov.tw/wda-employer/home/textbook'}
  });
  return plans;
};
