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
  var GREET = {
    en: "Hello, I'd like to know more about your help with: ", es: "Hola, quiero saber más sobre su ayuda con: ",
    pt: "Olá, quero saber mais sobre a ajuda com: ", fr: "Bonjour, je voudrais en savoir plus sur votre aide pour : ",
    de: "Hallo, ich möchte mehr über Ihre Hilfe erfahren: ", ru: "Здравствуйте, хочу узнать подробнее об услуге: ",
    he: "שלום, אשמח לשמוע עוד על העזרה בנושא: ", ko: "안녕하세요, 다음 업무에 대해 더 알고 싶습니다: ",
    ka: "გამარჯობა, მინდა მეტი გავიგო ამ მომსახურების შესახებ: "
  };
  var COPIED = {
    en: "Message copied — paste it into the chat.", es: "Mensaje copiado: péguelo en el chat.",
    pt: "Mensagem copiada — cole no chat.", fr: "Message copié — collez-le dans la discussion.",
    de: "Nachricht kopiert – fügen Sie sie im Chat ein.", ru: "Сообщение скопировано — вставьте его в чат.",
    he: "ההודעה הועתקה — הדביקו אותה בצ'אט.", ko: "메시지가 복사되었습니다. 채팅에 붙여 넣으세요.",
    ka: "შეტყობინება დაკოპირდა — ჩასვით ჩატში."
  };

  function message(lang) {
    var h = document.querySelector("header");
    var parts = h ? h.textContent.split(" · ") : [];
    var subject = parts.length === 2 ? parts[1].trim() + " — " + parts[0].trim() : "SlotCatch";
    return (GREET[lang] || GREET.en) + subject + " (" + location.host + location.pathname + ")";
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
    var text = message(lang);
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
