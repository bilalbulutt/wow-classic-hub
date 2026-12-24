// The field guide is shared by every page. All entries work without a network request.
(() => {
  const routes = [
    ["getting-started.html", "guide/inn", "İlk adımlar", "Getting started",
      "Battle.net’te Classic Era’yı seç. Birlikte oynayacağın arkadaşlarınla aynı sunucuda ve aynı tarafta buluş.",
      "Choose Classic Era in Battle.net. To play together, choose the same realm and faction as your friends."],
    ["characters.html", "characters/alliance-landscape", "Karakter seçimi", "Choosing a character",
      "Önce tarafını seç. Bir sınıfın hangi ırklara açık olduğunu gör ve hasar, savunma veya iyileştirme rollerini karşılaştır.",
      "Pick a faction, then compare races and classes. Look for a damage, tank or healing role that fits how you want to play."],
    ["leveling.html", "leveling/hero", "Seviye ve yetenekler", "Levels and talents",
      "İlk puanını 10. seviyede alırsın. Sınıfını ve uzmanlığını seç, seviyeyi kaydır ve önerilen yeteneğe dokun.",
      "Your first point arrives at level 10. Choose a class and specialization, move the level slider and tap a talent for details."],
    ["addons.html", "addons/atlas", "Eklenti seçimi", "Picking addons",
      "Görevlerin yerini bulmak için Questie’ye, eşya karşılaştırmak için Pawn’a bak. Kurarken Classic Era sürümünü seç.",
      "Try Questie for quest markers or Pawn for gear comparisons. Check that the download supports Classic Era."],
    ["dashboard.html", "dashboard/valley", "Macera paneli", "Adventure log",
      "Karakterini kaydet. Seviyen haritadaki durağı belirler. Oyunda yaptıklarını işaretle, hedeflerin bu tarayıcıda kalsın.",
      "Save your character and set your level to find your next stop. Check off tasks yourself. Progress stays in this browser."]
  ];
  const terms = [
    ["Addon","Eklenti","Oyun arayüzüne özellik ekler.","Adds features to the game interface."],
    ["Aggro","Düşmanın ilgisi","Bir düşmanın saldırdığı kişi olman.","A hostile creature has targeted you."],
    ["AoE","Alan etkisi","Bir alandaki birden çok hedefi etkiler.","Affects several targets in an area."],
    ["BiS","Yuva için en iyi eşya","Belirli bir rolde o ekipman yuvası için en uygun parça.","Best in slot for a particular build and situation."],
    ["Boss","Baş düşman","Grubun birlikte alt ettiği güçlü rakip.","A powerful enemy with distinct mechanics."],
    ["Buff","Güçlendirme","Karakterine avantaj sağlayan etki.","A beneficial effect on a character."],
    ["Build","Yetenek düzeni","Oynayışına göre seçtiğin yeteneklerin bütünü.","The combination of talents you choose."],
    ["CC","Kitle kontrolü","Bir rakibi geçici olarak etkisiz bırakmak.","Crowd control limits what enemies can do."],
    ["Cooldown","Bekleme süresi","Bir yeteneği tekrar kullanana kadar geçen süre.","Time until an ability is available again."],
    ["Debuff","Zayıflatma","Hedefe zarar veren veya onu zayıflatan etki.","A harmful effect on a target."],
    ["DPS","Saniye başına hasar","Grupta işi hasar vermek olan oyuncuya da denir.","Damage per second. Also the damage dealer in a group."],
    ["Dungeon","Zindan","Bir grupla düşmanları ve boss’ları alt ettiğin bölge.","An instance for a small group."],
    ["Faction","Taraf","Alliance veya Horde seçimin.","The side you join, Alliance or Horde."],
    ["Gear","Ekipman","Karakterinin kullandığı silahlar, zırhlar ve takılar.","The weapons, armour and accessories you equip."],
    ["Healer","Şifacı","Takım arkadaşlarının canını yeniler.","Restores health to party members."],
    ["LFG","Grup arıyorum","Sohbette bir gruba katılmak istediğini belirtir.","Looking for group, often used in chat."],
    ["Loot","Ganimet","Yendiğin düşmanlardan çıkan eşya ve para.","Items and money you collect from enemies."],
    ["PvE","Çevreye karşı oyun","Oyunun yönettiği rakiplerle mücadele.","Player versus environment."],
    ["PvP","Oyuncuya karşı oyun","Başka oyuncularla mücadele.","Player versus player."],
    ["Quest","Görev","Tamamlayınca ödül alabileceğin bir hedef.","A task you can complete for a reward."],
    ["Raid","Baskın","Birden fazla grubun birlikte mücadele ettiği içerik.","An encounter for a larger team of players."],
    ["Realm","Sunucu","Karakterini oluşturduğun oyun dünyası.","The server where you create your character."],
    ["Spec","Uzmanlık","Sınıfın içinde odaklandığın yetenek dalı.","The talent specialization you focus on."],
    ["Talent","Yetenek","Seviye aldıkça puan vererek geliştirdiğin özellik.","A choice in your talent tree."],
    ["Tank","Koruyucu","Düşmanların dikkatini üzerinde tutarak grubu korur.","Keeps enemies focused on them to protect the party."],
    ["Threat","Tehdit","Düşmanın kime saldıracağını etkileyen değer.","A value that influences who an enemy attacks."],
    ["XP","Deneyim puanı","Görevlerden ve savaşlardan kazanıp seviye atlamanı sağlar.","Experience points used to level up."]
  ];
  function make(tag, text, style) {
    const el = document.createElement(tag);
    if (text) el.textContent = text;
    if (style) el.className = style;
    return el;
  }
  const atlas = make("dialog", "", "atlas");
  atlas.setAttribute("aria-labelledby", "atlas-title");
  const top = make("header");
  const heading = make("h2");
  heading.id = "atlas-title";
  const language = make("button");
  const close = make("button","×","atlas-close");
  const banner = make("div", "", "atlas-banner");
  const caption = make("p");
  const menu = make("div", "", "atlas-menu");
  const tour = make("button");
  const glossary = make("button");
  const output = make("div", "", "atlas-output");
  const search = make("input");
  search.type = "search";
  search.maxLength = 60;
  const footer = make("footer");
  const contact = make("a");
  contact.href = "contact.html";
  const motion = make("button");
  motion.dataset.motion = "";
  footer.append(motion,contact);
  const picker = make("button");
  menu.append(tour,picker,glossary);
  top.append(heading,language,close);
  banner.append(caption);
  atlas.append(top,banner,menu,search,output,footer);
  document.body.append(atlas);
  let english = false;
  let section = tour;
  const trEn = (tr,en) => english ? en : tr;
  const normalize = value => value.toLocaleLowerCase("tr").replaceAll("ı","i").normalize("NFD").replace(/[\u0300-\u036f]/g,"");

  // Example paths for Classic Era. Each pair maps a faction to one compatible race.
  const paths = {
    Tank: [
      ["Warrior","Protection","human","orc","Kalkanla ön safta durmak","Hold the front line with a shield"],
      ["Druid","Feral Combat","night-elf","tauren","Ayı formuyla grubumu korumak","Guard my group in Bear Form"]
    ],
    Healer: [
      ["Priest","Holy","dwarf","troll","Doğrudan iyileştirme büyüleri yapmak","Cast direct healing spells"],
      ["Druid","Restoration","night-elf","tauren","Zamanla iyileştiren büyüler kullanmak","Heal allies over time"],
      ["Paladin","Holy","human",null,"Kutsamalarla grubu desteklemek","Support allies with blessings"],
      ["Shaman","Restoration",null,"troll","Totemlerle grubu desteklemek","Support allies with totems"]
    ],
    DPS: [
      ["Hunter","Beast Mastery","dwarf","orc","Hayvan dostumla uzaktan savaşmak","Fight at range alongside my pet"],
      ["Rogue","Combat","human","troll","Gizlenip yakından saldırmak","Strike from stealth in melee"],
      ["Mage","Frost","gnome","undead","Düşmanları buzla yavaşlatmak","Slow enemies with frost spells"],
      ["Warlock","Affliction","gnome","orc","Lanetlerle zamanla hasar vermek","Wear enemies down with curses"]
    ]
  };
  const choices = [];
  function buildPicker() {
    const [side,role,result] = choices;
    const raceIndex = side === "Alliance" ? 2 : 3;
    const next = () => {
      showResults();
      output.querySelector("h3").focus({ preventScroll:true });
    };
    const title = make("h3");
    title.tabIndex = -1;
    const panel = make("div","","compass-pick");
    output.append(panel);
    panel.append(title);
    function option(value, text, art) {
      const button = make("button");
      const image = make("img");
      image.src = "img/characters/" + art + ".webp";
      image.alt = "";
      button.append(image,make("span",text),make("span","→"));
      button.addEventListener("click", () => { choices.push(value); next(); });
      panel.append(button);
    }
    if (!side) {
      title.textContent = trEn("1 / 3 · Hangi taraftasın?", "1 / 3 · Pick your faction");
      option("Alliance","Alliance","alliance-landscape");
      option("Horde","Horde","horde-landscape");
      panel.append(make("p",trEn("Arkadaşlarınla oynayacaksan aynı tarafı seç.","Pick the same faction as your friends.")));
    } else if (!role) {
      title.textContent = "2 / 3 · " + trEn("Gruptaki rolün ne olsun?","What role do you prefer?");
      option("Tank",trEn("Tank · Grubumu korurum", "Tank · Protect the party"),"heroes/"+paths.Tank[0][raceIndex]+"-warrior");
      option("Healer",trEn("Healer · Can yenilerim", "Healer · Keep allies alive"),"heroes/"+paths.Healer[0][raceIndex]+"-priest");
      option("DPS",trEn("DPS · Hasar veririm", "DPS · Deal damage"),"heroes/"+paths.DPS[1][raceIndex]+"-rogue");
    } else if (!result) {
      title.textContent = "3 / 3 · " + trEn("Hangisi sana daha yakın?", "Which sounds most like you?");
      for (const row of paths[role]) {
        if (row[raceIndex]) option(row,trEn(row[4],row[5]),"heroes/"+row[raceIndex]+"-"+row[0].toLowerCase());
      }
    } else {
      const [name,spec] = result;
      const id = name.toLowerCase();
      const race = result[raceIndex];
      const build = spec.toLowerCase().replaceAll(" ","-");
      const query = new URLSearchParams({faction:side.toLowerCase(),race,class:id,spec:build});
      title.textContent = trEn("Sana önerimiz","Your match");
      const card = make("div","","compass-result");
      const portrait = make("img");
      portrait.src = "img/characters/heroes/"+race+"-"+id+".webp";
      portrait.alt = "";
      const info = make("div");
      info.append(make("small",side+" · "+role),make("strong",name+" · "+spec),
        make("p",trEn(result[4]+" istiyorsan bu uzmanlığı dene.",result[5]+".")));
      const explore = make("a",trEn("Karakteri incele →","Explore character →"));
      explore.href = "characters.html#"+query;
      const talents = make("a",trEn("Yetenek ağacına git →","See talents →"));
      talents.href = "leveling.html#"+new URLSearchParams({class:id,spec:build,level:10});
      info.append(explore,talents);
      card.append(portrait,info);
      panel.append(card);
    }
    if (side) {
      const back = make("button",trEn("← Geri","← Back"),"pick-back");
      back.addEventListener("click", () => { choices.pop(); next(); });
      panel.append(back);
      if (result) {
        const reset = make("button",trEn("Baştan başla","Start over"),"pick-back");
        reset.addEventListener("click", () => { choices.length = 0; next(); });
        panel.append(reset);
      }
    }
  }

  function showResults() {
    output.replaceChildren();
    output.scrollTop = 0;
    if (section === picker) return buildPicker();
    if (section === glossary) {
      const word = normalize(search.value.trim());
      const matches = terms.filter(entry => normalize(entry.join(" ")).includes(word));
      if (!matches.length) output.append(make("p",trEn("Sonuç yok. DPS veya zindan yazmayı dene.","No match. Try DPS or dungeon.")));
      for (const [term,meaning,tr,en] of matches) {
        const row = make("div","","term");
        row.append(make("strong",term), make("span",meaning), make("p",trEn(tr,en)));
        output.append(row);
      }
      return;
    }
    routes.forEach(([path,img,tr,en,detail,summary],index) => {
      const link = make("a","","destination");
      link.href = path;
      const thumbnail = make("img");
      thumbnail.src = "img/" + img + ".webp";
      thumbnail.alt = "";
      const copy = make("div");
      copy.append(make("strong",trEn(tr,en)),make("p",trEn(detail,summary)));
      link.append(thumbnail,copy,make("span","→"));
      link.style.setProperty("--order", index);
      output.append(link);
    });
  }

  function render() {
    atlas.lang = trEn("tr","en");
    heading.textContent = trEn("Rehber pusulası","Field guide");
    caption.textContent = trEn("Bugün nereye gidiyoruz?", "Where to next?");
    language.textContent = trEn("EN","TR");
    language.setAttribute("aria-label",trEn("Switch site to English","Siteyi Türkçeye çevir"));
    close.setAttribute("aria-label",trEn("Kapat","Close"));
    tour.textContent = trEn("Rotalar","Routes");
    picker.textContent = trEn("Sınıfını bul","Find a class");
    glossary.textContent = trEn("Oyun sözlüğü","Glossary");
    for (const tab of menu.children) tab.setAttribute("aria-pressed",String(section === tab));
    search.hidden = section !== glossary;
    search.placeholder = trEn("Terim ara · ör. aggro, ganimet","Find a term · e.g. aggro, loot");
    search.setAttribute("aria-label",search.placeholder);
    contact.textContent = trEn("İletişim →","Contact →");
    appearance.sync();
    showResults();
  }
  function openBook(en, start = tour) {
    english = siteLanguage.english;
    choices.length = 0;
    section = start;
    search.value = "";
    render();
    atlas.showModal();
    atlas.scrollTop = 0;
    section.focus({preventScroll:true});
  }
  document.querySelectorAll("[data-atlas]").forEach(button => {
    button.hidden = false;
    button.addEventListener("click", () => openBook(button.hasAttribute("data-en"),button.hasAttribute("data-picker") ? picker : tour));
  });
  close.addEventListener("click", () => atlas.close());
  atlas.addEventListener("click", event => {
    const link = event.target.closest("a");
    if (link) {
      atlas.close();
      if (link.pathname === location.pathname && link.hash) {
        requestAnimationFrame(() => {
          const target = document.querySelector("#class-detail, .level-control");
          target?.scrollIntoView({block:"start"});
        });
      }
    }
    if (event.target === atlas) {
      const rect = atlas.getBoundingClientRect();
      if (event.clientX < rect.left || event.clientX > rect.right ||
          event.clientY < rect.top || event.clientY > rect.bottom) atlas.close();
    }
  });
  language.addEventListener("click", () => { siteLanguage.set(!english); });
  document.addEventListener("site-language", () => { english = siteLanguage.english; if (atlas.open) render(); });
  for (const tab of menu.children) {
    tab.addEventListener("click", () => {
      section = tab;
      render();
      if (section === glossary) search.focus();
    });
  }
  search.addEventListener("input",showResults);
  search.addEventListener("keydown", event => {
    if (event.key === "Escape") {
      event.preventDefault();
      atlas.close();
    }
  });
  document.addEventListener("keydown", event => {
    if (event.defaultPrevented || event.repeat || event.key !== "/" || event.ctrlKey || event.altKey || event.metaKey ||
        event.target.closest("input,textarea,select,[contenteditable]") || document.querySelector("dialog[open]")) return;
    event.preventDefault();
    openBook(false,glossary);
    search.focus();
  });
})();

