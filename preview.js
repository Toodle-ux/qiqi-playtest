"use strict";

const scenes = {
  carry: ["黄色玄凤低头叼起 Windows 桌面上的知乎图标", "我的知乎图标，被它看上了。"],
  pet: ["鼠标轻抚栖栖的头冠，它转过脸回应", "摸摸头，它就把脸凑过来了。"],
  window: ["栖栖从桌面小窗飞回来，嘴里衔着一片秋叶", "出门一趟，给我带回了一片秋叶。"]
};

const picture = document.querySelector("#scene");
const motion = document.querySelector("#motion");
const caption = document.querySelector("#caption");
const switches = document.querySelector(".switches");
const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
let playing = !preference.matches;
let selected = "carry";

function renderScene() {
  picture.src = "./assets/" + selected + (playing ? ".gif" : ".webp");
  picture.alt = scenes[selected][0];
  caption.textContent = scenes[selected][1];
  motion.textContent = playing ? "停止动图" : "播放动图";
  for (const button of switches.querySelectorAll("button")) {
    button.setAttribute("aria-pressed", String(button.dataset.scene === selected));
  }
}

switches.addEventListener("click", event => {
  const button = event.target.closest("button[data-scene]");
  if (!button || button.dataset.scene === selected) return;
  selected = button.dataset.scene;
  renderScene();
});
motion.addEventListener("click", () => {
  playing = !playing;
  renderScene();
});
preference.addEventListener("change", event => {
  playing = !event.matches;
  renderScene();
});
motion.hidden = false;
switches.hidden = false;
renderScene();

const download = document.querySelector("#download");
const availability = document.querySelector("#availability");
async function enableDownload() {
  if (!window.QIQI_AUTH_ORIGIN) return;
  try {
    const base = new URL(window.QIQI_AUTH_ORIGIN);
    if (base.protocol !== "https:" || base.search || base.hash || base.username || base.password) return;
    if (!base.pathname.endsWith("/")) base.pathname += "/";
    const status = await fetch(new URL("status", base), {
      credentials: "omit", referrerPolicy: "no-referrer", cache: "no-store",
      signal: AbortSignal.timeout(8000)
    });
    if (!status.ok) throw new Error("unavailable");
    if ((await status.json()).ready !== true) return;
    download.textContent = "用知乎登录并下载";
    download.removeAttribute("aria-disabled");
    download.href = new URL("login", base).href;
    download.referrerPolicy = "no-referrer";
    availability.hidden = true;
  } catch {
    availability.textContent = "暂时连不上下载服务，可以稍后刷新重试。";
  }
}
enableDownload();
