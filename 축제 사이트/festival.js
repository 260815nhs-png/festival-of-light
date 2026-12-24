(function () {
  "use strict";

  var sb = window.sb || null;
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ===== D-DAY (live countdown, Day.js) ===== */
  var ddayNum = document.getElementById("dday-num");
  var ddayText = document.querySelector(".dday-text");

  function updateCountdown() {
    if (!window.dayjs || !ddayNum) return;
    var start = dayjs("2026-09-12T00:00:00+09:00");
    var now = dayjs();
    var diff = start.diff(now);
    var pad = function (n) { return n < 10 ? "0" + n : "" + n; };
    if (ddayText) ddayText.textContent = "D";
    if (diff <= 0) {
      if (now.isBefore(start.endOf("day"))) {
        ddayNum.textContent = "-DAY";
      } else {
        ddayNum.textContent = "+" + Math.ceil(-diff / 86400000);
      }
    } else if (diff < 86400000) {
      if (ddayText) ddayText.textContent = "T-";
      var h = Math.floor(diff / 3600000);
      var m = Math.floor((diff % 3600000) / 60000);
      var s = Math.floor((diff % 60000) / 1000);
      ddayNum.textContent = pad(h) + ":" + pad(m) + ":" + pad(s);
    } else {
      ddayNum.textContent = "-" + Math.floor(diff / 86400000);
    }
  }
  updateCountdown();
  setInterval(updateCountdown, 1000);

  /* ===== NAV ===== */
  const nav = document.getElementById("nav");
  const burger = document.getElementById("burger");
  const menu = document.querySelector(".menu");

  window.addEventListener("scroll", function () {
    if (window.scrollY > 40) {
      nav.classList.add("scrolled");
    } else {
      nav.classList.remove("scrolled");
    }
  });

  burger.addEventListener("click", function () {
    menu.classList.toggle("open");
  });

  menu.querySelectorAll("a").forEach(function (link) {
    link.addEventListener("click", function () {
      menu.classList.remove("open");
    });
  });

  /* ===== HERO GLOW + LIGHT PARTICLES ===== */
  const hero = document.getElementById("hero");
  const glow = document.querySelector(".hero-glow");

  if (!reduceMotion) {
    hero.addEventListener("mousemove", function (e) {
      const rect = hero.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      glow.style.transform =
        "translate(" + (x - 300) + "px, " + (y - 300) + "px)";
    });
  }

  if (window.tsParticles && !reduceMotion) {
    try {
      tsParticles.load({
        id: "tsparticles",
        options: {
          fullScreen: { enable: false },
          background: { color: "transparent" },
          particles: {
            number: { value: 45 },
            color: { value: ["#ecab37", "#f68d1f", "#ffffff"] },
            opacity: { value: { min: 0.15, max: 0.7 }, animation: { enable: true, speed: 0.8, sync: false } },
            size: { value: { min: 1, max: 3 } },
            move: { enable: true, direction: "top", speed: 0.5, outModes: { default: "out" } },
            links: { enable: false }
          },
          detectRetina: true
        }
      });
    } catch (e) {
      console.warn("파티클 초기화 실패", e);
    }
  }

  /* ===== DETAIL MODAL ===== */
  var details = [
    {
      title: "야간 빛 퍼레이드",
      date: "9월 12일 19:00",
      desc: "축제의 개막을 알리는 야간 빛 퍼레이드. 도심 전체를 무대로 수백 개의 LED 조명과 대형 퍼포먼스 팀이 거대한 빛의 행렬을 만듭니다. 올해는 드론 200대가 밤하늘에 그림을 그리는 드론 쇼가 처음으로 추가되었어요. 퍼레이드 시작 전 30분간 포토존에서 가족과 함께 인생샷을 남겨보세요.",
      facts: [["장소", "시민광장 메인길"], ["소요시간", "약 90분"], ["참가비", "무료"]]
    },
    {
      title: "체험 워크숍",
      date: "9월 12일 14:00",
      desc: "랜턴 만들기, 빛 그림 그리기, 사운드 시각화까지 온 가족이 함께 즐기는 참여형 프로그램. 초등학생부터 어른까지 누구나 쉽게 참여할 수 있도록 단계별 키트가 준비되어 있어요. 직접 만든 랜턴은 야간 퍼레이드 때 들고 참가할 수 있습니다.",
      facts: [["장소", "시민광장 체험존"], ["소요시간", "60분"], ["참가비", "5,000원 (키트 포함)"]]
    },
    {
      title: "라이브 피날레",
      date: "9월 12일 21:00",
      desc: "밴드와 EDM 아티스트가 함께하는 라이브 피날레. 관객이 직접 빛막대와 전용 앱을 통해 무대 조명을 바꿀 수 있는 인터랙티브 콘서트로 진행됩니다. 마지막 10분에는 화려한 불꽃놀이와 드론 피날레가 밤하늘을 수놓습니다.",
      facts: [["장소", "메인 스테이지"], ["소요시간", "120분"], ["참가비", "무료"]]
    },
    {
      title: "푸드 마켓",
      date: "9월 12일 12–22시",
      desc: "전국 푸드트럭과 로컬 맛집 30곳이 한자리에 모이는 미식 공간. 축제 한정 메뉴와 시그니처 디저트, 글루텐프리·비건 옵션도 준비되어 있어 누구나 즐겁게 먹고 쉴 수 있어요. 야간에는 라이브 버스킹 공연과 함께하는 야시장 모드로 전환됩니다.",
      facts: [["장소", "시민광장 북측"], ["운영시간", "12:00~22:00"], ["결제", "현금·카드 가능"]]
    }
  ];

  var modal = document.getElementById("detail");
  var modalTitle = document.getElementById("modal-title");
  var modalDate = document.getElementById("modal-date");
  var modalBody = document.getElementById("modal-body");
  var modalCard = modal.querySelector(".modal-card");

  function openModal(i) {
    var d = details[i];
    if (!d) return;
    modalTitle.textContent = d.title;
    modalDate.textContent = d.date;
    var factsHtml = d.facts
      .map(function (f) {
        return "<li><strong>" + f[0] + "</strong><span>" + f[1] + "</span></li>";
      })
      .join("");
    modalBody.innerHTML =
      '<p class="modal-desc">' + d.desc + "</p>" +
      '<div class="offset-card">' +
      '<ul class="fact-list">' + factsHtml + "</ul>" +
      "</div>";
    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    modalCard.scrollTop = 0;
  }

  function closeModal() {
    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }

  document.querySelectorAll(".card-link").forEach(function (link) {
    link.addEventListener("click", function (e) {
      e.preventDefault();
      var card = link.closest(".card");
      var all = Array.prototype.slice.call(document.querySelectorAll(".card"));
      openModal(all.indexOf(card));
      var titleEl = card.querySelector("h3");
      if (titleEl) logClick(titleEl.textContent.trim());
    });
  });

  modal.querySelectorAll("[data-close]").forEach(function (el) {
    el.addEventListener("click", closeModal);
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && modal.classList.contains("open")) closeModal();
  });

  /* ===== GUESTBOOK (Supabase + Realtime, localStorage 폴백) ===== */
  var gbForm = document.getElementById("gb-form");
  var gbName = document.getElementById("gb-name");
  var gbMsg = document.getElementById("gb-msg");
  var gbList = document.getElementById("gb-list");
  var gbEmpty = document.getElementById("gb-empty");
  var STORAGE_KEY = "festival-guestbook";
  var gbMode = sb ? "supabase" : "local";
  var entries = [];

  function fmtDate(ts) {
    var d = new Date(ts);
    if (isNaN(d.getTime())) return "";
    var pad = function (n) { return n < 10 ? "0" + n : n; };
    return d.getFullYear() + "." + pad(d.getMonth() + 1) + "." + pad(d.getDate()) + " " + pad(d.getHours()) + ":" + pad(d.getMinutes());
  }

  function escapeHtml(str) {
    var div = document.createElement("div");
    div.textContent = str == null ? "" : str;
    return div.innerHTML;
  }

  function gbEntryExists(id) {
    return entries.some(function (e) { return e.id === id; });
  }

  function renderGb() {
    gbList.innerHTML = "";
    if (entries.length === 0) {
      gbEmpty.style.display = "block";
      return;
    }
    gbEmpty.style.display = "none";
    var canDelete = gbMode === "local";
    entries.forEach(function (entry) {
      var li = document.createElement("li");
      li.className = "gb-item";
      var head = '<span class="gb-name">' + escapeHtml(entry.name) + '</span>' +
        '<span class="gb-date">' + fmtDate(entry.ts) +
        (canDelete ? ' <button class="gb-del" data-id="' + entry.id + '">삭제</button>' : '') +
        '</span>';
      li.innerHTML = '<div class="gb-item-head">' + head + '</div>' +
        '<p class="gb-text">' + escapeHtml(entry.msg) + '</p>';
      gbList.appendChild(li);
    });
  }

  function saveLocalGb() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(entries)); } catch (e) {}
  }

  async function loadGb() {
    if (gbMode === "supabase") {
      try {
        const res = await sb.from("guestbook")
          .select("id,nickname,message,created_at")
          .order("created_at", { ascending: false })
          .limit(100);
        if (res.error) throw res.error;
        entries = (res.data || []).map(function (r) {
          return { id: r.id, name: r.nickname, msg: r.message, ts: r.created_at };
        });
      } catch (e) {
        console.warn("방명록 로드 실패, localStorage 사용", e);
        gbMode = "local";
      }
    }
    if (gbMode === "local") {
      try { entries = JSON.parse(localStorage.getItem(STORAGE_KEY)) || []; }
      catch (e) { entries = []; }
    }
    renderGb();
  }

  gbForm.addEventListener("submit", async function (e) {
    e.preventDefault();
    var name = gbName.value.trim();
    var msg = gbMsg.value.trim();
    if (!name || !msg) return;

    if (gbMode === "supabase") {
      try {
        const res = await sb.from("guestbook")
          .insert({ nickname: name, message: msg })
          .select("id,nickname,message,created_at")
          .single();
        if (res.error) throw res.error;
        if (!gbEntryExists(res.data.id)) {
          entries.unshift({ id: res.data.id, name: res.data.nickname, msg: res.data.message, ts: res.data.created_at });
          renderGb();
        }
        gbForm.reset();
        return;
      } catch (err) {
        console.warn("방명록 저장 실패, localStorage로 대체", err);
        gbMode = "local";
      }
    }
    entries.unshift({
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      name: name, msg: msg, ts: Date.now(),
    });
    saveLocalGb();
    renderGb();
    gbForm.reset();
  });

  gbList.addEventListener("click", function (e) {
    if (gbMode !== "local") return;
    if (e.target.classList.contains("gb-del")) {
      var id = e.target.getAttribute("data-id");
      entries = entries.filter(function (en) { return en.id !== id; });
      saveLocalGb();
      renderGb();
    }
  });

  /* ===== REGISTRATION ===== */
  var regForm = document.getElementById("reg-form");
  var regProgram = document.getElementById("reg-program");
  var regStatus = document.getElementById("reg-status");
  var regCountEl = document.getElementById("reg-count");
  var STATIC_PROGRAMS = [
    { id: null, title: "야간 빛 퍼레이드", time_label: "19:00" },
    { id: null, title: "체험 워크숍", time_label: "14:00" },
    { id: null, title: "라이브 피날레", time_label: "21:00" },
    { id: null, title: "푸드 마켓", time_label: "12–22시" },
  ];

  function populatePrograms(list) {
    regProgram.innerHTML = "";
    list.forEach(function (p) {
      var opt = document.createElement("option");
      opt.value = p.title;
      opt.textContent = p.time_label ? (p.title + " · " + p.time_label) : p.title;
      opt.dataset.id = p.id || "";
      opt.dataset.title = p.title;
      regProgram.appendChild(opt);
    });
  }

  var programsByTitle = {};
  var countsByTitle = {};

  async function loadPrograms() {
    if (sb) {
      try {
        const res = await sb.from("programs")
          .select("id,title,time_label")
          .order("sort_order", { ascending: true });
        if (res.error) throw res.error;
        if (res.data && res.data.length) {
          populatePrograms(res.data);
          res.data.forEach(function (p) { programsByTitle[p.title] = p; });
          return;
        }
      } catch (e) {
        console.warn("프로그램 로드 실패, 기본값 사용", e);
      }
    }
    populatePrograms(STATIC_PROGRAMS);
  }

  function setRegStatus(msg, type) {
    regStatus.textContent = msg;
    regStatus.className = "reg-status" + (type ? " " + type : "");
  }

  regForm.addEventListener("submit", async function (e) {
    e.preventDefault();
    var name = document.getElementById("reg-name").value.trim();
    var phone = document.getElementById("reg-phone").value.trim();
    var email = document.getElementById("reg-email").value.trim();
    var size = parseInt(document.getElementById("reg-size").value, 10) || 1;
    var notes = document.getElementById("reg-notes").value.trim();
    var sel = regProgram.options[regProgram.selectedIndex];
    var programTitle = sel ? (sel.dataset.title || sel.value) : "";
    var programId = sel && sel.dataset.id ? sel.dataset.id : null;

    if (!name || !phone) {
      setRegStatus("이름과 연락처를 입력해주세요.", "error");
      return;
    }
    if (!sb) {
      setRegStatus("현재 Supabase 연결이 없어 신청을 받을 수 없습니다. 잠시 후 다시 시도해주세요.", "error");
      return;
    }

    setRegStatus("신청 중...", "pending");
    try {
      const res = await sb.from("registrations").insert({
        name: name,
        phone: phone,
        email: email || null,
        program_id: programId,
        program_title: programTitle,
        party_size: size,
        notes: notes || null,
        status: "pending",
      });
      if (res.error) throw res.error;
      setRegStatus("신청이 완료되었습니다. 확인은 등록해주신 연락처로 안내드립니다.", "success");
      regForm.reset();
      loadRegCount();
    } catch (err) {
      console.warn("참가 신청 실패", err);
      setRegStatus("신청 중 오류가 발생했습니다. 잠시 후 다시 시도해주세요.", "error");
    }
  });

  /* ===== PROGRAM CLICK STATS ===== */
  async function loadClickCounts() {
    if (!sb) return;
    try {
      const res = await sb.rpc("get_click_counts");
      if (res.error) throw res.error;
      (res.data || []).forEach(function (row) {
        countsByTitle[row.title] = row.click_count;
      });
    } catch (e) {
      console.warn("조회수 로드 실패", e);
    }
    renderCardViews();
  }

  function renderCardViews() {
    document.querySelectorAll(".card").forEach(function (card) {
      var titleEl = card.querySelector("h3");
      if (!titleEl) return;
      var title = titleEl.textContent.trim();
      var count = countsByTitle[title] || 0;
      var span = card.querySelector(".card-views");
      if (!span) {
        span = document.createElement("span");
        span.className = "card-views";
        card.querySelector(".card-body").appendChild(span);
      }
      span.textContent = "조회 " + count + "회";
    });
  }

  function logClick(title) {
    if (!sb) return;
    var prog = programsByTitle[title];
    var row = { program_title: title };
    if (prog && prog.id) row.program_id = prog.id;
    sb.from("program_clicks").insert(row).then(function (res) {
      if (res.error) console.warn("클릭 로그 실패", res.error);
    });
    countsByTitle[title] = (countsByTitle[title] || 0) + 1;
    renderCardViews();
  }

  /* ===== LIVE REGISTRATION COUNT ===== */
  async function loadRegCount() {
    if (!sb || !regCountEl) return;
    try {
      const res = await sb.rpc("get_registration_count");
      if (res.error) throw res.error;
      regCountEl.textContent = (res.data != null ? res.data : 0);
    } catch (e) {
      console.warn("신청 수 로드 실패", e);
    }
  }

  /* ===== REALTIME ===== */
  var clickSyncTimer = null;
  function scheduleClickSync() {
    if (clickSyncTimer) return;
    clickSyncTimer = setTimeout(function () {
      clickSyncTimer = null;
      loadClickCounts();
    }, 600);
  }

  function setupRealtime() {
    if (!sb) return;

    sb.channel("festival-gb")
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "guestbook" }, function (payload) {
        var r = payload.new;
        var entry = { id: r.id, name: r.nickname, msg: r.message, ts: r.created_at };
        if (!gbEntryExists(entry.id)) {
          entries.unshift(entry);
          renderGb();
        }
      })
      .subscribe();

    sb.channel("festival-clicks")
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "program_clicks" }, function () {
        scheduleClickSync();
      })
      .subscribe();
  }

  loadPrograms();
  loadGb();
  loadClickCounts();
  setupRealtime();
  loadRegCount();
  setInterval(loadRegCount, 5000);
})();
