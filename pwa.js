/* 앱 설치 버튼과 오프라인 안내. sw.js 와 함께 쓴다 (naver_land · sejong_price 같은 파일).
 * 설치 창을 띄울 수 있는 브라우저(PC·안드로이드의 Chrome, Edge)는 바로 띄우고, 나머지는 설치 방법을 보여준다. */
(() => {
  "use strict";
  const buttons = [...document.querySelectorAll("[data-install]")];
  const installed = matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
  let deferred = null;
  const show = (on) => buttons.forEach((b) => { b.hidden = !on; });
  show(!installed);

  function guide() {
    const ua = navigator.userAgent;
    const ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
    if (/KAKAOTALK|NAVER\(|Line\/|Instagram|FBAN|FBAV/i.test(ua))
      return `지금 화면은 다른 앱 안에서 열려 있어 설치할 수 없습니다. 메뉴에서 ${ios ? "Safari로" : "다른 브라우저로"} 열기를 고른 뒤 다시 눌러 주세요.`;
    if (ios) return "Safari 의 공유 버튼(네모에서 위로 나가는 화살표)을 누르고 '홈 화면에 추가'를 고르세요.";
    if (/Android/.test(ua)) return "브라우저 메뉴에서 '앱 설치' 또는 '홈 화면에 추가'를 고르세요. 이미 설치했다면 앱 목록에서 여세요.";
    return "Chrome 이나 Edge 의 주소창 오른쪽에 있는 설치 아이콘을 누르세요. 이미 설치했다면 시작 메뉴의 앱 목록에서 여세요.";
  }
  function showGuide() {
    const text = guide();
    const dlg = document.createElement("dialog");
    if (typeof dlg.showModal !== "function") { window.alert(text); return; }
    dlg.className = "dlg";
    dlg.innerHTML = '<form method="dialog"><h2>앱 설치</h2><p></p><div class="dlg-btns"><button class="primary small-btn" type="submit">확인</button></div></form>';
    dlg.querySelector("p").textContent = text;
    dlg.addEventListener("close", () => dlg.remove());
    document.body.append(dlg);
    dlg.showModal();
  }
  window.addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); deferred = e; show(true); });
  window.addEventListener("appinstalled", () => { deferred = null; show(false); });
  buttons.forEach((b) => b.addEventListener("click", async () => {
    if (!deferred) { showGuide(); return; }
    const p = deferred;
    deferred = null;          // 설치 창은 한 번만 쓸 수 있다
    p.prompt();
    await p.userChoice.catch(() => null);
  }));

  if (!("serviceWorker" in navigator) || !window.isSecureContext) return;
  navigator.serviceWorker.addEventListener("message", (e) => {
    if (e.data !== "offline-data" || document.querySelector(".offline")) return;
    const p = document.createElement("p");
    p.className = "offline";
    p.setAttribute("role", "status");
    p.textContent = "인터넷에 연결되지 않아 마지막으로 받은 자료를 보여줍니다. 기준일을 확인하세요.";
    document.body.prepend(p);
  });
  navigator.serviceWorker.startMessages();
  navigator.serviceWorker.register("sw.js").catch(() => { /* 설치·오프라인만 안 될 뿐 화면은 그대로 쓴다 */ });
})();
