// All the movement on the page. Everything still works with animations turned off.
{
  const $ = (id) => document.getElementById(id);
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hero = $("hero"), top = document.querySelector(".top"), make = $("make");
  const clamp = (n) => Math.min(1, Math.max(0, n)), part = (p, a, b) => clamp((p - a) / (b - a));

  // Things that rise into view
  const seen = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); seen.unobserve(e.target); } }), { threshold: 0.15 });
  const watch = () => document.querySelectorAll(".rise,.item,.word").forEach((el) => {
    if (el.classList.contains("item")) el.style.setProperty("--n", [...el.parentNode.children].indexOf(el) % 3);
    seen.observe(el);
  });
  document.addEventListener("listed", watch); watch();

  const steps = [...document.querySelectorAll("#steps li")]; let step = -1;
  // Walk past, look back, come at night, and count again
  function scene(p) {
    const w = part(p, 0, 0.24), nt = part(p, 0.44, 0.5), k = p < 0.2 ? 0 : p < 0.44 ? 1 : p < 0.72 ? 2 : 3; [0, 1, 2, 3].forEach((i) => ($("s" + i).style.opacity = i === k ? 1 : 0)); $("ng").style.opacity = nt * 0.62; $("sg").textContent = nt > 0.5 ? "CLOSED" : "OPEN TILL NINE";
    let x, back = true; if (p < 0.24) { x = -90 + w * 560; back = false; } else if (p < 0.44) x = 470 - part(p, 0.26, 0.4) * 120; else if (p < 0.72) x = 350 + Math.sin(p * 26) * 110; else x = 350 - part(p, 0.72, 0.78) * 190;
    const face = p < 0.24 || p > 0.86, st = p < 0.24 ? Math.abs(Math.sin(p * 90)) * 10 : 0; $("wk").setAttribute("transform", `translate(${x} ${594 - st}) scale(.8)`); $("fc").style.opacity = face ? 1 : 0; $("hr").style.opacity = face ? 0 : 1;
    $("tr").style.opacity = nt * 0.4; const tx = x + Math.sin(p * 40) * 60; $("tr").setAttribute("d", `M${x + 40} 470L${tx - 110} 160A120 120 0 0 1 ${tx + 150} 160Z`); const e = part(p, 0.78, 0.88); $("ex").style.opacity = p > 0.77 ? 1 : 0; $("ex").setAttribute("transform", `translate(${700 - e * 280} 596)`);
  }
  const AT = [0, 0.25, 0.5, 0.77]; // where each step starts, from 0 to 1
  function play(p) {
    scene(p);
    const n = AT.filter((a) => p >= a).length - 1;
    if (n !== step) { step = n; steps.forEach((s, i) => s.classList.toggle("on", i === n)); make.dataset.step = n; }
  }
  function scrolled() {
    if (!still) hero.style.setProperty("--p", clamp(scrollY / (hero.offsetHeight - innerHeight > 9 ? hero.offsetHeight - innerHeight : innerHeight)).toFixed(3));
    top.classList.toggle("solid", scrollY > hero.offsetHeight - 80);
    const r = make.getBoundingClientRect(); play(clamp(-r.top / (r.height - innerHeight)));
  }
  addEventListener("scroll", scrolled, { passive: true }); addEventListener("resize", scrolled); scrolled();

  // Small things follow the pointer a little
  if (!still) hero.addEventListener("pointermove", (e) => {
    hero.style.setProperty("--mx", (e.clientX / innerWidth - 0.5).toFixed(3));
    hero.style.setProperty("--my", (e.clientY / innerHeight - 0.5).toFixed(3));
  });

  // The product flies to the order
  document.addEventListener("added", ({ detail: img }) => {
    const open = $("open");
    open.classList.remove("bump"); void open.offsetWidth; open.classList.add("bump");
    if (still || !img) return;
    const a = img.getBoundingClientRect(), b = open.getBoundingClientRect(), f = img.cloneNode();
    f.className = "fly"; f.removeAttribute("loading");
    f.style.cssText = `left:${a.left}px;top:${a.top}px;width:${a.width}px;height:${a.height}px`;
    document.body.append(f);
    const dx = b.left + b.width / 2 - a.left - a.width / 2, dy = b.top + b.height / 2 - a.top - a.height / 2;
    f.animate([{ transform: "none" }, { transform: `translate(${dx * 0.5}px,${dy * 0.5 - 120}px) rotate(180deg) scale(.7)`, offset: 0.5 }, { transform: `translate(${dx}px,${dy}px) rotate(360deg) scale(.1)`, opacity: 0.4 }], { duration: 750, easing: "ease-in-out" }).onfinish = () => f.remove();
  });
}
