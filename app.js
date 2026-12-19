/*
 * AI·에듀테크 활용 약속 바인더 — 메인 스크립트 (순수 JavaScript)
 *
 * [개인정보 원칙]
 * - 이름, 서명, 진행 상황은 메모리(state)에만 잠시 보관하며
 *   localStorage, sessionStorage, 쿠키, 외부 서버 어디에도 저장하거나 전송하지 않습니다.
 */

(function () {
  "use strict";

  const DATA = window.PLEDGE_DATA;
  if (!DATA || !Array.isArray(DATA.values)) {
    return;
  }

  // 아이콘 SVG 정의 (인라인 벡터 — 외부 파일 의존 없음)
  const ICONS = {
    compass:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><polygon points="16.2 7.8 14.1 14.1 7.8 16.2 9.9 9.9 16.2 7.8"/></svg>',
    target:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.4" fill="currentColor"/></svg>',
    hands:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20.5s-7-4.4-8.8-8.7C2 8.9 3.6 5.5 7 5.2c1.9-.2 3.6.8 5 2.5 1.4-1.7 3.1-2.7 5-2.5 3.4.3 5 3.7 3.8 6.6C19 16.1 12 20.5 12 20.5z"/></svg>',
    shield:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l7.5 3.2v5.4c0 4.6-3.1 8.4-7.5 9.6-4.4-1.2-7.5-5-7.5-9.6V6.2L12 3z"/><path d="M9 12.2l2 2 4-4.2"/></svg>',
    prism:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="12 3 21 19 3 19 12 3"/><line x1="12" y1="3" x2="12" y2="19"/><line x1="7.5" y1="11" x2="16.5" y2="11"/></svg>',
    check:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>',
    frame:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2.5"/><circle cx="8.5" cy="9.5" r="1.6"/><path d="M21 16l-5-4.5-4.5 4.2-2.5-2.2L3 18"/></svg>',
  };

  const STEP_LABELS = [
    { key: "comic", label: "만화" },
    { key: "explain", label: "설명" },
    { key: "mission", label: "미션" },
    { key: "promise", label: "약속" },
    { key: "badge", label: "배지" },
  ];

  // 임시 메모리 상태 (저장·전송 없음)
  const state = {
    screen: "start", // start | comic | explain | mission | promise | badge | certificate | stickers | comicGallery | comicGalleryPlay
    valueIndex: 0,
    galleryValueIndex: 0,
    checkedPromises: Object.create(null), // { [promiseId]: true }
    earnedBadges: Object.create(null), // { [valueId]: true }
    lastPoppedBadgeId: null,
    studentName: "",
    signatureDataUrl: "",
    hasSignature: false,
    modalValueIndex: null,
  };

  // DOM 참조
  const topBar = document.getElementById("topBar");
  const brandHomeBtn = document.getElementById("brandHomeBtn");
  const miniBinder = document.getElementById("miniBinder");
  const badgeCounter = document.getElementById("badgeCounter");
  const topCertBtn = document.getElementById("topCertBtn");
  const screenHost = document.getElementById("screenHost");
  const badgeModal = document.getElementById("badgeModal");
  const badgeModalClose = document.getElementById("badgeModalClose");
  const badgeModalCardSlot = document.getElementById("badgeModalCardSlot");
  const badgeModalKicker = document.getElementById("badgeModalKicker");
  const badgeModalTitle = document.getElementById("badgeModalTitle");
  const badgeModalDesc = document.getElementById("badgeModalDesc");
  const badgeModalJumpBtn = document.getElementById("badgeModalJumpBtn");
  const toastEl = document.getElementById("toast");

  let toastTimer = null;
  let comicAdvanceTimer = null;
  let activeComicAudio = null;
  let comicRunToken = 0;

  function stopComicAudio() {
    if (activeComicAudio) {
      try {
        activeComicAudio.onended = null;
        activeComicAudio.onerror = null;
        activeComicAudio.pause();
        activeComicAudio.currentTime = 0;
      } catch (_err) {
        // ignore audio teardown errors
      }
      activeComicAudio = null;
    }
  }

  function clearComicTimer() {
    comicRunToken += 1;
    if (comicAdvanceTimer) {
      clearTimeout(comicAdvanceTimer);
      comicAdvanceTimer = null;
    }
    stopComicAudio();
  }

  function escapeHtml(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function getEarnedCount() {
    return DATA.values.filter((v) => state.earnedBadges[v.id]).length;
  }

  function getCurrentValue() {
    return DATA.values[state.valueIndex] || DATA.values[0];
  }

  function formatKoreanToday() {
    const now = new Date();
    const y = now.getFullYear();
    const m = now.getMonth() + 1;
    const d = now.getDate();
    return `${y}년 ${m}월 ${d}일`;
  }

  function applyValueAccent(value) {
    const rootStyle = document.documentElement.style;
    if (!value) {
      rootStyle.setProperty("--active-accent", "#2f96ff");
      rootStyle.setProperty("--active-accent-soft", "#7cd8ff");
      rootStyle.setProperty("--active-glow", "rgba(47, 150, 255, 0.42)");
      return;
    }
    rootStyle.setProperty("--active-accent", value.accent);
    rootStyle.setProperty("--active-accent-soft", value.accentSoft);
    rootStyle.setProperty("--active-glow", value.accentGlow);
  }

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.remove("is-hidden");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.add("is-hidden");
    }, 2400);
  }

  function isAllPromisesChecked(value) {
    return value.promises.every((p) => Boolean(state.checkedPromises[p.id]));
  }

  // 가치별로 실제로 열려 있는 단계 목록 (만화 → 설명 → 미션 → 약속 → 배지)
  function getActiveStepsForValue(val) {
    const steps = [];
    if (val && val.comic && val.comic.ready) steps.push("comic");
    steps.push("explain");
    if (val && val.mission && val.mission.ready) steps.push("mission");
    steps.push("promise");
    steps.push("badge");
    return steps;
  }

  function getFirstStepForValue(val) {
    return getActiveStepsForValue(val)[0] || "explain";
  }

  function getPrevStep(currentStep, val) {
    const steps = getActiveStepsForValue(val);
    const pos = steps.indexOf(currentStep);
    if (pos > 0) return steps[pos - 1];
    return null;
  }

  function getNextStep(currentStep, val) {
    const steps = getActiveStepsForValue(val);
    const pos = steps.indexOf(currentStep);
    if (pos !== -1 && pos < steps.length - 1) return steps[pos + 1];
    return null;
  }

  // 교표 슬롯 (그림이 없으면 회색 자리에 '교표'만 표시)
  function buildSchoolEmblemMarkup(boxClass) {
    if (DATA.schoolEmblem) {
      return `
        <span class="school-emblem-slot">
          <span class="${boxClass}"><img src="${escapeHtml(DATA.schoolEmblem)}" alt="${escapeHtml(DATA.schoolName)} 교표" /></span>
          ${DATA.schoolEmblemIsAi ? '<span class="ai-credit">생성형 AI로 제작</span>' : ""}
        </span>
      `;
    }
    return `
      <span class="school-emblem-slot">
        <span class="${boxClass}">교표</span>
      </span>
    `;
  }

  // 배지 이미지/자리 슬롯 (그림이 없으면 회색 자리에 이름만 표시)
  function buildBadgeVisualMarkup(val, boxClass) {
    if (val.badgeImage) {
      return `
        <div class="${boxClass} has-image"><img src="${escapeHtml(val.badgeImage)}" alt="${escapeHtml(val.name)} 배지" /></div>
        ${val.badgeIsAi ? '<p class="ai-credit badge-ai-credit">배지 그림: 생성형 AI로 제작</p>' : ""}
      `;
    }
    return `<div class="${boxClass}">${escapeHtml(val.name)}</div>`;
  }

  function getValueCardStyleVars(value) {
    return `--card-grad-a:${value.cardGradient[0]};--card-grad-b:${value.cardGradient[1]};--card-grad-c:${value.cardGradient[2]};--card-soft:${value.accentSoft};--card-glow:${value.accentGlow};`;
  }

  // 상단 미니 바인더 렌더링
  function renderTopBar() {
    const isStart =
      state.screen === "start" ||
      state.screen === "stickers" ||
      state.screen === "comicGallery" ||
      state.screen === "comicGalleryPlay";
    topBar.classList.toggle("is-hidden", isStart);
    if (isStart) return;

    const earnedCount = getEarnedCount();
    badgeCounter.textContent = `${earnedCount} / ${DATA.values.length}`;
    topCertBtn.disabled = earnedCount < DATA.values.length;

    const html = DATA.values
      .map((val, idx) => {
        const earned = Boolean(state.earnedBadges[val.id]);
        const isCurrent = state.screen !== "certificate" && idx === state.valueIndex;
        const isPop = state.lastPoppedBadgeId === val.id;
        const classes = ["mini-slot"];
        if (earned) classes.push("is-earned");
        if (isCurrent) classes.push("is-current");
        if (isPop) classes.push("is-pop");
        const styleVars = `--slot-accent:${val.accent};--slot-glow:${val.accentGlow};--slot-grad-a:${val.cardGradient[0]};--slot-grad-b:${val.cardGradient[1]};`;
        const titleText = earned
          ? `${val.name} 배지 획득 완료 · 눌러서 크게 보기`
          : `${val.name} 화면으로 이동`;
        return `
          <button
            type="button"
            class="${classes.join(" ")}"
            style="${styleVars}"
            data-slot-index="${idx}"
            title="${escapeHtml(titleText)}"
          >
            <span class="mini-slot-text">${escapeHtml(val.shortLabel)}</span>
          </button>
        `;
      })
      .join("");

    miniBinder.innerHTML = html;

    if (state.lastPoppedBadgeId) {
      setTimeout(() => {
        state.lastPoppedBadgeId = null;
      }, 650);
    }

    miniBinder.querySelectorAll("[data-slot-index]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.getAttribute("data-slot-index"));
        const val = DATA.values[idx];
        if (!val) return;
        if (state.earnedBadges[val.id]) {
          openBadgeModal(idx);
        } else {
          goToScreen(getFirstStepForValue(val), idx);
        }
      });
    });
  }

  // 공통 단계 표시기 렌더링 (만화/미션이 비어 있으면 자동 생략)
  function renderStepIndicator(activeKey) {
    const val = getCurrentValue();
    const activeSteps = getActiveStepsForValue(val);
    const filtered = STEP_LABELS.filter((s) => activeSteps.includes(s.key));
    const activeIdx = filtered.findIndex((s) => s.key === activeKey);
    return `
      <div class="step-indicator" aria-label="진행 단계">
        ${filtered
          .map((step, i) => {
            let cls = "step-pill";
            if (i < activeIdx) cls += " is-done";
            else if (i === activeIdx) cls += " is-active";
            return `<span class="${cls}">${escapeHtml(step.label)}</span>`;
          })
          .join("")}
      </div>
    `;
  }

  // 1. 시작 화면
  function renderStartScreen() {
    applyValueAccent(null);
    const earnedCount = getEarnedCount();
    const previewHtml = DATA.values
      .map((val, idx) => {
        const earned = Boolean(state.earnedBadges[val.id]);
        return `
          <button
            type="button"
            class="preview-slot ${earned ? "is-earned" : ""}"
            style="${getValueCardStyleVars(val)}"
            data-start-idx="${idx}"
          >
            <span class="preview-slot-num">${escapeHtml(val.order)}</span>
            <div class="preview-slot-badge-area">
              ${buildBadgeVisualMarkup(val, "badge-placeholder-box")}
            </div>
            <div>
              <div class="preview-slot-state">${earned ? "획득 완료" : "배지 대기 중"}</div>
            </div>
          </button>
        `;
      })
      .join("");

    screenHost.innerHTML = `
      <div class="screen start-screen">
        <p class="start-guideline-banner">${escapeHtml(DATA.guidelineBanner)}</p>

        <div class="start-spread-layout">
          <div class="start-left-plate">
            <div class="start-header">
              <div class="school-row">
                ${buildSchoolEmblemMarkup("school-emblem-box")}
                <span class="school-name-text">${escapeHtml(DATA.schoolName)}</span>
              </div>
              <h1 class="start-title">${escapeHtml(DATA.appTitle)}</h1>
              <p class="start-subtitle">
                5대 핵심 가치 배지를 하나씩 모아,<br />
                15개 약속이 담긴 나만의 다짐서 바인더를 완성해요.
              </p>
            </div>

            <div class="start-footer">
              <button type="button" class="btn-primary" id="startBtn">
                ${earnedCount > 0 ? "이어서 진행하기" : "시작하기"}
              </button>
              <p class="privacy-note">
                이름·서명·진행 상황은 어디에도 저장하거나 보내지 않아요.
              </p>
            </div>
          </div>

          <div class="start-right-plate">
            <p class="binder-page-caption">5대 핵심 가치 포토카드 슬롯</p>
            <div class="binder-preview-row" aria-label="5개 핵심 가치 배지 포토카드 슬롯">
              ${previewHtml}
            </div>
          </div>
        </div>

        <div class="start-bottom-bar">
          <button type="button" class="btn-secondary start-sticker-btn" id="openComicGalleryBtn">
            만화 모아보기
          </button>
          <button type="button" class="btn-secondary start-sticker-btn" id="openStickersBtn">
            스티커 인쇄
          </button>
          <p class="start-ai-credit">배경 그림: 생성형 AI로 제작</p>
        </div>
      </div>
    `;

    document.getElementById("startBtn").addEventListener("click", () => {
      const nextUnfinished = DATA.values.findIndex((v) => !state.earnedBadges[v.id]);
      if (nextUnfinished === -1) {
        goToScreen("certificate");
      } else {
        goToScreen(getFirstStepForValue(DATA.values[nextUnfinished]), nextUnfinished);
      }
    });

    document.getElementById("openComicGalleryBtn").addEventListener("click", () => {
      goToScreen("comicGallery");
    });

    document.getElementById("openStickersBtn").addEventListener("click", () => {
      goToScreen("stickers");
    });

    screenHost.querySelectorAll("[data-start-idx]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.getAttribute("data-start-idx"));
        goToScreen(getFirstStepForValue(DATA.values[idx]), idx);
      });
    });
  }

  // 2. 4컷 만화 자동 재생 화면 (한 컷씩 그림+자막+목소리 자동 재생, 진행 바만 표시)
  function renderComicScreen(options) {
    clearComicTimer();
    const myRunToken = comicRunToken;
    const galleryMode = Boolean(options && options.galleryMode);
    const valIndex = galleryMode ? state.galleryValueIndex : state.valueIndex;
    const val = DATA.values[valIndex] || DATA.values[0];
    applyValueAccent(val);

    const panels = (val.comic && Array.isArray(val.comic.panels) ? val.comic.panels : []).filter(
      (p) => Boolean(p && p.image)
    );
    if (!panels.length) {
      if (galleryMode) {
        goToScreen("comicGallery");
      } else {
        goToScreen("explain", state.valueIndex);
      }
      return;
    }

    const total = panels.length;
    const MIN_CUT_MS = 3000;
    const AUDIO_PAD_MS = 450;
    const hasAiAudio = panels.some((p) => Boolean(p.audio && p.audioIsAi));
    let currentIdx = 0;

    // 다음 컷 이미지와 음성 미리 불러오기
    const audioPool = panels.map((p) => {
      const pre = new Image();
      pre.src = p.image;
      if (!p.audio) return null;
      const a = new Audio();
      a.preload = "auto";
      a.src = p.audio;
      return a;
    });

    const segmentsHtml = panels
      .map(
        (_, i) =>
          `<span class="comic-progress-seg" data-seg-idx="${i}"><span class="comic-progress-fill"></span></span>`
      )
      .join("");

    const headRightHtml = galleryMode
      ? '<button type="button" class="btn-secondary start-sticker-btn" id="galleryBackBtn">목록으로</button>'
      : renderStepIndicator("comic");

    const creditText = hasAiAudio
      ? "그림·목소리: 생성형 AI로 제작"
      : "그림: 생성형 AI로 제작";

    screenHost.innerHTML = `
      <div class="screen glass-panel value-screen comic-auto-screen">
        <div class="value-head">
          <div class="value-head-left">
            <p class="value-kicker">${escapeHtml(val.order)} · ${escapeHtml(val.name)}</p>
            <h2 class="value-title">${escapeHtml(val.comic.title)}</h2>
          </div>
          ${headRightHtml}
        </div>

        <div class="comic-viewer-body">
          <div class="comic-stage-wrap">
            <div class="comic-progress-bar" aria-hidden="true">
              ${segmentsHtml}
            </div>
            <div class="comic-single-frame" id="comicFrame">
              <img id="comicActiveImg" src="${escapeHtml(panels[0].image)}" alt="" />
              <div class="comic-subtitle-bar" id="comicSubtitleBar">
                <span class="comic-subtitle-speaker" id="comicSpeaker"></span>
                <span class="comic-subtitle-text" id="comicLine"></span>
              </div>
            </div>
            <p class="ai-credit comic-ai-credit">${creditText}</p>
          </div>
        </div>
      </div>
    `;

    if (galleryMode) {
      const backBtn = document.getElementById("galleryBackBtn");
      if (backBtn) {
        backBtn.addEventListener("click", () => {
          goToScreen("comicGallery");
        });
      }
    }

    const frameEl = document.getElementById("comicFrame");
    const imgEl = document.getElementById("comicActiveImg");
    const speakerEl = document.getElementById("comicSpeaker");
    const lineEl = document.getElementById("comicLine");
    const segEls = Array.from(screenHost.querySelectorAll(".comic-progress-seg"));

    // 자동 재생이 브라우저에서 막혔을 때 화면을 한 번 누르면 목소리 재생
    frameEl.addEventListener("click", () => {
      if (activeComicAudio && activeComicAudio.paused) {
        activeComicAudio.play().catch(() => {});
      }
    });

    function animateProgress(idx, durationMs) {
      segEls.forEach((seg, sIdx) => {
        const fill = seg.querySelector(".comic-progress-fill");
        fill.style.transition = "none";
        if (sIdx < idx) {
          fill.style.width = "100%";
        } else if (sIdx > idx) {
          fill.style.width = "0%";
        } else {
          fill.style.width = "0%";
          void fill.offsetWidth;
          fill.style.transition = `width ${durationMs}ms linear`;
          fill.style.width = "100%";
        }
      });
    }

    function advanceFrom(idx) {
      if (myRunToken !== comicRunToken) return;
      const expectedScreen = galleryMode ? "comicGalleryPlay" : "comic";
      if (state.screen !== expectedScreen) return;
      if (idx + 1 < total) {
        currentIdx = idx + 1;
        showCut(currentIdx);
      } else if (galleryMode) {
        goToScreen("comicGallery");
      } else {
        goToScreen("explain", state.valueIndex);
      }
    }

    function showCut(idx) {
      if (myRunToken !== comicRunToken) return;
      const panel = panels[idx];
      if (!panel) return;

      stopComicAudio();
      if (comicAdvanceTimer) {
        clearTimeout(comicAdvanceTimer);
        comicAdvanceTimer = null;
      }

      imgEl.classList.remove("is-fade-in");
      void imgEl.offsetWidth;
      imgEl.src = panel.image;
      imgEl.classList.add("is-fade-in");

      if (panel.speaker) {
        speakerEl.textContent = panel.speaker;
        speakerEl.style.display = "";
      } else {
        speakerEl.textContent = "";
        speakerEl.style.display = "none";
      }
      lineEl.textContent = panel.caption || "";

      const audio = audioPool[idx];
      let advanced = false;
      let audioEnded = !audio;
      let minTimePassed = false;

      function tryAdvance() {
        if (advanced || myRunToken !== comicRunToken) return;
        if (audioEnded && minTimePassed) {
          advanced = true;
          advanceFrom(idx);
        }
      }

      function scheduleWithDuration(durSec) {
        if (myRunToken !== comicRunToken) return;
        const estimatedMs =
          durSec && Number.isFinite(durSec) && durSec > 0
            ? Math.max(MIN_CUT_MS, Math.ceil(durSec * 1000) + AUDIO_PAD_MS)
            : MIN_CUT_MS;
        animateProgress(idx, estimatedMs);
        if (comicAdvanceTimer) clearTimeout(comicAdvanceTimer);
        comicAdvanceTimer = setTimeout(() => {
          minTimePassed = true;
          audioEnded = true;
          tryAdvance();
        }, estimatedMs);
      }

      if (audio) {
        activeComicAudio = audio;
        try {
          audio.currentTime = 0;
        } catch (_err) {
          // ignore if not yet seekable
        }

        const startMinTimer = () => {
          setTimeout(() => {
            if (myRunToken !== comicRunToken) return;
            minTimePassed = true;
            tryAdvance();
          }, MIN_CUT_MS);
        };

        audio.onended = () => {
          if (myRunToken !== comicRunToken) return;
          setTimeout(() => {
            if (myRunToken !== comicRunToken) return;
            audioEnded = true;
            tryAdvance();
          }, 300);
        };

        audio.onerror = () => {
          if (myRunToken !== comicRunToken) return;
          audioEnded = true;
          tryAdvance();
        };

        if (audio.readyState >= 1 && Number.isFinite(audio.duration) && audio.duration > 0) {
          scheduleWithDuration(audio.duration);
        } else {
          scheduleWithDuration(0);
          audio.addEventListener(
            "loadedmetadata",
            () => {
              if (myRunToken !== comicRunToken || advanced || idx !== currentIdx) return;
              if (audio.duration && Number.isFinite(audio.duration)) {
                scheduleWithDuration(audio.duration);
              }
            },
            { once: true }
          );
        }

        startMinTimer();
        audio.play().catch(() => {
          // 자동 재생이 차단되면 기본 타이머에 맞춰 자연스럽게 진행
        });
      } else {
        minTimePassed = true;
        scheduleWithDuration(0);
      }
    }

    showCut(currentIdx);
  }

  // 2-1. 만화 모아보기 화면 (5편 바로 선택 · 학생 배지/진행에 영향 없음)
  function renderComicGalleryScreen() {
    applyValueAccent(null);

    const cardsHtml = DATA.values
      .map((val, idx) => {
        const firstPanel =
          val.comic && Array.isArray(val.comic.panels) ? val.comic.panels[0] : null;
        const thumbSrc = firstPanel && firstPanel.image ? firstPanel.image : "";
        return `
          <button
            type="button"
            class="comic-gallery-card"
            style="--gallery-accent:${escapeHtml(val.accent)};"
            data-gallery-idx="${idx}"
          >
            <div class="comic-gallery-thumb">
              ${thumbSrc ? `<img src="${escapeHtml(thumbSrc)}" alt="${escapeHtml(val.name)} 만화 미리보기" />` : ""}
            </div>
            <div class="comic-gallery-meta">
              <span class="comic-gallery-order">${escapeHtml(val.order)}</span>
              <span class="comic-gallery-name">${escapeHtml(val.name)}</span>
              <p class="comic-gallery-tagline">${escapeHtml(val.tagline)}</p>
            </div>
          </button>
        `;
      })
      .join("");

    screenHost.innerHTML = `
      <div class="screen glass-panel comic-gallery-screen">
        <div class="comic-gallery-head">
          <div class="value-head-left">
            <p class="value-kicker">5대 핵심 가치 · 자유 감상</p>
            <h2 class="value-title">4컷 만화 모아보기</h2>
          </div>
          <button type="button" class="btn-secondary" id="galleryHomeBtn">처음으로</button>
        </div>

        <div class="comic-gallery-grid" aria-label="핵심 가치 만화 5편 목록">
          ${cardsHtml}
        </div>

        <div class="comic-gallery-foot">
          <p class="comic-gallery-hint">원하는 가치를 눌러 바로 감상할 수 있어요. 배지 진행에는 영향을 주지 않아요.</p>
          <p class="ai-credit comic-ai-credit">그림·목소리: 생성형 AI로 제작</p>
        </div>
      </div>
    `;

    document.getElementById("galleryHomeBtn").addEventListener("click", () => {
      goToScreen("start");
    });

    screenHost.querySelectorAll("[data-gallery-idx]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.galleryValueIndex = Number(btn.getAttribute("data-gallery-idx")) || 0;
        goToScreen("comicGalleryPlay");
      });
    });
  }

  // 3. 핵심 가치 설명 화면
  function renderExplainScreen() {
    const val = getCurrentValue();
    applyValueAccent(val);
    const earned = Boolean(state.earnedBadges[val.id]);
    const prevStep = getPrevStep("explain", val);
    const nextStep = getNextStep("explain", val);

    const pointsHtml = val.keyPoints
      .map(
        (pt) => `
          <div class="phase-item">
            <div class="phase-item-head">
              <span class="phase-name">${escapeHtml(pt.phase)}</span>
              ${pt.source ? `<span class="phase-page">${escapeHtml(pt.source)}</span>` : ""}
            </div>
            <p class="phase-text">${escapeHtml(pt.text)}</p>
          </div>
        `
      )
      .join("");

    screenHost.innerHTML = `
      <div class="screen glass-panel value-screen">
        <div class="value-head">
          <div class="value-head-left">
            <p class="value-kicker">${escapeHtml(val.order)} · ${escapeHtml(val.english)}</p>
            <h2 class="value-title">${escapeHtml(val.name)} — ${escapeHtml(val.tagline)}</h2>
          </div>
          ${renderStepIndicator("explain")}
        </div>

        <div class="value-body">
          <div class="explain-layout">
            <div class="explain-card-wrap">
              <div class="value-showcase-card ${earned ? "" : "is-locked"}" style="${getValueCardStyleVars(val)}">
                <div class="showcase-top">
                  <span>VALUE ${escapeHtml(val.order)}</span>
                  <span>${earned ? "획득 완료" : "배지 대기 중"}</span>
                </div>
                ${buildBadgeVisualMarkup(val, "showcase-emblem")}
                <div>
                  <h3 class="showcase-name">${escapeHtml(val.name)}</h3>
                  <p class="showcase-tagline">${escapeHtml(val.tagline)}</p>
                </div>
              </div>
            </div>

            <div class="explain-content">
              <div class="origin-quote-box">
                <p class="origin-quote-text">${escapeHtml(val.originalText)}</p>
                ${val.originalSource ? `<p class="origin-quote-src">${escapeHtml(val.originalSource)}</p>` : ""}
              </div>
              <div class="phase-list" aria-label="활용 전중후 핵심 정리">
                ${pointsHtml}
              </div>
            </div>
          </div>
        </div>

        <div class="value-foot">
          <button type="button" class="btn-secondary" id="prevBtn">${prevStep ? "만화 다시 보기" : "이전"}</button>
          <p class="foot-hint">설명을 확인한 뒤 다음 단계로 넘어가요.</p>
          <button type="button" class="btn-primary" id="nextBtn">${nextStep === "mission" ? "상황 미션" : "약속 체크하기"}</button>
        </div>
      </div>
    `;

    document.getElementById("prevBtn").addEventListener("click", () => {
      if (prevStep) {
        goToScreen(prevStep, state.valueIndex);
      } else if (state.valueIndex === 0) {
        goToScreen("start");
      } else {
        goToScreen("badge", state.valueIndex - 1);
      }
    });

    document.getElementById("nextBtn").addEventListener("click", () => {
      goToScreen(nextStep || "promise", state.valueIndex);
    });
  }

  // 4. 상황 미션 화면 (추후 인터랙티브 미션 삽입 자리)
  function renderMissionScreen() {
    const val = getCurrentValue();
    applyValueAccent(val);

    const choicesHtml = val.mission.sampleChoices
      .map(
        (txt, i) => `
          <div class="mission-choice-preview">
            <span class="mission-choice-letter">${i === 0 ? "A" : "B"}</span>
            <span>${escapeHtml(txt)}</span>
          </div>
        `
      )
      .join("");

    screenHost.innerHTML = `
      <div class="screen glass-panel value-screen">
        <div class="value-head">
          <div class="value-head-left">
            <p class="value-kicker">${escapeHtml(val.order)} · ${escapeHtml(val.name)} · 상황 미션</p>
            <h2 class="value-title">${escapeHtml(val.mission.title)}</h2>
          </div>
          ${renderStepIndicator("mission")}
        </div>

        <div class="value-body">
          <div class="mission-stage">
            <div class="mission-placeholder-box">
              <p class="mission-label">미션 준비 영역</p>
              <p class="mission-guide">${escapeHtml(val.mission.guide)}</p>
              <p class="mission-source-hint">${escapeHtml(val.mission.sourceHint)}</p>
            </div>
            <div class="mission-choice-grid" aria-label="추후 상황 미션 선택지 영역">
              ${choicesHtml}
            </div>
          </div>
        </div>

        <div class="value-foot">
          <button type="button" class="btn-secondary" id="prevBtn">설명 다시 보기</button>
          <p class="foot-hint">미션 자리 확인 후 3가지 약속을 체크하러 가요.</p>
          <button type="button" class="btn-primary" id="nextBtn">약속 체크하기</button>
        </div>
      </div>
    `;

    document.getElementById("prevBtn").addEventListener("click", () => {
      goToScreen("explain", state.valueIndex);
    });

    document.getElementById("nextBtn").addEventListener("click", () => {
      goToScreen("promise", state.valueIndex);
    });
  }

  // 5. 약속 체크 화면 (가치별 3개 = 총 15개)
  function renderPromiseScreen() {
    const val = getCurrentValue();
    applyValueAccent(val);

    const checkedCount = val.promises.filter((p) => state.checkedPromises[p.id]).length;
    const allChecked = checkedCount === val.promises.length;

    const listHtml = val.promises
      .map((p) => {
        const checked = Boolean(state.checkedPromises[p.id]);
        return `
          <button
            type="button"
            class="promise-row ${checked ? "is-checked" : ""}"
            role="checkbox"
            aria-checked="${checked ? "true" : "false"}"
            data-promise-id="${escapeHtml(p.id)}"
          >
            <span class="promise-checkbox">${ICONS.check}</span>
            <span class="promise-copy">
              <span class="promise-text">${escapeHtml(p.text)}</span>
              ${p.source ? `<span class="promise-source">${escapeHtml(p.source)}</span>` : ""}
            </span>
          </button>
        `;
      })
      .join("");

    screenHost.innerHTML = `
      <div class="screen glass-panel value-screen">
        <div class="value-head">
          <div class="value-head-left">
            <p class="value-kicker">${escapeHtml(val.order)} · ${escapeHtml(val.name)} · 약속 체크</p>
            <h2 class="value-title">지킬 수 있는 약속 3가지를 모두 체크해요</h2>
          </div>
          ${renderStepIndicator("promise")}
        </div>

        <div class="value-body">
          <div class="promise-list" id="promiseList">
            ${listHtml}
          </div>
        </div>

        <div class="value-foot">
          <button type="button" class="btn-secondary" id="prevBtn">이전</button>
          <span class="promise-count-live" id="promiseCountLive">${checkedCount} / 3 체크 완료</span>
          <button
            type="button"
            class="btn-primary"
            id="claimBadgeBtn"
            ${allChecked ? "" : "disabled"}
          >
            배지 받기
          </button>
        </div>
      </div>
    `;

    const claimBtn = document.getElementById("claimBadgeBtn");
    const countLive = document.getElementById("promiseCountLive");

    screenHost.querySelectorAll("[data-promise-id]").forEach((row) => {
      row.addEventListener("click", () => {
        const pid = row.getAttribute("data-promise-id");
        state.checkedPromises[pid] = !state.checkedPromises[pid];
        const isNowChecked = Boolean(state.checkedPromises[pid]);
        row.classList.toggle("is-checked", isNowChecked);
        row.setAttribute("aria-checked", isNowChecked ? "true" : "false");

        const doneCount = val.promises.filter((p) => state.checkedPromises[p.id]).length;
        countLive.textContent = `${doneCount} / 3 체크 완료`;
        claimBtn.disabled = doneCount < val.promises.length;
      });
    });

    document.getElementById("prevBtn").addEventListener("click", () => {
      const prevStep = getPrevStep("promise", val);
      goToScreen(prevStep || "explain", state.valueIndex);
    });

    claimBtn.addEventListener("click", () => {
      if (!isAllPromisesChecked(val)) {
        const list = document.getElementById("promiseList");
        list.classList.remove("shake");
        void list.offsetWidth;
        list.classList.add("shake");
        return;
      }
      const alreadyEarned = Boolean(state.earnedBadges[val.id]);
      state.earnedBadges[val.id] = true;
      if (!alreadyEarned) {
        state.lastPoppedBadgeId = val.id;
      }
      goToScreen("badge", state.valueIndex);
    });
  }

  // 홀로그램 포토카드 마크업 생성
  function buildHoloCardMarkup(val, isFlipping) {
    return `
      <div class="holo-card-shell ${isFlipping ? "is-flipping" : ""}" style="${getValueCardStyleVars(val)}">
        <div class="toploader-sleeve">
          <div class="holo-card">
            <div class="holo-foil" aria-hidden="true"></div>
            <div class="holo-card-top">
              <span>${escapeHtml(val.order)} / 05</span>
              <span>${escapeHtml(val.english)}</span>
            </div>
            ${buildBadgeVisualMarkup(val, "holo-emblem")}
            <div class="holo-copy">
              <h3 class="holo-name">${escapeHtml(val.name)}</h3>
              <p class="holo-tagline">${escapeHtml(val.tagline)}</p>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  // 별빛 반짝이 입자 생성
  function buildSparklesMarkup(val) {
    const colors = [
      "#ffffff",
      val.accentSoft,
      "#14df98",
      "#3b9bff",
      "#ff96cc",
      "#d4beff",
    ];
    const items = [];
    for (let i = 0; i < 16; i += 1) {
      const angle = (Math.PI * 2 * i) / 16 + (i % 2 === 0 ? 0.1 : -0.1);
      const dist = 120 + (i % 3) * 48;
      const x = Math.round(Math.cos(angle) * dist);
      const y = Math.round(Math.sin(angle) * (dist * 0.72));
      const size = 10 + (i % 3) * 6;
      const delay = ((i % 5) * 0.06).toFixed(2);
      const color = colors[i % colors.length];
      items.push(
        `<span class="sparkle" style="--sp-x:${x}px;--sp-y:${y}px;--sp-size:${size}px;--sp-delay:${delay}s;--sp-color:${color};"></span>`
      );
    }
    return items.join("");
  }

  // 포토카드 3D 틸트 인터랙션
  function bindCardTilt(shellEl) {
    if (!shellEl) return;
    shellEl.addEventListener("pointermove", (e) => {
      if (shellEl.classList.contains("is-flipping")) return;
      const rect = shellEl.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width - 0.5;
      const py = (e.clientY - rect.top) / rect.height - 0.5;
      const rotY = (px * 22).toFixed(2);
      const rotX = (-py * 18).toFixed(2);
      shellEl.style.transform = `perspective(1200px) rotateX(${rotX}deg) rotateY(${rotY}deg) scale(1.03)`;
    });
    shellEl.addEventListener("pointerleave", () => {
      if (shellEl.classList.contains("is-flipping")) return;
      shellEl.style.transform = "";
    });
  }

  // 6. 배지 획득 연출 화면
  function renderBadgeScreen() {
    const val = getCurrentValue();
    applyValueAccent(val);
    const earnedCount = getEarnedCount();
    const allDone = earnedCount === DATA.values.length;
    const isLastValue = state.valueIndex === DATA.values.length - 1;

    let nextLabel = "다음 가치로";
    if (allDone) {
      nextLabel = "다짐서 만들기";
    } else if (isLastValue) {
      nextLabel = "남은 가치 하러 가기";
    }

    screenHost.innerHTML = `
      <div class="screen glass-panel badge-screen">
        <div class="badge-head">
          <p class="badge-kicker">홀로그램 포토카드 배지 획득 (${earnedCount} / 5)</p>
          <h2 class="badge-title">${escapeHtml(val.name)} 배지가 바인더에 담겼어요!</h2>
        </div>

        <div class="badge-stage">
          <div class="sparkle-layer" id="sparkleLayer" aria-hidden="true">
            ${buildSparklesMarkup(val)}
          </div>
          ${buildHoloCardMarkup(val, true)}
        </div>

        <div class="badge-foot">
          <button type="button" class="btn-secondary" id="replayFlipBtn">다시 뒤집기</button>
          <button type="button" class="btn-primary" id="nextAfterBadgeBtn">${nextLabel}</button>
        </div>
      </div>
    `;

    const shell = screenHost.querySelector(".holo-card-shell");
    const sparkleLayer = document.getElementById("sparkleLayer");

    shell.addEventListener("animationend", () => {
      shell.classList.remove("is-flipping");
    });

    bindCardTilt(shell);

    document.getElementById("replayFlipBtn").addEventListener("click", () => {
      shell.style.transform = "";
      shell.classList.remove("is-flipping");
      void shell.offsetWidth;
      shell.classList.add("is-flipping");
      sparkleLayer.innerHTML = buildSparklesMarkup(val);
    });

    document.getElementById("nextAfterBadgeBtn").addEventListener("click", () => {
      if (allDone) {
        goToScreen("certificate");
      } else {
        const nextIdx = DATA.values.findIndex(
          (v, idx) => idx > state.valueIndex && !state.earnedBadges[v.id]
        );
        if (nextIdx !== -1) {
          goToScreen(getFirstStepForValue(DATA.values[nextIdx]), nextIdx);
        } else {
          const fallbackIdx = DATA.values.findIndex((v) => !state.earnedBadges[v.id]);
          const targetIdx = fallbackIdx === -1 ? 0 : fallbackIdx;
          goToScreen(getFirstStepForValue(DATA.values[targetIdx]), targetIdx);
        }
      }
    });
  }

  // 7. 최종 다짐서 화면 (펼친 포카 바인더형 · 가로 16:10)
  function renderCertificateScreen() {
    applyValueAccent(null);
    const todayText = formatKoreanToday();

    const miniBadgesHtml = DATA.values
      .map((val) => {
        const earned = Boolean(state.earnedBadges[val.id]);
        if (val.badgeImage) {
          return `
            <div class="cert-mini-badge ${earned ? "" : "is-locked"}" style="${getValueCardStyleVars(val)}">
              <img src="${escapeHtml(val.badgeImage)}" alt="${escapeHtml(val.name)} 배지" />
              <span class="cert-mini-name">${escapeHtml(val.shortLabel)}</span>
            </div>
          `;
        }
        return `
          <div class="cert-mini-badge ${earned ? "" : "is-locked"}" style="${getValueCardStyleVars(val)}">
            <span class="cert-mini-name">${escapeHtml(val.shortLabel)}</span>
          </div>
        `;
      })
      .join("");

    let runningNum = 0;
    const promiseGroupsHtml = DATA.values
      .map((val) => {
        const itemsHtml = val.promises
          .map((p) => {
            runningNum += 1;
            const numStr = String(runningNum).padStart(2, "0");
            return `
              <li class="cert-group-item">
                <span class="cert-group-num">${numStr}</span>
                <span>${escapeHtml(p.shortText)}</span>
              </li>
            `;
          })
          .join("");

        return `
          <div class="cert-group" style="--group-accent:${val.accentSoft};">
            <div class="cert-group-label">${escapeHtml(val.name)}</div>
            <ul class="cert-group-list">${itemsHtml}</ul>
          </div>
        `;
      })
      .join("");

    screenHost.innerHTML = `
      <div class="screen cert-screen">
        <div class="binder-spread">
          <!-- 왼쪽 면: 타이틀, 다짐 문구, 배지 5장, 날짜, 이름, 서명 -->
          <div class="binder-page">
            <div>
              <div class="cert-title-row">
                <div class="cert-title-left">
                  ${buildSchoolEmblemMarkup("cert-emblem-mini")}
                  <div>
                    <p class="cert-school-name">${escapeHtml(DATA.schoolName)}</p>
                    <h2 class="cert-title">AI·에듀테크 활용 다짐서</h2>
                  </div>
                </div>
                <p class="cert-date">${escapeHtml(todayText)}</p>
              </div>
              <p class="cert-statement" style="margin-top:8px;">
                ${escapeHtml(DATA.pledgeStatement)}
              </p>
            </div>

            <div class="cert-badge-wrap">
              <div class="cert-badge-strip" aria-label="모은 배지 5장">
                ${miniBadgesHtml}
              </div>
              ${DATA.values.some((v) => v.badgeIsAi) ? '<p class="ai-credit cert-badge-ai-credit">배지 그림: 생성형 AI로 제작</p>' : ""}
            </div>

            <div class="cert-inputs">
              <div class="input-group">
                <label class="input-label" for="studentNameInput">이름</label>
                <input
                  type="text"
                  id="studentNameInput"
                  class="name-input"
                  maxlength="24"
                  placeholder="이름을 입력하세요"
                  value="${escapeHtml(state.studentName)}"
                  autocomplete="off"
                />
              </div>

              <div class="sig-wrap">
                <div class="sig-head">
                  <span class="input-label">서명</span>
                  <button type="button" class="sig-clear-btn" id="sigClearBtn">서명 지우기</button>
                </div>
                <div class="sig-canvas-box">
                  <canvas class="sig-canvas" id="sigCanvas" aria-label="손글씨 서명 입력 칸"></canvas>
                  <div class="sig-placeholder ${state.hasSignature ? "is-hidden" : ""}" id="sigPlaceholder">
                    여기에 손가락이나 마우스로 서명해 주세요
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- 바인더 중앙 링 -->
          <div class="binder-spine" aria-hidden="true">
            <span class="binder-ring"></span>
            <span class="binder-ring"></span>
            <span class="binder-ring"></span>
            <span class="binder-ring"></span>
            <span class="binder-ring"></span>
            <span class="binder-ring"></span>
          </div>

          <!-- 오른쪽 면: 가치별 약속 15개 전부 -->
          <div class="binder-page">
            <div class="cert-promises-head">
              <h3 class="cert-promises-title">나의 15가지 AI·에듀테크 약속</h3>
              <p class="cert-promises-sub">${escapeHtml(DATA.guidelineSource)}</p>
            </div>
            <div class="cert-promise-groups" aria-label="가치별 약속 15개 목록">
              ${promiseGroupsHtml}
            </div>
          </div>
        </div>

        <div class="cert-actions">
          <p class="privacy-note">
            이름·서명·진행 상황은 어디에도 저장되거나 전송되지 않습니다.
          </p>
          <div class="cert-actions-right">
            <button type="button" class="btn-secondary" id="backHomeBtn">처음으로</button>
            <button type="button" class="btn-primary" id="downloadPngBtn">PNG로 내려받기</button>
          </div>
        </div>
      </div>
    `;

    // 이름 입력 바인딩
    const nameInput = document.getElementById("studentNameInput");
    nameInput.addEventListener("input", () => {
      state.studentName = nameInput.value;
    });

    // 서명 패드 초기화
    setupSignaturePad();

    document.getElementById("backHomeBtn").addEventListener("click", () => {
      goToScreen("start");
    });

    document.getElementById("downloadPngBtn").addEventListener("click", () => {
      handleDownloadCertificatePng(todayText);
    });
  }

  // 서명 패드 설정 (Pointer Events — 터치/마우스/펜 모두 지원)
  function setupSignaturePad() {
    const canvas = document.getElementById("sigCanvas");
    const placeholder = document.getElementById("sigPlaceholder");
    const clearBtn = document.getElementById("sigClearBtn");
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    let drawing = false;
    let lastPt = null;

    function resizeCanvas() {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const prevData = state.signatureDataUrl;

      canvas.width = Math.round(rect.width * dpr);
      canvas.height = Math.round(rect.height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.lineWidth = 2.8;
      ctx.strokeStyle = "#0f2438";

      if (prevData) {
        const img = new Image();
        img.onload = () => {
          ctx.drawImage(img, 0, 0, rect.width, rect.height);
        };
        img.src = prevData;
      }
    }

    function getPos(e) {
      const rect = canvas.getBoundingClientRect();
      return {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
      };
    }

    canvas.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      canvas.setPointerCapture(e.pointerId);
      drawing = true;
      lastPt = getPos(e);
      ctx.beginPath();
      ctx.moveTo(lastPt.x, lastPt.y);
      ctx.lineTo(lastPt.x + 0.1, lastPt.y + 0.1);
      ctx.stroke();
      state.hasSignature = true;
      placeholder.classList.add("is-hidden");
    });

    canvas.addEventListener("pointermove", (e) => {
      if (!drawing || !lastPt) return;
      e.preventDefault();
      const pt = getPos(e);
      ctx.beginPath();
      ctx.moveTo(lastPt.x, lastPt.y);
      ctx.lineTo(pt.x, pt.y);
      ctx.stroke();
      lastPt = pt;
    });

    function finishStroke() {
      if (!drawing) return;
      drawing = false;
      lastPt = null;
      state.signatureDataUrl = canvas.toDataURL("image/png");
    }

    canvas.addEventListener("pointerup", finishStroke);
    canvas.addEventListener("pointercancel", finishStroke);
    canvas.addEventListener("pointerleave", finishStroke);

    clearBtn.addEventListener("click", () => {
      const rect = canvas.getBoundingClientRect();
      ctx.clearRect(0, 0, rect.width, rect.height);
      state.hasSignature = false;
      state.signatureDataUrl = "";
      placeholder.classList.remove("is-hidden");
    });

    requestAnimationFrame(resizeCanvas);
  }

  // PNG 내려받기 (1920x1200, 가로 16:10 펼친 포카 바인더형)
  async function handleDownloadCertificatePng(todayText) {
    const trimmedName = state.studentName.trim();
    if (!trimmedName) {
      showToast("이름을 먼저 입력해 주세요.");
      const inp = document.getElementById("studentNameInput");
      if (inp) inp.focus();
      return;
    }
    if (!state.hasSignature || !state.signatureDataUrl) {
      showToast("서명 칸에 서명을 남겨 주세요.");
      return;
    }

    // 웹폰트 로드 대기 (오프라인에서도 1.2초 후 바로 진행)
    if (document.fonts && document.fonts.ready) {
      await Promise.race([
        document.fonts.ready,
        new Promise((resolve) => setTimeout(resolve, 1200)),
      ]);
    }

    const W = 1920;
    const H = 1200;
    const canvas = document.createElement("canvas");
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext("2d");

    // Helper: 둥근 사각형
    function roundRect(x, y, w, h, r) {
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.arcTo(x + w, y, x + w, y + h, r);
      ctx.arcTo(x + w, y + h, x, y + h, r);
      ctx.arcTo(x, y + h, x, y, r);
      ctx.arcTo(x, y, x + w, y, r);
      ctx.closePath();
    }

    // Helper: 줄바꿈 텍스트 렌더링
    function drawWrappedText(text, x, y, maxWidth, lineHeight, maxLines) {
      const words = text.split(" ");
      let line = "";
      const lines = [];
      for (let i = 0; i < words.length; i += 1) {
        const test = line ? `${line} ${words[i]}` : words[i];
        if (ctx.measureText(test).width > maxWidth && line) {
          lines.push(line);
          line = words[i];
        } else {
          line = test;
        }
      }
      if (line) lines.push(line);
      const limited = maxLines ? lines.slice(0, maxLines) : lines;
      limited.forEach((ln, idx) => {
        ctx.fillText(ln, x, y + idx * lineHeight);
      });
      return limited.length;
    }

    // Helper: 배지 벡터 아이콘
    function drawBadgeIcon(iconKey, cx, cy, r) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.strokeStyle = "#ffffff";
      ctx.fillStyle = "#ffffff";
      ctx.lineWidth = Math.max(2.6, r * 0.12);
      ctx.lineCap = "round";
      ctx.lineJoin = "round";

      if (iconKey === "compass") {
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(r * 0.45, -r * 0.45);
        ctx.lineTo(r * 0.16, r * 0.16);
        ctx.lineTo(-r * 0.45, r * 0.45);
        ctx.lineTo(-r * 0.16, -r * 0.16);
        ctx.closePath();
        ctx.stroke();
      } else if (iconKey === "target") {
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.56, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.18, 0, Math.PI * 2);
        ctx.fill();
      } else if (iconKey === "hands") {
        ctx.beginPath();
        ctx.moveTo(0, r * 0.85);
        ctx.bezierCurveTo(-r * 1.15, r * 0.2, -r * 1.1, -r * 0.85, -r * 0.35, -r * 0.72);
        ctx.bezierCurveTo(-r * 0.1, -r * 0.68, 0, -r * 0.42, 0, -r * 0.3);
        ctx.bezierCurveTo(0, -r * 0.42, r * 0.1, -r * 0.68, r * 0.35, -r * 0.72);
        ctx.bezierCurveTo(r * 1.1, -r * 0.85, r * 1.15, r * 0.2, 0, r * 0.85);
        ctx.stroke();
      } else if (iconKey === "shield") {
        ctx.beginPath();
        ctx.moveTo(0, -r * 0.95);
        ctx.lineTo(r * 0.82, -r * 0.56);
        ctx.lineTo(r * 0.82, r * 0.04);
        ctx.bezierCurveTo(r * 0.82, r * 0.56, r * 0.45, r * 0.86, 0, r * 1.0);
        ctx.bezierCurveTo(-r * 0.45, r * 0.86, -r * 0.82, r * 0.56, -r * 0.82, r * 0.04);
        ctx.lineTo(-r * 0.82, -r * 0.56);
        ctx.closePath();
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(-r * 0.32, r * 0.04);
        ctx.lineTo(-r * 0.08, r * 0.28);
        ctx.lineTo(r * 0.38, -r * 0.24);
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.moveTo(0, -r * 0.95);
        ctx.lineTo(r * 0.95, r * 0.78);
        ctx.lineTo(-r * 0.95, r * 0.78);
        ctx.closePath();
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, -r * 0.95);
        ctx.lineTo(0, r * 0.78);
        ctx.moveTo(-r * 0.47, -r * 0.05);
        ctx.lineTo(r * 0.47, -r * 0.05);
        ctx.stroke();
      }
      ctx.restore();
    }

    // 1. 배경 (밝은 하늘빛·민트빛 파스텔 유리 오로라)
    const bgGrad = ctx.createLinearGradient(0, 0, W, H);
    bgGrad.addColorStop(0, "#eaf6ff");
    bgGrad.addColorStop(0.5, "#f3fbf8");
    bgGrad.addColorStop(1, "#f1f4ff");
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);

    const orbs = [
      { x: 260, y: 180, r: 680, color: "rgba(59, 155, 255, 0.28)" },
      { x: 1680, y: 1020, r: 720, color: "rgba(20, 200, 140, 0.26)" },
      { x: 1580, y: 160, r: 520, color: "rgba(244, 114, 182, 0.20)" },
      { x: 860, y: 540, r: 500, color: "rgba(139, 92, 246, 0.16)" },
      { x: 320, y: 1040, r: 460, color: "rgba(32, 210, 235, 0.22)" },
    ];
    orbs.forEach((o) => {
      const g = ctx.createRadialGradient(o.x, o.y, 10, o.x, o.y, o.r);
      g.addColorStop(0, o.color);
      g.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
    });

    // 2. 외부 바인더 밝은 글래스 커버
    const outerX = 64;
    const outerY = 64;
    const outerW = W - 128;
    const outerH = H - 128;
    roundRect(outerX, outerY, outerW, outerH, 42);
    const frameGrad = ctx.createLinearGradient(outerX, outerY, outerX + outerW, outerY + outerH);
    frameGrad.addColorStop(0, "rgba(255,255,255,0.72)");
    frameGrad.addColorStop(1, "rgba(255,255,255,0.48)");
    ctx.fillStyle = frameGrad;
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = "rgba(255,255,255,0.94)";
    ctx.stroke();

    // 3. 왼쪽 / 오른쪽 페이지
    const pageGap = 76;
    const pad = 34;
    const leftX = outerX + pad;
    const pageY = outerY + pad;
    const pageH = outerH - pad * 2;
    const leftW = 790;
    const rightX = leftX + leftW + pageGap;
    const rightW = outerW - pad * 2 - leftW - pageGap;

    [
      { x: leftX, w: leftW },
      { x: rightX, w: rightW },
    ].forEach((pg) => {
      roundRect(pg.x, pageY, pg.w, pageH, 28);
      ctx.fillStyle = "rgba(255, 255, 255, 0.88)";
      ctx.fill();
      ctx.lineWidth = 1.6;
      ctx.strokeStyle = "rgba(15, 48, 72, 0.12)";
      ctx.stroke();
    });

    // 4. 중앙 메탈 링 6개
    const spineCx = leftX + leftW + pageGap / 2;
    for (let i = 0; i < 6; i += 1) {
      const ry = pageY + 115 + i * ((pageH - 230) / 5);
      roundRect(spineCx - 28, ry - 13, 56, 26, 13);
      const rg = ctx.createLinearGradient(spineCx, ry - 13, spineCx, ry + 13);
      rg.addColorStop(0, "#ffffff");
      rg.addColorStop(0.5, "#aebdd0");
      rg.addColorStop(1, "#f1f5f9");
      ctx.fillStyle = rg;
      ctx.fill();
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = "rgba(100, 116, 139, 0.35)";
      ctx.stroke();
    }

    const fontFam =
      '"Pretendard Variable", "Pretendard", "Apple SD Gothic Neo", "Noto Sans KR", "Malgun Gothic", sans-serif';

    // 5. 왼쪽 면 콘텐츠
    const lx = leftX + 52;
    const lw = leftW - 104;

    // 교표 자리 또는 교표 이미지 + 학교명
    const embSize = 54;
    roundRect(lx, pageY + 38, embSize, embSize, 12);
    ctx.fillStyle = DATA.schoolEmblem ? "#ffffff" : "#e2e8f0";
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = DATA.schoolEmblem ? "rgba(15,48,72,0.14)" : "rgba(100,116,139,0.34)";
    ctx.stroke();

    if (DATA.schoolEmblem) {
      await new Promise((resolve) => {
        const embImg = new Image();
        embImg.onload = () => {
          ctx.save();
          roundRect(lx, pageY + 38, embSize, embSize, 12);
          ctx.clip();
          ctx.drawImage(embImg, lx + 4, pageY + 42, embSize - 8, embSize - 8);
          ctx.restore();
          resolve();
        };
        embImg.onerror = resolve;
        embImg.src = DATA.schoolEmblem;
      });
      if (DATA.schoolEmblemIsAi) {
        ctx.fillStyle = "#64748b";
        ctx.font = `500 12px ${fontFam}`;
        ctx.fillText("생성형 AI로 제작", lx, pageY + 96);
      }
    } else {
      ctx.fillStyle = "#475569";
      ctx.font = `700 18px ${fontFam}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("교표", lx + embSize / 2, pageY + 38 + embSize / 2);
      ctx.textAlign = "left";
      ctx.textBaseline = "top";
    }

    ctx.fillStyle = "#098f61";
    ctx.font = `700 24px ${fontFam}`;
    ctx.textBaseline = "top";
    ctx.fillText(DATA.schoolName, lx + embSize + 18, pageY + 52);

    const titleGrad = ctx.createLinearGradient(lx, pageY + 104, lx + lw, pageY + 158);
    titleGrad.addColorStop(0, "#0b3f66");
    titleGrad.addColorStop(0.55, "#0b8365");
    titleGrad.addColorStop(1, "#1565c0");
    ctx.fillStyle = titleGrad;
    ctx.font = `800 46px ${fontFam}`;
    ctx.fillText("AI·에듀테크 활용 다짐서", lx, pageY + 106);

    ctx.fillStyle = "#506b85";
    ctx.font = `600 22px ${fontFam}`;
    ctx.fillText(todayText, lx, pageY + 162);

    ctx.strokeStyle = "rgba(15,48,72,0.12)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(lx, pageY + 202);
    ctx.lineTo(lx + lw, pageY + 202);
    ctx.stroke();

    // 다짐 문구
    ctx.fillStyle = "#27425c";
    ctx.font = `500 26px ${fontFam}`;
    drawWrappedText(DATA.pledgeStatement, lx, pageY + 226, lw, 40, 3);

    // 모은 배지 5장
    const earnedCountPng = getEarnedCount();
    ctx.fillStyle = "#506b85";
    ctx.font = `700 20px ${fontFam}`;
    ctx.fillText(`모은 핵심 가치 배지 (${earnedCountPng} / 5)`, lx, pageY + 388);

    const cardGap = 14;
    const cardW = (lw - cardGap * 4) / 5;
    const cardH = Math.round(cardW * 1.32);
    const cardY = pageY + 428;

    for (let idx = 0; idx < DATA.values.length; idx += 1) {
      const val = DATA.values[idx];
      const earned = Boolean(state.earnedBadges[val.id]);
      const cx = lx + idx * (cardW + cardGap);
      roundRect(cx, cardY, cardW, cardH, 16);
      if (earned) {
        const cg = ctx.createLinearGradient(cx, cardY, cx + cardW, cardY + cardH);
        cg.addColorStop(0, val.cardGradient[0]);
        cg.addColorStop(0.55, val.cardGradient[1]);
        cg.addColorStop(1, val.cardGradient[2]);
        ctx.fillStyle = cg;
      } else {
        ctx.fillStyle = "#e2e8f0";
      }
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = earned ? "rgba(255,255,255,0.85)" : "rgba(100,116,139,0.34)";
      ctx.stroke();

      if (val.badgeImage) {
        await new Promise((resolve) => {
          const bImg = new Image();
          bImg.onload = () => {
            ctx.save();
            if (!earned) ctx.filter = "grayscale(1)";
            const imgSize = Math.min(cardW - 14, cardH - 48);
            const imgX = cx + (cardW - imgSize) / 2;
            const imgY = cardY + 12;
            ctx.drawImage(bImg, imgX, imgY, imgSize, imgSize);
            ctx.restore();
            resolve();
          };
          bImg.onerror = resolve;
          bImg.src = val.badgeImage;
        });
        ctx.fillStyle = earned ? "#ffffff" : "#475569";
        ctx.font = `800 18px ${fontFam}`;
        ctx.textAlign = "center";
        ctx.fillText(val.shortLabel, cx + cardW / 2, cardY + cardH - 30);
        ctx.textAlign = "left";
      } else {
        ctx.fillStyle = earned ? "#ffffff" : "#475569";
        ctx.font = `800 22px ${fontFam}`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(val.shortLabel, cx + cardW / 2, cardY + cardH / 2);
        ctx.textAlign = "left";
        ctx.textBaseline = "top";
      }
    }

    if (DATA.values.some((v) => v.badgeIsAi)) {
      ctx.fillStyle = "#6b7280";
      ctx.font = `500 14px ${fontFam}`;
      ctx.textAlign = "right";
      ctx.fillText("배지 그림: 생성형 AI로 제작", lx + lw, cardY + cardH + 14);
      ctx.textAlign = "left";
    }

    // 이름 칸
    const nameY = cardY + cardH + 54;
    ctx.fillStyle = "#098f61";
    ctx.font = `700 22px ${fontFam}`;
    ctx.fillText("이름", lx, nameY);

    roundRect(lx, nameY + 36, lw, 68, 16);
    ctx.fillStyle = "#ffffff";
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = "rgba(15,48,72,0.18)";
    ctx.stroke();

    ctx.fillStyle = "#0f2438";
    ctx.font = `800 32px ${fontFam}`;
    ctx.fillText(trimmedName, lx + 24, nameY + 52);

    // 서명 칸
    const sigY = nameY + 128;
    ctx.fillStyle = "#098f61";
    ctx.font = `700 22px ${fontFam}`;
    ctx.fillText("서명", lx, sigY);

    const sigBoxH = 148;
    roundRect(lx, sigY + 36, lw, sigBoxH, 16);
    ctx.fillStyle = "#f8fbff";
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = "rgba(15,52,82,0.28)";
    ctx.stroke();

    await new Promise((resolve) => {
      const sigImg = new Image();
      sigImg.onload = () => {
        ctx.drawImage(sigImg, lx + 20, sigY + 46, lw - 40, sigBoxH - 20);
        resolve();
      };
      sigImg.onerror = resolve;
      sigImg.src = state.signatureDataUrl;
    });

    // 6. 오른쪽 면: 가치별 약속 15개 전부
    const rx = rightX + 48;
    const rw = rightW - 96;

    ctx.fillStyle = "#0f2438";
    ctx.font = `800 36px ${fontFam}`;
    ctx.fillText("나의 15가지 AI·에듀테크 약속", rx, pageY + 48);

    ctx.fillStyle = "#506b85";
    ctx.font = `500 18px ${fontFam}`;
    ctx.fillText(DATA.guidelineSource, rx, pageY + 100);

    ctx.strokeStyle = "rgba(15,48,72,0.12)";
    ctx.beginPath();
    ctx.moveTo(rx, pageY + 136);
    ctx.lineTo(rx + rw, pageY + 136);
    ctx.stroke();

    const valueTextColors = {
      agency: "#1459b8",
      purpose: "#067550",
      inclusion: "#b02875",
      safety: "#c25900",
      transparency: "#5c39c4",
    };

    let curY = pageY + 158;
    const groupH = 148;
    const groupGap = 16;
    let pIndex = 0;

    DATA.values.forEach((val) => {
      const labelColor = valueTextColors[val.id] || "#1565c0";
      roundRect(rx, curY, rw, groupH, 18);
      ctx.fillStyle = "rgba(242, 248, 253, 0.9)";
      ctx.fill();
      ctx.lineWidth = 1.4;
      ctx.strokeStyle = "rgba(15, 48, 72, 0.1)";
      ctx.stroke();

      // 가치 이름
      ctx.fillStyle = labelColor;
      ctx.font = `800 24px ${fontFam}`;
      ctx.fillText(val.name, rx + 24, curY + 26);

      ctx.fillStyle = "#64748b";
      ctx.font = `600 15px ${fontFam}`;
      ctx.fillText(val.order, rx + 24, curY + 58);

      // 약속 3개
      const textX = rx + 148;
      const textW = rw - 170;
      val.promises.forEach((p, idx) => {
        pIndex += 1;
        const py = curY + 20 + idx * 40;
        const num = String(pIndex).padStart(2, "0");
        ctx.fillStyle = labelColor;
        ctx.font = `800 19px ${fontFam}`;
        ctx.fillText(num, textX, py);

        ctx.fillStyle = "#27425c";
        ctx.font = `500 20px ${fontFam}`;
        drawWrappedText(p.shortText, textX + 38, py, textW - 38, 26, 1);
      });

      curY += groupH + groupGap;
    });

    // 파일 다운로드
    const link = document.createElement("a");
    link.download = "AI_에듀테크_활용_다짐서.png";
    link.href = canvas.toDataURL("image/png");
    document.body.appendChild(link);
    link.click();
    link.remove();

    showToast("다짐서 PNG를 내려받았어요!");
  }

  // 8. 인쇄용 스티커 2종 화면 (1. 디벗 부착용 이름표 / 2. 실천 점검용 A4 시트)
  const STICKER_LABEL_COLORS = {
    agency: "#1459b8",
    purpose: "#067550",
    inclusion: "#b02875",
    safety: "#c25900",
    transparency: "#5c39c4",
  };

  function loadImageSafe(src) {
    return new Promise((resolve) => {
      if (!src) {
        resolve(null);
        return;
      }
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = src;
    });
  }

  function triggerPngDownload(canvas, filename) {
    const link = document.createElement("a");
    link.download = filename;
    link.href = canvas.toDataURL("image/png");
    document.body.appendChild(link);
    link.click();
    link.remove();
  }

  async function ensureFontsReady() {
    if (document.fonts && document.fonts.ready) {
      await Promise.race([
        document.fonts.ready,
        new Promise((resolve) => setTimeout(resolve, 1200)),
      ]);
    }
  }

  function drawRoundedRectPath(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  async function generateNametagStickerCanvas() {
    const W = 1860;
    const H = 640;
    const canvas = document.createElement("canvas");
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext("2d");

    const fontFam =
      '"Pretendard Variable", "Pretendard", "Apple SD Gothic Neo", "Noto Sans KR", "Malgun Gothic", sans-serif';

    // 바깥 흰 여백 배경
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, W, H);

    // 스티커 본체 외곽 테두리 (그라데이션)
    const pad = 22;
    const cardX = pad;
    const cardY = pad;
    const cardW = W - pad * 2;
    const cardH = H - pad * 2;

    drawRoundedRectPath(ctx, cardX, cardY, cardW, cardH, 38);
    ctx.fillStyle = "#f4f7fb";
    ctx.fill();
    const borderGrad = ctx.createLinearGradient(cardX, cardY, cardX + cardW, cardY + cardH);
    borderGrad.addColorStop(0, "#1570d6");
    borderGrad.addColorStop(0.5, "#098f61");
    borderGrad.addColorStop(1, "#2B8BFF");
    ctx.lineWidth = 8;
    ctx.strokeStyle = borderGrad;
    ctx.stroke();

    // 안쪽 밝은 흰 상단 띠
    drawRoundedRectPath(ctx, cardX + 22, cardY + 22, cardW - 44, 152, 24);
    ctx.fillStyle = "#ffffff";
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = "rgba(15, 48, 72, 0.1)";
    ctx.stroke();

    // 교표 이미지
    const embImg = await loadImageSafe(DATA.schoolEmblem);
    const embX = cardX + 52;
    const embY = cardY + 52;
    const embS = 92;
    if (embImg) {
      ctx.drawImage(embImg, embX, embY, embS, embS);
    } else {
      drawRoundedRectPath(ctx, embX, embY, embS, embS, 16);
      ctx.fillStyle = "#e2e8f0";
      ctx.fill();
      ctx.fillStyle = "#475569";
      ctx.font = `700 24px ${fontFam}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("교표", embX + embS / 2, embY + embS / 2);
      ctx.textAlign = "left";
    }

    // 학교명 & 약속 이름
    ctx.textBaseline = "top";
    ctx.fillStyle = "#098f61";
    ctx.font = `800 30px ${fontFam}`;
    ctx.fillText(DATA.schoolName, embX + embS + 24, cardY + 54);

    ctx.fillStyle = "#0f2438";
    ctx.font = `800 44px ${fontFam}`;
    ctx.fillText(DATA.appTitle, embX + embS + 24, cardY + 94);

    // 손으로 쓸 빈칸 (__학년 __반 __번 이름______)
    ctx.textAlign = "right";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#1f3a54";
    ctx.font = `700 36px ${fontFam}`;
    const blankText = "___학년  ___반  ___번   이름 ______________";
    ctx.fillText(blankText, cardX + cardW - 56, cardY + 98);
    ctx.textAlign = "left";

    // 아래 줄: 배지 5개 + 가치 이름
    const badgeImgs = await Promise.all(DATA.values.map((v) => loadImageSafe(v.badgeImage)));
    const rowX = cardX + 46;
    const rowW = cardW - 92;
    const gap = 28;
    const cellW = (rowW - gap * 4) / 5;
    const rowY = cardY + 196;
    const cellH = cardH - 252;

    DATA.values.forEach((val, i) => {
      const cx = rowX + i * (cellW + gap);
      drawRoundedRectPath(ctx, cx, rowY, cellW, cellH, 24);
      ctx.fillStyle = "#e8edf3";
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = "rgba(15, 48, 72, 0.08)";
      ctx.stroke();

      const img = badgeImgs[i];
      const imgSize = Math.min(cellW - 44, cellH - 86);
      const imgX = cx + (cellW - imgSize) / 2;
      const imgY = rowY + 16;
      if (img) {
        ctx.drawImage(img, imgX, imgY, imgSize, imgSize);
      }

      ctx.fillStyle = STICKER_LABEL_COLORS[val.id] || "#0f2438";
      ctx.font = `800 36px ${fontFam}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(val.name, cx + cellW / 2, rowY + cellH - 36);
      ctx.textAlign = "left";
    });

    // AI 제작 표기
    ctx.fillStyle = "#6b7280";
    ctx.font = `500 18px ${fontFam}`;
    ctx.textAlign = "right";
    ctx.textBaseline = "bottom";
    ctx.fillText("배지 그림: 생성형 AI로 제작", cardX + cardW - 46, cardY + cardH - 18);
    ctx.textAlign = "left";

    return canvas;
  }

  async function generateCheckSheetCanvas() {
    // A4 세로 비율 (210 : 297)
    const W = 1488;
    const H = 2105;
    const canvas = document.createElement("canvas");
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext("2d");

    const fontFam =
      '"Pretendard Variable", "Pretendard", "Apple SD Gothic Neo", "Noto Sans KR", "Malgun Gothic", sans-serif';

    // 흰 칼선이 잘 보이도록 연한 회색 배경
    ctx.fillStyle = "#E5E7EB";
    ctx.fillRect(0, 0, W, H);

    const badgeImgs = await Promise.all(DATA.values.map((v) => loadImageSafe(v.badgeImage)));

    const cols = 5;
    const rows = 6;
    const padX = 64;
    const padTop = 76;
    const padBottom = 110;
    const gapX = 24;
    const gapY = 30;
    const areaW = W - padX * 2;
    const areaH = H - padTop - padBottom;
    const cellW = (areaW - gapX * (cols - 1)) / cols;
    const cellH = (areaH - gapY * (rows - 1)) / rows;
    const imgSize = Math.min(cellW, cellH);

    for (let r = 0; r < rows; r += 1) {
      for (let c = 0; c < cols; c += 1) {
        const img = badgeImgs[c];
        if (!img) continue;
        const x = padX + c * (cellW + gapX) + (cellW - imgSize) / 2;
        const y = padTop + r * (cellH + gapY) + (cellH - imgSize) / 2;
        ctx.drawImage(img, x, y, imgSize, imgSize);
      }
    }

    // 시트 맨 아래 AI 제작 표기
    ctx.fillStyle = "#4b5563";
    ctx.font = `500 24px ${fontFam}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("배지 그림: 생성형 AI로 제작", W / 2, H - 56);
    ctx.textAlign = "left";

    return canvas;
  }

  async function handleDownloadStickersPng() {
    showToast("스티커 PNG 2종을 만들고 있어요...");
    await ensureFontsReady();

    const nametagCanvas = await generateNametagStickerCanvas();
    triggerPngDownload(nametagCanvas, "디벗_부착용_이름표_스티커.png");

    await new Promise((resolve) => setTimeout(resolve, 380));

    const sheetCanvas = await generateCheckSheetCanvas();
    triggerPngDownload(sheetCanvas, "실천_점검용_스티커_A4.png");

    showToast("스티커 PNG 2종을 내려받았어요!");
  }

  function renderStickersScreen() {
    applyValueAccent(null);

    const nametagBadgesHtml = DATA.values
      .map((val) => {
        const labelColor = STICKER_LABEL_COLORS[val.id] || "#0f2438";
        return `
          <div class="nametag-badge-cell">
            <img src="${escapeHtml(val.badgeImage)}" alt="${escapeHtml(val.name)} 배지" />
            <span class="nametag-badge-label" style="color:${labelColor};">${escapeHtml(val.name)}</span>
          </div>
        `;
      })
      .join("");

    const sheetItems = [];
    for (let r = 0; r < 6; r += 1) {
      DATA.values.forEach((val) => {
        sheetItems.push(
          `<div class="sheet-badge-cell"><img src="${escapeHtml(val.badgeImage)}" alt="${escapeHtml(val.name)} 배지" /></div>`
        );
      });
    }

    screenHost.innerHTML = `
      <div class="screen glass-panel stickers-screen">
        <div class="stickers-head">
          <div>
            <p class="value-kicker">인쇄용 스티커 2종 · A4 규격</p>
            <h2 class="value-title">디벗 이름표 &amp; 실천 점검용 배지 시트</h2>
          </div>
          <div class="stickers-head-actions">
            <button type="button" class="btn-secondary" id="stickerBackBtn">처음으로</button>
            <button type="button" class="btn-secondary" id="stickerPngBtn">PNG로 저장</button>
            <button type="button" class="btn-primary" id="stickerPrintBtn">인쇄</button>
          </div>
        </div>

        <div class="stickers-workspace" id="stickersPrintArea">
          <!-- 1. 디벗 부착용 이름표 -->
          <section class="sticker-preview-col sticker-print-page" aria-label="디벗 부착용 이름표">
            <p class="sticker-section-label screen-only-label">1. 디벗 부착용 이름표 (가로형)</p>
            <div class="nametag-sticker-card">
              <div class="nametag-top-row">
                <div class="nametag-brand">
                  ${DATA.schoolEmblem ? `<img class="nametag-emblem" src="${escapeHtml(DATA.schoolEmblem)}" alt="${escapeHtml(DATA.schoolName)} 교표" />` : `<span class="nametag-emblem-placeholder">교표</span>`}
                  <div class="nametag-titles">
                    <span class="nametag-school">${escapeHtml(DATA.schoolName)}</span>
                    <span class="nametag-app-title">${escapeHtml(DATA.appTitle)}</span>
                  </div>
                </div>
                <div class="nametag-blank">___학년&nbsp;&nbsp;___반&nbsp;&nbsp;___번&nbsp;&nbsp;&nbsp;이름 ______________</div>
              </div>
              <div class="nametag-badges-row">
                ${nametagBadgesHtml}
              </div>
              <p class="nametag-ai-credit">배지 그림: 생성형 AI로 제작</p>
            </div>
          </section>

          <!-- 2. 실천 점검용 스티커 A4 시트 -->
          <section class="sticker-preview-col sticker-print-page sticker-sheet-page" aria-label="실천 점검용 스티커 A4 시트">
            <p class="sticker-section-label screen-only-label">2. 실천 점검용 스티커 (A4 한 장 반복)</p>
            <div class="check-sheet-a4">
              <div class="check-sheet-grid">
                ${sheetItems.join("")}
              </div>
              <p class="check-sheet-ai-credit">배지 그림: 생성형 AI로 제작</p>
            </div>
          </section>
        </div>
      </div>
    `;

    document.getElementById("stickerBackBtn").addEventListener("click", () => {
      goToScreen("start");
    });

    document.getElementById("stickerPrintBtn").addEventListener("click", () => {
      window.print();
    });

    document.getElementById("stickerPngBtn").addEventListener("click", () => {
      handleDownloadStickersPng();
    });
  }

  // 배지 상세 모달 열기/닫기
  function openBadgeModal(idx) {
    const val = DATA.values[idx];
    if (!val) return;
    state.modalValueIndex = idx;
    badgeModalCardSlot.innerHTML = buildHoloCardMarkup(val, false);
    const shell = badgeModalCardSlot.querySelector(".holo-card-shell");
    bindCardTilt(shell);

    badgeModalKicker.textContent = `${val.order} · ${val.english} · 획득 완료`;
    badgeModalTitle.textContent = val.name;
    badgeModalDesc.textContent = val.originalText;
    badgeModal.classList.remove("is-hidden");
  }

  function closeBadgeModal() {
    state.modalValueIndex = null;
    badgeModal.classList.add("is-hidden");
    badgeModalCardSlot.innerHTML = "";
  }

  // 화면 전환
  function goToScreen(screen, valueIdx) {
    clearComicTimer();
    if (typeof valueIdx === "number" && valueIdx >= 0 && valueIdx < DATA.values.length) {
      state.valueIndex = valueIdx;
    }
    state.screen = screen;
    closeBadgeModal();
    render();
  }

  function render() {
    document.body.dataset.screen = state.screen;
    renderTopBar();
    switch (state.screen) {
      case "start":
        renderStartScreen();
        break;
      case "comic":
        renderComicScreen();
        break;
      case "explain":
        renderExplainScreen();
        break;
      case "mission":
        renderMissionScreen();
        break;
      case "promise":
        renderPromiseScreen();
        break;
      case "badge":
        renderBadgeScreen();
        break;
      case "certificate":
        renderCertificateScreen();
        break;
      case "stickers":
        renderStickersScreen();
        break;
      case "comicGallery":
        renderComicGalleryScreen();
        break;
      case "comicGalleryPlay":
        renderComicScreen({ galleryMode: true });
        break;
      default:
        renderStartScreen();
    }
  }

  // 공통 이벤트 연결
  brandHomeBtn.addEventListener("click", () => goToScreen("start"));
  topCertBtn.addEventListener("click", () => {
    if (getEarnedCount() === DATA.values.length) {
      goToScreen("certificate");
    }
  });
  badgeModalClose.addEventListener("click", closeBadgeModal);
  badgeModal.addEventListener("click", (e) => {
    if (e.target === badgeModal) closeBadgeModal();
  });
  badgeModalJumpBtn.addEventListener("click", () => {
    const idx = state.modalValueIndex;
    closeBadgeModal();
    if (typeof idx === "number") {
      goToScreen("explain", idx);
    }
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !badgeModal.classList.contains("is-hidden")) {
      closeBadgeModal();
    }
  });

  // 앱 시작
  render();
})();
