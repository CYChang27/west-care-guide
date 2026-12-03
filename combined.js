const combinedForm = document.querySelector('#combined-form');
const careStatus = document.querySelector('#combined-status');
const combinedResults = document.querySelector('#combined-results');
const combinedCards = document.querySelector('#combined-cards');
const combinedError = document.querySelector('#combined-error');

const contactHealthCenter = {text: '撥打中西區衛生所 04-2222-3811', href: 'tel:0422223811'};
const contactLtc = {text: '撥打長照專線 1966', href: 'tel:1966'};

const needLabels = {
  care:'日常照顧', rest:'休息與替手', health:'健康與就醫', safety:'生活安全',
  welfare:'補助與物資', migrant:'外籍看護協助', vaccine:'疫苗接種',
  assistive:'輔具與居家改善', transport:'交通接送', community:'活動、共餐與課程',
  'senior-medical':'敬老卡就醫', 'wheelchair-taxi':'輪椅無障礙叫車',
  'senior-taxi':'敬老卡搭計程車', exercise:'運動場館與優惠', dining:'營養餐飲服務'
};
const scenarioLink = (topic, text) => ({text, href:`result.html?topic=${topic}`});

function buildCarePlan(needs, status) {
  const has = key => needs.includes(key);
  const plans = [];
  const taxiNeeded = has('wheelchair-taxi') || has('senior-taxi');
  const rideNeeded = has('transport') || taxiNeeded;
  const hasAppointment = has('vaccine') || has('senior-medical');
  if (has('health')) plans.push({
    key:'health', title:'先向原就醫院所說明最近的變化',
    detail:'準備症狀開始時間、用藥變化與原定回診日期。若同時想接種疫苗，也請向醫療人員說明目前的健康情形。',
    script:'家人最近的健康或用藥狀況有變化，想詢問是否需要提早回診、要帶哪些資料。',
    contact:contactHealthCenter, secondaryContact:true,
    contactHint:'沒有固定就醫院所或不知道找誰時，可先詢問衛生所。'
  });
  if (has('senior-medical')) plans.push({
    key:'senior-medical', title:'先確認看診院所與敬老卡使用方式',
    detail:'先依就醫需要選擇院所，再詢問是否接受敬老愛心卡、這次看診可使用的項目、需備資料及自付費用。'+(rideNeeded?'確認就診時間與地址後，再安排去回程。':''),
    script:'我想預約看診，也想確認敬老愛心卡可以用在哪些費用、需要帶什麼資料，還有哪些費用要自己支付。',
    contact:scenarioLink('senior-medical','查看敬老卡醫療名冊與查詢方式')
  });
  if (has('vaccine')) plans.push({
    key:'vaccine', title:'先確認接種院所、疫苗與時間',
    detail:'向接種院所確認適用對象、供應、費用及預約。'+(rideNeeded?'把確認後的地點與時間提供給接送窗口，並確認該次行程是否符合接送用途。':''),
    script:'我想接種疫苗，請問目前有提供嗎？需要預約或帶什麼資料？'+(rideNeeded?'我還需要安排接送，想先確認接種地點與時間。':''),
    contact:scenarioLink('vaccine','查看接種院所與聯絡方式')
  });

  const careNeeds=['care','rest','safety','assistive','transport','dining'].filter(key => has(key) && (key !== 'transport' || !taxiNeeded));
  const groupCare=has('care')||has('rest');
  if (groupCare) {
    const concerns={care:has('dining')?'洗澡、穿衣等日常照顧需要幫忙':'洗澡、備餐等日常照顧需要幫忙',rest:'需要有人暫時接手照顧',safety:'擔心跌倒或移動安全',assistive:'想評估輔具或居家環境',transport:'需要就醫或復健接送',dining:'備餐或取得餐食有困難'};
    const concernText=careNeeds.map(k=>concerns[k]).join('，');
    const routes={
      existing:{title:'請原長照個管員一起檢視服務安排', detail:'將這些需求在同一次諮詢說明，確認可調整的服務、時段及評估程序。',script:'家人目前已有使用長照，現在'+concernText+'，想請您一起評估怎麼調整。',contact:contactHealthCenter,secondaryContact:true,contactHint:'優先聯絡原個管員；找不到聯絡方式時，可詢問衛生所。'},
      new:{title:'撥1966，合併說明照顧與生活協助需求',detail:'說明家裡目前的照顧安排，由照管人員評估服務資格與適合的協助。',script:'家人目前沒有使用長照，現在'+concernText+'，想詢問評估與申請方式。',contact:contactLtc},
      unknown:{title:'先確認家裡目前的長照聯絡窗口',detail:'準備已有服務單位名稱或手邊資料，請衛生所協助確認該聯絡誰。',script:'家人現在'+concernText+'，我不確定目前用的是不是長照，想確認聯絡窗口。',contact:contactHealthCenter}
    };
    const plan={key:'care',...(routes[status]||routes.unknown),links:[]};
    if (has('assistive')) {
      plan.detail+=' 想申請輔具補助，請先確認評估與核定程序，再購買、租賃或施工。';
      plan.links.push(scenarioLink('assistive','查看輔具評估與諮詢窗口'));
    }
    if (has('transport') && !taxiNeeded) {
      plan.detail+=' 交通接送與陪同看診需分別確認；'+(hasAppointment?'提供已確認的就診或接種地點與時間，並確認行程是否符合接送用途。':'準備去回程地點、時間與輪椅使用情形。');
      plan.links.push(scenarioLink('transport','查看接送方式與復康巴士窗口'));
    }
    if (has('dining')) {
      plan.detail+=' 一起說明是備餐、取餐或進食協助的困難，確認是否需要營養餐飲服務評估，以及可用的供餐方式與服務區域。';
      plan.links.push(scenarioLink('dining','查看營養餐飲服務與聯絡窗口'));
    }
    if (has('assistive')&&has('welfare')) {
      plan.detail+=' 同時說明費用負擔，請窗口確認適用的輔具補助；若另有生活物資或其他福利需要，可查社福便利站。';
      plan.links.push({text:'查詢其他生活福利',href:catalogUrl('社會福利')});
    }
    plans.push(plan);
  } else {
    if (has('assistive')) plans.push({
      key:'assistive',title:has('welfare')?'把輔具需求與費用問題一起詢問':'先確認適合的輔具與評估方式',
      detail:'向輔具中心說明移動、洗澡或上下樓的困難，詢問評估與租借。'+(has('welfare')?'也請確認適用補助、申請窗口及自付費用；先完成所需評估與核定，再購買或施工。':'需要補助時，先確認申請與核定程序，再購買或施工。'),
      script:'家人生活中需要輔具協助，想知道要怎麼評估、能否租借'+(has('welfare')?'，以及有哪些補助與自付費用。':'。'),
      contact:scenarioLink('assistive','查看輔具中心與申請資訊'),
      links:has('welfare')?[{text:'另外查詢生活物資與福利',href:catalogUrl('社會福利')}]:[]
    });
    if (has('safety')&&!has('assistive')) plans.push({
      key:'safety',title:'說明最容易發生危險的地方',detail:'例如浴室、家門口或外出途中；已有長照個管員者，可請原個管員討論居家安全與可用協助。',contact:scenarioLink('safety','查看安全協助與聯絡窗口')
    });
    if (has('transport') && !taxiNeeded) plans.push({
      key:'transport',title:hasAppointment?'再確認接送資格與去回程':'確認這一趟可以使用哪種接送',
      detail:(hasAppointment?'提供已確認的就診或接種地點與時間。':'準備就醫或復健的日期、地點與去回程時間。')+'長照交通可向原個管員或1966詢問；符合復康巴士服務條件者可洽第五區。請先確認此次行程的用途、輪椅及上下樓安排；陪同看診另行確認。',
      script:'家人需要接送，想確認乘車資格、這趟行程能否安排，以及費用與回程怎麼預約。',
      contact:scenarioLink('transport','查看接送方式與聯絡窗口')
    });
  }
  if (has('dining') && !groupCare) plans.push({
    key:'dining', title:'先說明長輩取得餐食的困難',
    detail:'向營養餐飲服務窗口說明居住地、需要餐食的日子，以及備餐或取餐的困難。確認申請或評估方式、服務區域、費用及供餐安排；名冊地址不一定是現場用餐地點。'+(has('community')?'若也想參加據點共餐，請另確認據點的活動時間與報名，兩種服務不能互相替代。':''),
    script:'長輩住在中區或西區，最近備餐或取得餐食有困難，想詢問服務範圍、申請方式、費用，以及可以怎麼供餐。',
    contact:scenarioLink('dining','查看營養餐飲服務單位'),
    links:[contactLtc]
  });
  if (has('community')) plans.push({
    key:'community',title:'確認據點活動與到達方式',
    detail:'查找附近據點，詢問活動、共餐、課程及報名方式。'+(has('rest')?'若希望有人替手，仍要另外確認照顧服務與時段；參加社區活動不等於已安排替代照顧。':'')+(rideNeeded?'先確認活動時間、地點與到達方式；長照接送或復康巴士是否適用這次活動，須另向窗口確認。':'')+(has('dining')?'據點共餐與營養餐飲服務的申請、供餐方式及時段不同，請分別確認。':''),
    contact:scenarioLink('community','查看據點、活動時間與電話')
  });
  if (has('exercise')) plans.push({
    key:'exercise', title:'先確認適合的運動場館與開放時段',
    detail:'先詢問場館的設施、課程、開放時間與無障礙動線，再確認敬老愛心卡或其他優惠適用的項目與費用。'+(rideNeeded?'確認活動時間與地址後，再安排交通；場館優惠與乘車優惠須各自確認。':''),
    script:'我想帶長輩來運動，請問哪些設施或課程適合參加？需要預約嗎？敬老愛心卡可以使用在哪些項目？',
    contact:scenarioLink('exercise','查看運動場館與優惠查詢方式')
  });
  if (taxiNeeded) {
    const accessible = has('wheelchair-taxi');
    const card = has('senior-taxi');
    const plan = {
      key:'taxi',
      title:accessible && card?'一次確認無障礙車型與敬老卡支付':accessible?'預約能符合輪椅需求的車輛':'叫車時先說明要使用敬老愛心卡',
      detail:(hasAppointment || has('exercise') || has('community')?'先提供已確認的目的地與時間。':'準備上車地點、目的地與去回程時間。')+
        (accessible?'告知輪椅種類、是否需要留在輪椅上乘車，以及陪同人數，請車隊確認車型與上、下車協助。':'')+
        (card?'透過電話或車隊 APP 叫車時，先註明使用敬老愛心卡，確認派來的車輛可否使用、適用條件與自付車資。':'')+
        (accessible && card?'無障礙車隊與敬老卡合作車隊是不同名冊，必須同時確認車型及付款方式，不能只憑列入其中一份名冊判斷。':'')+
        (has('transport')?'若也在考慮長照交通或復康巴士，可先比較資格、行程用途、費用與能否預約，確認後擇一安排，避免重複訂車。':''),
      script:'家人'+(accessible?'使用輪椅，想預約合適的無障礙車輛':'需要搭計程車')+(card?'，也想使用敬老愛心卡':'')+'。請問這趟能安排嗎？費用、上車協助與回程要怎麼確認？',
      contact:scenarioLink(accessible?'wheelchair-taxi':'senior-taxi',accessible?'查看無障礙車隊與預約電話':'查看敬老卡合作車隊與叫車電話'),
      links:[]
    };
    if (accessible && card) plan.links.push(scenarioLink('senior-taxi','一併核對敬老卡合作車隊'));
    if (has('transport')) plan.links.push(scenarioLink('transport','比較長照交通與復康巴士管道'));
    plans.push(plan);
  }
  if (has('welfare')&&!has('assistive')) plans.push({
    key:'welfare',title:'確認補助或物資的申請方式',detail:'先說清楚是照顧費用、生活物資，或其他家庭支持需要，再確認服務對象、應備資料與申請窗口。',contact:{text:'開啟臺中市社福便利站',href:'https://i-welfare.taichung.gov.tw/people/index'}
  });
  if (has('migrant')) plans.push({
    key:'migrant',title:'依需要查通譯或照護教材',detail:'語言溝通、聘僱或勞動問題可洽1955；照護技巧可查多國語教材。若也需要輔具或調整照顧安排，家屬與實際照顧者可一起向原服務窗口說明。',contact:{text:'撥打移工專線 1955',href:'tel:1955'},extra:{text:'查看多國語照護教材',href:'https://fw.wda.gov.tw/wda-employer/home/textbook'}
  });
  return plans;
}