function initializeLetter() {
  const form = document.querySelector("#letter");
  if (!form) return;
  const topic = form.querySelector("#topic");
  const reply = form.querySelector("#reply");
  const message = form.querySelector("#message");
  const result = form.querySelector("#letter-status");
  const fields = [topic, reply, message];
  function validate(field) {
    let error = "";
    if (field === topic && !topic.value) error = "Bir konu seç.";
    if (field === reply && (!reply.validity.valid || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(reply.value))) {
      error = "Geçerli bir e-posta adresi yaz.";
    }
    if (field === message && message.value.trim().length < 10) error = "Mesajını en az 10 karakterle anlat.";
    document.getElementById(field.id + "-error").textContent = error;
    field.setAttribute("aria-invalid", String(Boolean(error)));
    return !error;
  }
  form.addEventListener("input", event => {
    result.replaceChildren();
    form.querySelector("#counter").textContent = message.value.length + " / 500";
    if (event.target.hasAttribute("aria-invalid")) validate(event.target);
  });
  const send = form.querySelector("button[type=submit]");
  const copy = form.querySelector("#copy-letter");
  let pending = false;
  reply.required = true;
  const english = () => document.documentElement.lang === "en";
  let status;
  function updateLabels() {
    const en = english();
    const label = form.querySelector('label[for="reply"]');
    if (copy) {
      label.textContent = en ? "Your email" : "E-posta adresin";
      copy.textContent = en ? "Copy message" : "Mesajı kopyala";
    }
    const note = form.querySelector("#mail-note") || form.querySelector("p");
    note.textContent = en ? "Web3Forms forwards your message and email address. Do not share passwords or account details." :
      "Mesajın ve e-posta adresin Web3Forms aracılığıyla iletilir. Şifre veya hesap bilgisi paylaşma.";
    send.textContent = pending ? (en ? "Sending…" : "Gönderiliyor…") : (en ? "Send →" : "Gönder →");
    if (status) result.textContent = status[en ? 1 : 0];
  }
  function notify(tr, en) {
    status = [tr, en];
    result.textContent = status[english() ? 1 : 0];
  }
  form.addEventListener("input", () => { status = null; });
  document.addEventListener("site-language", updateLabels);
  updateLabels();
  function draft() {
    const subject = "WoW Classic Hub · " + topic.value;
    let body = message.value.trim().replace(/\r?\n/g, "\r\n");
    if (reply.value) body += "\r\n\r\n" + (english() ? "Reply to: " : "Yanıt adresi: ") + reply.value;
    return { subject, body };
  }
  function valid() {
    const invalid = fields.filter(field => !validate(field));
    if (invalid.length) invalid[0].focus();
    return !invalid.length;
  }
  send.disabled = false;
  function setPending(value) {
    pending = value;
    send.disabled = value;
    if (copy) copy.disabled = value;
    fields.forEach(field => { field.disabled = value; });
    send.setAttribute("aria-busy", String(value));
    updateLabels();
  }
  form.addEventListener("submit", async event => {
    event.preventDefault();
    if (pending || !valid()) return;
    const data = new FormData(form);
    data.set("access_key", "7a9a5b3a-8d5c-43cb-ac37-cb50e0f831ce");
    data.set("subject", draft().subject);
    data.set("from_name", "WoW Classic Hub");
    status = null;
    result.replaceChildren();
    setPending(true);
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 10000);
    try {
      const response = await fetch("https://api.web3forms.com/submit", {
        method: "POST", body: data, headers: { Accept: "application/json" },
        signal: controller.signal, credentials: "omit"
      });
      const info = await response.json();
      if (response.ok && info.success === true) {
        form.reset();
        form.querySelector("#counter").textContent = "0 / 500";
        notify("✓ Mesajın gönderildi. Teşekkürler!", "✓ Message sent. Thank you!");
      } else if (response.status === 429) {
        notify("Gönderim sınırına ulaşıldı. Aşağıdaki adrese yazabilirsin.", "Submission limit reached. Use the email address below.");
      } else {
        notify("Mesaj kabul edilmedi. Metni kopyalayıp aşağıdaki adrese gönderebilirsin.", "Message declined. Copy your message and email it to the address below.");
      }
    } catch {
      notify("Gönderim doğrulanamadı. Mesajın ulaşmış olabilir. Metnin burada duruyor.", "No confirmation received. Your message may have gone through. Your text is still here.");
    } finally {
      clearTimeout(timer);
      setPending(false);
    }
  });
  if (!copy) return;
  copy.disabled = false;
  copy.addEventListener("click", async () => {
    if (!valid()) return;
    const { subject, body } = draft();
    try {
      await navigator.clipboard.writeText(subject + "\n\n" + body);
      notify("Mesaj kopyalandı. E-postana yapıştırıp aşağıdaki adrese gönder.", "Copied. Paste it into an email and send it to the address below.");
    } catch {
      message.focus();
      message.select();
      notify("Metni seçtim. Cihazının Kopyala komutunu kullan.", "Text selected. Use your device’s Copy command.");
    }
  });
}
initializeLetter();

