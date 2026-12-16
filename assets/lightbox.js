/* Photo viewer: tap or click any photo to see the whole picture. No external requests. */
(function(){
  var pics=[].slice.call(document.querySelectorAll('img')).filter(function(i){return !/\.svg($|\?)/i.test(i.getAttribute('src')||'')&&!i.closest('header,footer,a,.lb')});
  if(!pics.length)return;
  var css='.lb-pic{cursor:zoom-in}.lb-pic:focus-visible{outline:2px solid #E8A33D;outline-offset:2px}'+
  '.lb{position:fixed;inset:0;z-index:1000;background:rgba(11,14,17,.96);display:none;align-items:center;justify-content:center;touch-action:pan-y pinch-zoom}'+
  '.lb.on{display:flex}.lb img{max-width:calc(100vw - 32px);max-height:calc(100vh - 96px);max-height:calc(100dvh - 96px);object-fit:contain;border-radius:4px;cursor:zoom-out;user-select:none;-webkit-user-select:none}'+
  '.lb button{position:absolute;background:rgba(24,29,36,.85);color:#EDEFF2;border:1px solid #2A323C;border-radius:4px;width:44px;height:44px;font:500 22px/1 system-ui,sans-serif;cursor:pointer;display:flex;align-items:center;justify-content:center;padding:0}'+
  '.lb button:hover{border-color:#E8A33D;color:#E8A33D}.lb button:focus-visible{outline:2px solid #E8A33D;outline-offset:2px}'+
  '.lb-x{top:12px;right:12px}.lb-p{left:12px;top:50%;transform:translateY(-50%)}.lb-n{right:12px;top:50%;transform:translateY(-50%)}'+
  '.lb-c{position:absolute;bottom:14px;left:16px;right:16px;text-align:center;font:12px/16px "IBM Plex Mono",ui-monospace,monospace;color:#8A94A3}'+
  '@media (max-width:600px){.lb-p,.lb-n{top:auto;bottom:40px;transform:none}}';
  var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
  var lb=document.createElement('div');lb.className='lb';lb.setAttribute('role','dialog');lb.setAttribute('aria-modal','true');lb.setAttribute('aria-label','Photo viewer');
  lb.innerHTML='<img alt=""><button class="lb-x" type="button" aria-label="Close">&#x2715;</button><button class="lb-p" type="button" aria-label="Previous photo">&#x2039;</button><button class="lb-n" type="button" aria-label="Next photo">&#x203A;</button><div class="lb-c" aria-live="polite"></div>';
  document.body.appendChild(lb);
  var big=lb.querySelector('img'),cap=lb.querySelector('.lb-c'),prev=lb.querySelector('.lb-p'),next=lb.querySelector('.lb-n'),x=lb.querySelector('.lb-x');
  var cur=0,back=null,ov='';
  if(pics.length<2){prev.style.display='none';next.style.display='none'}
  function show(i){cur=(i+pics.length)%pics.length;var p=pics[cur];big.src=p.currentSrc||p.src;big.alt=p.alt||'';
    cap.textContent=(p.alt||'')+(pics.length>1?'  ·  '+(cur+1)+' of '+pics.length:'')}
  function open(i){back=document.activeElement;show(i);ov=document.documentElement.style.overflow;document.documentElement.style.overflow='hidden';lb.classList.add('on');x.focus()}
  function close(){lb.classList.remove('on');big.removeAttribute('src');document.documentElement.style.overflow=ov;if(back&&back.focus)back.focus()}
  pics.forEach(function(p,i){p.classList.add('lb-pic');p.setAttribute('tabindex','0');p.setAttribute('role','button');
    p.setAttribute('aria-label','Open photo'+(p.alt?': '+p.alt:''));
    p.addEventListener('click',function(e){e.preventDefault();open(i)});
    p.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();open(i)}})});
  x.addEventListener('click',close);
  prev.addEventListener('click',function(e){e.stopPropagation();show(cur-1)});
  next.addEventListener('click',function(e){e.stopPropagation();show(cur+1)});
  lb.addEventListener('click',function(e){if(e.target===lb||e.target===big)close()});
  document.addEventListener('keydown',function(e){if(!lb.classList.contains('on'))return;
    if(e.key==='Escape')close();else if(e.key==='ArrowLeft')show(cur-1);else if(e.key==='ArrowRight')show(cur+1);
    else if(e.key==='Tab'){var f=[].filter.call(lb.querySelectorAll('button'),function(b){return b.offsetParent!==null});var a=f.indexOf(document.activeElement);
      e.preventDefault();f[(a+(e.shiftKey?-1:1)+f.length)%f.length].focus()}});
  var sx=null,sy=0;
  lb.addEventListener('touchstart',function(e){if(e.touches.length===1){sx=e.touches[0].clientX;sy=e.touches[0].clientY}else sx=null},{passive:true});
  lb.addEventListener('touchend',function(e){if(sx===null||pics.length<2)return;var t=e.changedTouches[0],dx=t.clientX-sx,dy=t.clientY-sy;sx=null;
    if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*1.5){e.preventDefault();show(cur+(dx<0?1:-1))}});
})();