function element(tag, label, className) {
  const node = document.createElement(tag);
  if (label) node.textContent = label;
  if (className) node.className = className;
  return node;
}

function contactLink(contact, secondary) {
  const link = element('a', contact.text, secondary ? 'bathing-help' : 'bathing-action');
  link.href = CareLang.url(contact.href);
  return link;
}

// New homepage scenarios share their labels with this form. Keep the original
// ten choices and avoid duplicate options when a static choice already exists.
const additionalNeeds = ['senior-medical', 'wheelchair-taxi', 'senior-taxi', 'exercise', 'dining'];
const choices = combinedForm.querySelector('.combined-options');
additionalNeeds.forEach(key => {
  const item = scenarios[key];
  if (!item || !item.cardLabel || combinedForm.querySelector(`input[name="need"][value="${key}"]`)) return;
  const label = element('label');
  const input = element('input');
  input.name = 'need';
  input.value = key;
  input.type = 'checkbox';
  label.append(input, document.createTextNode(' '), element('span', item.cardLabel));
  choices.append(label);
});

function updateCareStatus() {
  const selected = new FormData(combinedForm).getAll('need');
  careStatus.hidden = !selected.some(key => key === 'care' || key === 'rest');
  combinedError.hidden = true;
}

combinedForm.addEventListener('change', updateCareStatus);
combinedForm.addEventListener('submit', event => {
  event.preventDefault();
  const data = new FormData(combinedForm);
  const needs = data.getAll('need');
  if (needs.length < 2) {
    combinedError.hidden = false;
    return;
  }
  const plans = CareLang.isID ? window.buildCarePlanID(needs, data.get('care-status')) : buildCarePlan(needs, data.get('care-status'));
  document.querySelector('#combined-summary').textContent = (CareLang.isID ? 'Pilihan Anda: ' : '你選擇：') + needs.map(key => CareLang.isID ? window.CARE_ID_SCENARIOS[key].cardLabel : needLabels[key]).join(CareLang.isID ? '; ' : '、') + '.';
  const cards = plans.map((plan, index) => {
    const card = element('article', '', 'bathing-card');
    card.append(element('p', index === 0 ? '建議先確認' : '接著確認', 'bathing-label'),
      element('h3', plan.title), element('p', plan.detail));
    if (CareLang.isID && plan.script && plan.scriptZh) {
      card.append(CareLang.communication(plan.script, plan.scriptZh));
    } else if (plan.script) {
      const script = element('p', '', 'bathing-script');
      script.append(element('strong', '聯絡時可以這樣說'), document.createTextNode('「' + plan.script + '」'));
      card.append(script);
    }
    if (plan.contactHint) card.append(element('p', plan.contactHint));
    card.append(contactLink(plan.contact, plan.secondaryContact));
    if (plan.extra) card.append(contactLink(plan.extra, true));
    if (plan.links?.length) {
      const links = element('div', '', 'combined-card-links');
      plan.links.forEach(link => links.append(contactLink(link, true)));
      card.append(links);
    }
    return card;
  });
  combinedCards.replaceChildren(...cards);
  CareLang.apply(combinedResults);
  combinedForm.hidden = true;
  combinedResults.hidden = false;
  document.querySelector('#combined-results-title').focus();
});

document.querySelector('#combined-edit').addEventListener('click', () => {
  combinedResults.hidden = true;
  combinedForm.hidden = false;
  combinedForm.querySelector('input[name="need"]').focus();
});
const savedParams = new URLSearchParams(location.search);
const selectedNeeds = (savedParams.get('needs') || '').split(',');
combinedForm.querySelectorAll('input[name="need"]').forEach(input => {input.checked = selectedNeeds.includes(input.value);});
const selectedStatus = savedParams.get('status');
combinedForm.querySelectorAll('input[name="care-status"]').forEach(input => {if (selectedStatus && input.value === selectedStatus) input.checked = true;});
updateCareStatus();
if (savedParams.get('show') === '1' && selectedNeeds.filter(Boolean).length >= 2) combinedForm.requestSubmit();