function initializeTravelEffects() {
  const drift = document.querySelector(".drift");
  if (drift) {
    for (let i=0; i<19; i++) {
      const spark = document.createElement("i");
      spark.style.left = (i * 37 % 100) + "%";
      spark.style.top = (i * 71 % 90 + 5) + "%";
      spark.style.animationDelay = -(i * .63) + "s";
      spark.style.animationDuration = (7 + i % 5) + "s";
      drift.append(spark);
    }
  }
  const line = document.createElement("div");
  line.className = "page-progress";
  line.setAttribute("aria-hidden","true");
  document.body.append(line);
  let scheduled = false;
  function update() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(() => {
      const distance = document.documentElement.scrollHeight - innerHeight;
      const ratio = distance > 0 ? Math.min(1,Math.max(0,scrollY / distance)) : 0;
      line.style.transform = "scaleX(" + ratio + ")";
      scheduled = false;
    });
  }
  window.addEventListener("scroll",update,{passive:true});
  window.addEventListener("resize",update);
  window.addEventListener("pageshow",update);
  if ("ResizeObserver" in window) new ResizeObserver(update).observe(document.body);
  update();
  if (!("IntersectionObserver" in window)) return;
  const observer = new IntersectionObserver(entries => {
    entries.forEach(({target,isIntersecting}) => {
      if (!isIntersecting) return;
      observer.unobserve(target);
      if (appearance.canMove()) target.classList.add("arriving");
    });
  });
  document.querySelectorAll(".chapter-shelf a, .home-journal, .guide-strip, .addon-setup, .journal-tool, .class-assessment, .selected-specialization").forEach(el => observer.observe(el));
}
initializeTravelEffects();
