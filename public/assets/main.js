// reveal on scroll
const io = new IntersectionObserver((entries)=>{
  entries.forEach(e=>{ if(e.isIntersecting){ e.target.classList.add('visible'); io.unobserve(e.target); } });
},{threshold:.15});
document.querySelectorAll('.reveal').forEach(el=>io.observe(el));

// active nav underline
const here = location.pathname.replace(/\/$/,'') || '/';
document.querySelectorAll('nav a').forEach(a=>{
  if(a.getAttribute('href') === here) a.style.textDecoration='underline';
});

// mood slider
const range = document.getElementById('moodRange');
const face = document.getElementById('moodFace');
if(range && face){
  const faces = ['😭','😢','🙁','😐','🙂','😊','😄','🤩','🧠✨'];
  const update = (v)=>{
    const idx = Math.min(faces.length-1, Math.max(0, Math.round(v/12)));
    face.textContent = faces[idx];
    face.style.transform = 'scale(' + (0.9 + v/200) + ') rotate(' + (v-50)/25 + 'deg)';
  };
  range.addEventListener('input', e=> update(+e.target.value));
  update(+range.value||50);
}
