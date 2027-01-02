/* Прибор замера. Страна меняет ровно два значения ниже. */
var METRIKA_ID = "113161887";   // номер счётчика Яндекс.Метрики
var GA4_ID     = "";   // поток GA4, здесь не нужен

(function () {
  if (!METRIKA_ID && !GA4_ID) {
    console.warn("[smoke] аналитика не подключена: визиты и цели НЕ собираются");
    return;
  }
  if (METRIKA_ID) {
    (function(m,e,t,r,i,k,a){m[i]=m[i]||function(){(m[i].a=m[i].a||[]).push(arguments)};
    m[i].l=1*new Date();k=e.createElement(t),a=e.getElementsByTagName(t)[0];
    k.async=1;k.src=r;a.parentNode.insertBefore(k,a)})
    (window,document,"script","https://mc.yandex.ru/metrika/tag.js","ym");
    ym(METRIKA_ID,"init",{clickmap:true,trackLinks:true,accurateTrackBounce:true,webvisor:true});
  }
  if (GA4_ID) {
    var s=document.createElement("script");
    s.async=1;s.src="https://www.googletagmanager.com/gtag/js?id="+GA4_ID;
    document.head.appendChild(s);
    window.dataLayer=window.dataLayer||[];
    window.gtag=function(){dataLayer.push(arguments)};
    gtag("js",new Date());gtag("config",GA4_ID);
  }
})();

function track(goal) {
  try { if (METRIKA_ID && window.ym) ym(METRIKA_ID, "reachGoal", goal); } catch (e) {}
  try { if (GA4_ID && window.gtag) gtag("event", goal); } catch (e) {}
  console.log("[smoke] цель: " + goal);
}

/* Сообщение по умолчанию в кнопках связи (слово Владельца 16.12.2026): «Здравствуйте, я хочу узнать подробнее
   об услуге такой-то в консульстве таком-то». Услуга и консульство — из <header> страницы («консульство · услуга»),
   язык — из <html lang>. Telegram и WhatsApp по номеру (wa.me/<номер>, номер — слово Владельца 16.12.2026) берут
   текст в ссылке; короткая ссылка wa.me/message/ и профиль Facebook готовый текст не берут — по нажатию текст
   копируется, под кнопками подсказка «вставьте в чат», затем переход. */
