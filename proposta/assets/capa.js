(() => {
"use strict";
const reduz = matchMedia("(prefers-reduced-motion: reduce)").matches;
const mouse = matchMedia("(hover: hover) and (pointer: fine)").matches;
const tilt = document.querySelector(".vitoria-tilt");
const poses = [...document.querySelectorAll("[data-pose-img]")];
let volta;

/* troca de pose: comemorando ao passar em "Quero este site", volta para apresentando depois */
function pose(nome) {
  poses.forEach(p => p.classList.toggle("on", p.dataset.poseImg === nome));
}
document.querySelectorAll("[data-pose]").forEach(b => {
  const entra = () => { clearTimeout(volta); pose(b.dataset.pose); };
  const sai = () => { clearTimeout(volta); volta = setTimeout(() => pose("apresentando"), 1300); };
  b.addEventListener("mouseenter", entra); b.addEventListener("focus", entra);
  b.addEventListener("mouseleave", sai); b.addEventListener("blur", sai);
  b.addEventListener("click", () => { pose(b.dataset.pose); clearTimeout(volta); volta = setTimeout(() => pose("apresentando"), 3600); });
});

/* Vitória inclina na direção do cursor (rotateY ±9°, rotateX ±6°) */
if (tilt && mouse && !reduz) {
  addEventListener("pointermove", e => {
    const x = e.clientX / innerWidth - .5, y = e.clientY / innerHeight - .5;
    tilt.style.transform = `rotateY(${(x * 18).toFixed(2)}deg) rotateX(${(-y * 12).toFixed(2)}deg)`;
  }, { passive: true });
}
})();
