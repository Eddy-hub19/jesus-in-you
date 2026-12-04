(function(){
  // Иллюстрации-заглушки: если файла нет, убираем <img>, если есть, показываем
  document.querySelectorAll('img[data-art]').forEach(function(img){
    function ok(){img.classList.add('ok')}
    function bad(){img.remove()}
    if(img.complete){img.naturalWidth?ok():bad()}
    else{img.addEventListener('load',ok);img.addEventListener('error',bad)}
  });

  // Раскрытие историй (на странице их может быть до трёх)
  document.querySelectorAll('.story__card').forEach(function(card){
    var full=card.querySelector('[data-full]'),
        prev=card.querySelector('[data-prev]'),
        btnT=card.querySelector('[data-btn-t]'),
        more=card.querySelector('.more'),
        toggles=card.querySelectorAll('[data-toggle]');
    if(!full||!prev)return;
    function set(open){
      full.classList.toggle('is-closed',!open);
      prev.classList.toggle('is-closed',open);
      if(btnT)btnT.textContent=open?'Свернуть историю':'Развернуть историю';
      toggles.forEach(function(b){b.setAttribute('aria-expanded',open)});
      if(more)more.setAttribute('aria-label',open?'Свернуть':'Читать дальше');
    }
    toggles.forEach(function(b){b.addEventListener('click',function(){
      var open=full.classList.contains('is-closed');
      set(open);
      // при сворачивании возвращаем карточку в поле зрения, чтобы страница не «прыгала»
      if(!open){
        var top=card.getBoundingClientRect().top;
        if(top<0){card.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'})}
      }
    })});
  });

  // Появление при прокрутке
  var els=document.querySelectorAll('.reveal');
  if('IntersectionObserver' in window){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.12});
    els.forEach(function(el,i){el.style.transitionDelay=(i%4)*60+'ms';io.observe(el)});
  } else { els.forEach(function(el){el.classList.add('in')}) }

  // Диалог с полным текстом публикации
  document.querySelectorAll('[data-open]').forEach(function(b){
    b.addEventListener('click',function(){
      var d=document.getElementById(b.getAttribute('data-open'));
      if(d&&d.showModal){d.showModal()}
    });
  });
  document.querySelectorAll('dialog.modal').forEach(function(d){
    d.addEventListener('click',function(e){if(e.target===d||e.target.hasAttribute('data-close'))d.close()});
  });


  // Текст «как книга»: абзацы проявляются по мере чтения, цитаты выезжают сбоку, линия цитаты прорисовывается
  var calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
  function balanced(h){var st=[],re=/<(\/?)([a-z0-9]+)[^>]*>/gi,m;while((m=re.exec(h))){var n=m[2].toLowerCase();if(m[1]){if(st.pop()!==n)return false}else if(!/^(br|img|hr)$/.test(n))st.push(n)}return !st.length}
  var paras=[];
  document.querySelectorAll('.article .post__text--full').forEach(function(t){
    t.classList.add('split');
    if(calm)return;
    var parts=t.innerHTML.split(/\n{2,}/).filter(function(x){return x.trim()});
    if(parts.length>1&&parts.every(balanced)){
      t.innerHTML='';
      parts.forEach(function(h){
        var d=document.createElement('div');
        d.className='para'+(/^\s*<blockquote/i.test(h)?' para--q':'');
        d.innerHTML=h.trim();t.appendChild(d);paras.push(d);
      });
    }else{t.classList.add('para');paras.push(t)}
  });
  if(!calm)document.querySelectorAll('.prose>p,.prose>blockquote').forEach(function(e){
    e.classList.add('para');if(e.tagName==='BLOCKQUOTE')e.classList.add('para--q');paras.push(e);
  });
  if(paras.length){
    if('IntersectionObserver' in window){
      var po=new IntersectionObserver(function(es){
        var k=0;
        es.forEach(function(e){if(e.isIntersecting){e.target.style.transitionDelay=Math.min(k++,4)*80+'ms';e.target.classList.add('in');po.unobserve(e.target)}});
      },{threshold:.12,rootMargin:'0px 0px -6% 0px'});
      paras.forEach(function(e){po.observe(e)});
    }else{paras.forEach(function(e){e.classList.add('in')})}
  }

  // Живые мелочи: только мышь/трекпад и без «уменьшить движение»
  if(matchMedia('(hover: hover) and (pointer: fine)').matches&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
    // кнопки слегка тянутся к курсору
    document.querySelectorAll('.hero__cta .btn--accent,.header .btn--dark').forEach(function(b){
      b.addEventListener('pointermove',function(e){
        var r=b.getBoundingClientRect(),cl=function(v,m){return Math.max(-m,Math.min(m,v))};
        b.style.translate=cl((e.clientX-r.left-r.width/2)*.18,8)+'px '+cl((e.clientY-r.top-r.height/2)*.25,6)+'px';
      });
      b.addEventListener('pointerleave',function(){b.style.translate=''});
    });
    // 3D-наклон карточек
    document.querySelectorAll('.card').forEach(function(c){
      c.addEventListener('pointerenter',function(){c.style.transitionDelay='0ms'});
      c.addEventListener('pointermove',function(e){
        var r=c.getBoundingClientRect(),nx=(e.clientX-r.left)/r.width*2-1,ny=(e.clientY-r.top)/r.height*2-1;
        c.style.rotate=(-ny)+' '+nx+' 0 '+(5*Math.min(1,Math.hypot(nx,ny)))+'deg';
      });
      c.addEventListener('pointerleave',function(){c.style.rotate=''});
    });
    // иллюстрация на первом экране наклоняется за курсором
    var hero=document.querySelector('.hero'),tilt=document.querySelector('.hero__tilt');
    if(hero&&tilt){
      hero.addEventListener('pointermove',function(e){
        var r=hero.getBoundingClientRect(),nx=(e.clientX-r.left)/r.width*2-1,ny=(e.clientY-r.top)/r.height*2-1;
        tilt.style.transform='perspective(900px) rotateY('+(nx*6)+'deg) rotateX('+(-ny*5)+'deg)';
      });
      hero.addEventListener('pointerleave',function(){tilt.style.transform=''});
    }
  }

  // Фото «Служения»: если файл не загрузился, плитка исчезает; не осталось фото, текст занимает всё место
  var gal=document.querySelector('.ministry__gallery');
  if(gal){
    var drop=function(img){
      var t=img.closest('.mtile');if(t)t.remove();
      if(!gal.querySelector('.mtile')){
        var box=gal.closest('.ministry__gal');if(box)box.remove();
        var card=document.querySelector('.ministry__card');if(card)card.classList.add('ministry__card--solo');
      }
    };
    gal.querySelectorAll('.mtile img').forEach(function(img){
      if(img.complete&&!img.naturalWidth)drop(img);
      else img.addEventListener('error',function(){drop(img)});
    });
  }
})();