(function () {
  var COPIED = {
    en: "Message copied — paste it into the chat.", es: "Mensaje copiado: péguelo en el chat.",
    pt: "Mensagem copiada — cole no chat.", fr: "Message copié — collez-le dans la discussion.",
    de: "Nachricht kopiert – fügen Sie sie im Chat ein.", ru: "Сообщение скопировано — вставьте его в чат.",
    he: "ההודעה הועתקה — הדביקו אותה בצ'אט.", ko: "메시지가 복사되었습니다. 채팅에 붙여 넣으세요.",
    ka: "შეტყობინება დაკოპირდა — ჩასვით ჩატში.",
    it: "Messaggio copiato: lo incolli nella chat.", zh: "消息已复制，请粘贴到聊天中。",
    ja: "メッセージをコピーしました。チャットに貼り付けてください。", sq: "Mesazhi u kopjua — ngjiteni në bisedë.",
    tr: "Mesaj kopyalandı — sohbete yapıştırın.",
    ar: "نُسخت الرسالة — الصقها في المحادثة.",
    el: "Το μήνυμα αντιγράφηκε — επικολλήστε το στη συνομιλία.",
    nl: "Bericht gekopieerd — plak het in de chat.",
    bn: "বার্তা কপি হয়েছে — চ্যাটে পেস্ট করুন।",
    hi: "संदेश कॉपी हो गया — इसे चैट में पेस्ट करें।",
    si: "පණිවිඩය පිටපත් විය — එය කතාබහට අලවන්න.",
    ta: "செய்தி நகலெடுக்கப்பட்டது — அதை உரையாடலில் ஒட்டுங்கள்.",
    mt: "Il-messaġġ ġie kkupjat — waħħlu fiċ-chat.",
    tk: "Habar göçürildi — ony söhbete goýuň.",
    sr: "Poruka je kopirana — nalepite je u ćaskanje.",
    be: "Паведамленне скапіравана — устаўце яго ў чат.",
    ms: "Mesej telah disalin — tampalkan dalam sembang."
  };

  /* Текст по образцу Владельца 16.12.2026, на всех страницах и языках: «Здравствуйте,
     хочу узнать подробнее об услуге поимки слота: "Туристическая виза" в консульстве Италии в Белграде».
     Услуга и консульство — из шапки страницы («консульство · услуга»). */
  /* Предлог с артиклем — только перед знакомым первым словом; прочие места (экзамены, пункты, ведомства) — через тире:
     «en la Oficina», «beim Bürgeramt», но «— Migración Colombia». Пары — [предлог, какие слова]. */
  function at(place) {
    for (var i = 1; i < arguments.length; i++) if (arguments[i][1].test(place)) return arguments[i][0] + place;
    return "— " + place;
  }

  var TEMPLATE = {
    ru: function (svc, place) {
      var where = place.replace(/^(Генеральное консульство|Генконсульство|Консульство|Посольство)(?= )/, function (w) {
        return "в " + w.charAt(0).toLowerCase() + w.slice(1).replace("ное ", "ном ").replace(/о$/, "е");
      }).replace(/^Визовый центр(?= )/, "в визовом центре");
      return "Здравствуйте,\nхочу узнать подробнее об услуге поимки слота: \"" + svc + "\" " +
        (where === place ? "— " : "") + where;
    },
    en: function (svc, place) {
      var known = /\b(consulate|embassy|mission|commission|office|cent(re|er)|agency|agent|station|venue|kendra|department|court|authority|council|university|school|section|branch|registry|directorate|clinic|college|institute)\b/i;
      return "Hello,\nI'd like to know more about the slot-catching service: \"" + svc + "\"" +
        (known.test(place) ? " at the " : " — ") + place;
    },
    es: function (svc, place) {
      return "Hola:\nquiero saber más sobre el servicio de captura de citas: \"" + svc + "\" " + at(place,
        ["en la ", /^(Agencia|Embajada|Oficina|Unidad|Policía|Estación|Planta|Dirección|Ventanilla|Gerencia|Jefatura|Sede|Sucursal|Intendencia|Sección)(?= )/i],
        ["en el ", /^(Consulado|Viceconsulado|Registro|Centro|Área|Servicio|Módulo|Departamento|Vacunatorio|Instituto|Institut|Ayuntamiento|Ajuntament)(?= )/]);
    },
    pt: function (svc, place) {
      return "Olá,\nquero saber mais sobre o serviço de captura de vagas: \"" + svc + "\" " + at(place,
        ["na ", /^(Embaixada|Conservatória|Polícia|CIRETRAN|Câmara|Segurança)(?= )/],
        ["no ", /^(Consulado|Consulado-Geral|Vice-Consulado|Posto|Detran|Detran-[A-Z]{2}|Vapt|Serviço|Centro|Instituto|Expresso|Atendimento|Complexo|Registo)(?= )/]);
    },
    fr: function (svc, place) {
      var low = place.charAt(0).toLowerCase() + place.slice(1);
      var where = at(place,
        ["à l'", /^(Ambassade|Institut|Alliance|Assurance|Administration|Office)(?= )/],
        ["à la ", /^(Préfecture|Commission|Salle|Station|Chambre|Commune)(?= )/],
        ["au ", /^(Consulat|Centre|Service|Bureau|Guichet)(?= )/i]);
      return "Bonjour,\nje voudrais en savoir plus sur le service de capture de créneaux : « " + svc + " » " +
        where.replace(/^(à l'|à la |au ).*/, function (m, pre) { return pre + low; });
    },
    de: function (svc, place) {
      return "Hallo,\nich möchte mehr über den Service zum Ergattern freier Termine erfahren: „" + svc + "“ " + at(place,
        ["bei der ", /^(Botschaft|IHK|\S+(stelle|behörde|direktion|hauptmannschaft))(?= )/],
        ["beim ", /^(Konsulat|\S*konsulat|\S+amt|\S+gericht|Bürgerbüro|Sanitätsdienst|Instituto)(?= )/]);
    },
    he: function (svc, place) {
      return "שלום,\nאשמח לשמוע עוד על שירות תפיסת התורים: \"" + svc + "\" ב" + place.replace(/^ה/, "");
    },
    ko: function (svc, place) {
      return "안녕하세요,\n" + place + "의 \"" + svc + "\" 예약 슬롯 확보 서비스에 대해 더 알고 싶습니다.";
    },
    ka: function (svc, place) {
      return "გამარჯობა,\nმინდა მეტი გავიგო სლოტის დაჭერის მომსახურების შესახებ: \"" + svc + "\" — " + place;
    },
    it: function (svc, place) {
      return "Buongiorno,\nvorrei saperne di più sul servizio di ricerca appuntamenti: \"" + svc + "\" — " + place;
    },
    zh: function (svc, place) {
      return "您好，\n我想了解代抢预约服务：" + place + "，" + svc;
    },
    ja: function (svc, place) {
      return "こんにちは。\n予約枠確保サービスについて詳しく知りたいです：" + place + "、" + svc;
    },
    sq: function (svc, place) {
      return "Përshëndetje,\ndua të di më shumë për shërbimin e kapjes së takimeve: \"" + svc + "\" — " + place;
    },
    tr: function (svc, place) {
      return "Merhaba,\nrandevu yakalama hizmeti hakkında bilgi almak istiyorum: \"" + svc + "\" — " + place;
    }
  };

  /* Языки, где хватает общего порядка слов: приветствие, затем «услуга» — консульство */
  var GREETING = {
    ar: "مرحبًا،\nأودّ معرفة المزيد عن خدمة التقاط المواعيد: ",
    el: "Γεια σας,\nθα ήθελα να μάθω περισσότερα για την υπηρεσία εύρεσης ραντεβού: ",
    nl: "Hallo,\nik wil graag meer weten over de dienst voor het bemachtigen van afspraken: ",
    bn: "হ্যালো,\nআমি অ্যাপয়েন্টমেন্ট ধরার সেবা সম্পর্কে আরও জানতে চাই: ",
    hi: "नमस्ते,\nमुझे अपॉइंटमेंट पकड़ने की सेवा के बारे में और जानकारी चाहिए: ",
    si: "ආයුබෝවන්,\nවේලාවන් වෙන් කර දෙන සේවාව ගැන වැඩිදුර දැනගැනීමට කැමැත්තෙමි: ",
    ta: "வணக்கம்,\nசந்திப்பு நேரம் பிடித்துத் தரும் சேவை பற்றி மேலும் அறிய விரும்புகிறேன்: ",
    mt: "Bonġu,\nnixtieq inkun naf aktar dwar is-servizz li jaqbad l-appuntamenti: ",
    tk: "Salam,\nnobat tutmak hyzmaty barada has giňişleýin bilmek isleýärin: ",
    sr: "Dobar dan,\nželim da saznam više o usluzi hvatanja termina: ",
    be: "Добры дзень,\nхачу даведацца больш пра паслугу лоўлі запісу: ",
    ms: "Helo,\nsaya ingin mengetahui lebih lanjut tentang perkhidmatan mendapatkan slot janji temu: "
  };

  function message(lang) {
    var h = document.querySelector("header");
    var parts = h ? h.textContent.split(" · ") : [];
    if (parts.length !== 2) return "SlotCatch (" + location.host + location.pathname + ")";
    if (GREETING[lang]) return GREETING[lang] + "\"" + parts[1].trim() + "\" — " + parts[0].trim();
    return (TEMPLATE[lang] || TEMPLATE.en)(parts[1].trim(), parts[0].trim());
  }

  /* Метка рекламы: визит с utm_medium=cpc помнит utm_campaign до закрытия вкладки, и она идёт последней
     строкой сообщения («Ref: mendoza_ciudadania»). Из адреса — только латиница, цифры, «_» и «-», до 40 знаков.
     Новый заход с другим utm_medium метку снимает. */
  function adRef() {
    var q = {};
    location.search.slice(1).split("&").forEach(function (p) {
      var i = p.indexOf("=");
      if (i > 0) q[p.slice(0, i)] = p.slice(i + 1);
    });
    var ref = "";
    var fresh = "utm_medium" in q;
    if (fresh && q.utm_medium.toLowerCase() === "cpc") {
      ref = q.utm_campaign || "";
      try { ref = decodeURIComponent(ref); } catch (e) {}
      ref = ref.replace(/[^A-Za-z0-9_-]/g, "").slice(0, 40);
    }
    try {
      if (!fresh) ref = sessionStorage.getItem("ad_ref") || "";
      else if (ref) sessionStorage.setItem("ad_ref", ref);
      else sessionStorage.removeItem("ad_ref");
    } catch (e) {}
    return ref;
  }

  function copyOld(text) {
    var t = document.createElement("textarea");
    t.value = text; t.setAttribute("readonly", ""); t.style.position = "fixed"; t.style.opacity = "0";
    document.body.appendChild(t); t.select();
    try { document.execCommand("copy"); } catch (e) {}
    document.body.removeChild(t);
  }

  function copy(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).catch(function () { copyOld(text); });
    }
    copyOld(text);
    return Promise.resolve();
  }

  function init() {
    var lang = (document.documentElement.lang || "en").slice(0, 2);
    var ref = adRef();
    var text = message(lang) + (ref ? "\nRef: " + ref : "");
    /* Письмо: тема — заголовок страницы, текст — то же готовое сообщение; переводы строк в mailto — CRLF */
    var h1 = document.querySelector("h1");
    var mails = document.querySelectorAll('a[href^="mailto:"]');
    for (var j = 0; j < mails.length; j++) {
      mails[j].setAttribute("href", mails[j].getAttribute("href").split("?")[0] +
        "?subject=" + encodeURIComponent(h1 ? h1.textContent.trim() : "SlotCatch") +
        "&body=" + encodeURIComponent(text.replace(/\n/g, "\r\n")));
    }
    var links = document.querySelectorAll("a.cta");
    for (var i = 0; i < links.length; i++) {
      var a = links[i];
      var href = a.getAttribute("href") || "";
      if (href.indexOf("t.me/") >= 0 || /wa\.me\/\d+/.test(href)) {
        a.setAttribute("href", href.split("?")[0] + "?text=" + encodeURIComponent(text));
      } else if (href.indexOf("wa.me/") >= 0 || href.indexOf("facebook.com/") >= 0) {
        a.addEventListener("click", function (e) {
          var link = this;
          e.preventDefault();
          var pair = link.closest(".cta-pair");
          var note = pair && pair.nextElementSibling;
          var go = function () { location.href = link.getAttribute("href"); };
          copy(text).then(function () {
            if (note && note.classList.contains("cta-note")) {
              note.textContent = COPIED[lang] || COPIED.en;
              note.style.fontWeight = "700";
            }
            setTimeout(go, 1200);
          }, go);
        });
      }
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
