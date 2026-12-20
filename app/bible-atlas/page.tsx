"use client"
import { useState } from "react"
import type { CSSProperties } from "react"
type Place=[string,number,number,string,string]
type StudyMap={title:string,era:string,ref:string,zoom:number,route:boolean,note:string,places:Place[]}
const maps: StudyMap[] = [
  {
    "title": "Земное служение Иисуса",
    "era": "Новый Завет",
    "ref": "Мф. 2–28; Мк. 1–16; Лк. 2–24; Ин. 1–21",
    "zoom": 7,
    "route": false,
    "note": "Это места евангельских событий, а не единая хронологическая линия путешествия. Некоторые точные места событий неизвестны.",
    "places": [
      [
        "Вифлеем",
        31.705,
        35.207,
        "Мф. 2:1–12; Лк. 2:1–20",
        "Рождение Иисуса и поклонение Ему."
      ],
      [
        "Назарет",
        32.702,
        35.297,
        "Лк. 4:16–30",
        "Иисус вырос здесь; в синагоге Он прочитал пророчество Исаии."
      ],
      [
        "Капернаум",
        32.881,
        35.575,
        "Мк. 1:21–34; Мф. 8:5–13",
        "Один из центров галилейского служения Иисуса: учение, исцеления и призвание к вере."
      ],
      [
        "Галилейское море",
        32.82,
        35.59,
        "Мк. 4:35–41; Ин. 6:16–21",
        "На озере Иисус укротил бурю; Евангелия также рассказывают о Его хождении по воде. Метка показывает водоём."
      ],
      [
        "Сихарь (район Наблуса)",
        32.205,
        35.286,
        "Ин. 4:5–42",
        "Беседа с самарянкой о живой воде и истинном поклонении. Точное отождествление местности обсуждается."
      ],
      [
        "Иерихон",
        31.856,
        35.458,
        "Лк. 18:35–43; 19:1–10",
        "Исцеление слепого и встреча с Закхеем."
      ],
      [
        "Вифания (аль-Эйзария)",
        31.772,
        35.263,
        "Ин. 11:1–44",
        "Воскрешение Лазаря."
      ],
      [
        "Иерусалим",
        31.778,
        35.233,
        "Лк. 22–24; Ин. 19–20",
        "Страдания, распятие и воскресение Христа. Метка указывает город, а не конкретное место гробницы."
      ]
    ]
  },
  {
    "title": "Первое путешествие Павла",
    "era": "Новый Завет",
    "ref": "Деян. 13–14",
    "zoom": 5,
    "route": true,
    "note": "Выбраны основные остановки на пути Павла и Варнавы. Далее они вернулись через несколько посещённых городов, Атталию и сирийскую Антиохию (Деян. 14:21–28).",
    "places": [
      [
        "Антиохия Сирийская",
        36.203,
        36.16,
        "Деян. 13:1–3",
        "Община отправила Павла и Варнаву на служение."
      ],
      [
        "Селевкия Пиерия",
        36.12,
        35.93,
        "Деян. 13:4",
        "Отсюда они отплыли на Кипр."
      ],
      [
        "Саламин",
        35.186,
        33.902,
        "Деян. 13:5",
        "Здесь они проповедовали в синагогах."
      ],
      [
        "Пафос",
        34.757,
        32.409,
        "Деян. 13:6–12",
        "Проконсул Сергий Павел услышал Слово Божье."
      ],
      [
        "Перга",
        36.961,
        30.853,
        "Деян. 13:13",
        "Иоанн Марк оставил спутников; они продолжили путь."
      ],
      [
        "Антиохия Писидийская",
        38.306,
        31.185,
        "Деян. 13:14–52",
        "Павел проповедовал о воскресшем Христе."
      ],
      [
        "Икония",
        37.871,
        32.484,
        "Деян. 14:1–7",
        "Проповедь вызвала веру одних и сопротивление других."
      ],
      [
        "Листра (район Хатунсарая)",
        37.6,
        32.35,
        "Деян. 14:8–20",
        "Исцеление хромого и последовавшие гонения. Район древнего города обозначен приблизительно."
      ],
      [
        "Дервия (предполагаемый район)",
        37.37,
        33.18,
        "Деян. 14:20–21",
        "Павел и Варнава проповедовали и приобрели учеников; локализация древнего города приблизительна."
      ]
    ]
  },
  {
    "title": "Второе путешествие Павла",
    "era": "Новый Завет",
    "ref": "Деян. 15:36–18:22",
    "zoom": 5,
    "route": true,
    "note": "Схема выделяет ключевые остановки. Она не включает все города, участки пути и обратные переходы.",
    "places": [
      [
        "Антиохия Сирийская",
        36.203,
        36.16,
        "Деян. 15:35–41",
        "Павел отправился с Силой."
      ],
      [
        "Листра",
        37.6,
        32.35,
        "Деян. 16:1–5",
        "К Павлу присоединился Тимофей."
      ],
      [
        "Троада",
        39.752,
        26.16,
        "Деян. 16:8–10",
        "Видение македонянина побудило отправиться в Македонию."
      ],
      [
        "Филиппы",
        41.013,
        24.286,
        "Деян. 16:11–40",
        "Обращение Лидии, заключение Павла и Силы и вера темничного стража."
      ],
      [
        "Фессалоника",
        40.64,
        22.94,
        "Деян. 17:1–9",
        "Павел объяснял из Писания необходимость страданий и воскресения Христа."
      ],
      [
        "Верия (современная Верия)",
        40.524,
        22.203,
        "Деян. 17:10–15",
        "Слушатели ежедневно исследовали Писания."
      ],
      [
        "Афины",
        37.972,
        23.726,
        "Деян. 17:16–34",
        "Речь Павла в Ареопаге о Творце и воскресении."
      ],
      [
        "Коринф",
        37.906,
        22.88,
        "Деян. 18:1–18",
        "Продолжительное служение Павла среди коринфян."
      ],
      [
        "Эфес",
        37.94,
        27.34,
        "Деян. 18:19–21",
        "Павел беседовал в синагоге перед дальнейшим путешествием."
      ]
    ]
  },
  {
    "title": "Третье путешествие Павла",
    "era": "Новый Завет",
    "ref": "Деян. 18:23–21:17",
    "zoom": 5,
    "route": true,
    "note": "Показаны ключевые пункты. Между Эфесом и Троадой Павел посетил Македонию и Елладу; конкретные остановки не все названы в Деяниях.",
    "places": [
      [
        "Антиохия Сирийская",
        36.203,
        36.16,
        "Деян. 18:22–23",
        "После пребывания в Антиохии Павел вновь отправился укреплять учеников."
      ],
      [
        "Эфес",
        37.94,
        27.34,
        "Деян. 19:1–41",
        "Длительное служение, учение и распространение Слова."
      ],
      [
        "Македония (район Филипп)",
        41.013,
        24.286,
        "Деян. 20:1–6",
        "Павел ободрял верующих в Македонии, побывал в Елладе и возвратился через Филиппы."
      ],
      [
        "Троада",
        39.752,
        26.16,
        "Деян. 20:6–12",
        "В собрании учеников Павел проповедовал; Евтих был возвращён к жизни."
      ],
      [
        "Милет",
        37.53,
        27.278,
        "Деян. 20:15–38",
        "Прощальная беседа с пресвитерами Эфеса."
      ],
      [
        "Тир",
        33.27,
        35.2,
        "Деян. 21:3–6",
        "Павел встретился с учениками и молился вместе с ними."
      ],
      [
        "Кесария Приморская",
        32.501,
        34.892,
        "Деян. 21:8–14",
        "В доме Филиппа Павел услышал пророчество Агава."
      ],
      [
        "Иерусалим",
        31.778,
        35.233,
        "Деян. 21:15–17",
        "Братья приняли Павла в Иерусалиме."
      ]
    ]
  },
  {
    "title": "Путь Павла в Рим",
    "era": "Новый Завет",
    "ref": "Деян. 27–28",
    "zoom": 5,
    "route": true,
    "note": "Павел отправился в Рим как заключённый. Маршрут морских переходов условный: точная траектория корабля, в том числе во время бури, неизвестна.",
    "places": [
      [
        "Кесария Приморская",
        32.501,
        34.892,
        "Деян. 27:1–2",
        "Павла отправили в Италию под надзором сотника Юлия."
      ],
      [
        "Сидон",
        33.56,
        35.37,
        "Деян. 27:3",
        "Павел получил возможность посетить друзей."
      ],
      [
        "Миры Ликийские",
        36.26,
        29.99,
        "Деян. 27:5–6",
        "Пересел на корабль, направлявшийся в Италию."
      ],
      [
        "Хорошие Пристани (Крит)",
        34.93,
        24.81,
        "Деян. 27:7–12",
        "Павел предупреждал об опасности дальнейшего плавания."
      ],
      [
        "Мальта",
        35.9,
        14.44,
        "Деян. 28:1–10",
        "После кораблекрушения путешественники встретили гостеприимство островитян. Метка показывает остров."
      ],
      [
        "Сиракузы",
        37.06,
        15.29,
        "Деян. 28:12",
        "Следующая остановка после зимовки на Мальте."
      ],
      [
        "Путеолы (Поццуоли)",
        40.82,
        14.12,
        "Деян. 28:13–14",
        "Павел встретился с братьями в Италии."
      ],
      [
        "Рим",
        41.9,
        12.49,
        "Деян. 28:16–31",
        "Он проповедовал Царство Божье и учил об Иисусе Христе."
      ]
    ]
  },
  {
    "title": "Странствия Авраама",
    "era": "Ветхий Завет",
    "ref": "Быт. 11:27–25:11",
    "zoom": 5,
    "route": true,
    "note": "Ур традиционно отождествляют с городом в южной Месопотамии; существуют и другие гипотезы. Линии показывают только последовательность избранных мест, а не точные пути.",
    "places": [
      [
        "Ур (традиционная локализация)",
        30.962,
        46.104,
        "Быт. 11:27–32",
        "Семья Фарры вышла из Ура Халдейского. Метка соответствует известному древнему Уру в Ираке."
      ],
      [
        "Харран",
        36.862,
        39.031,
        "Быт. 11:31–12:5",
        "Отсюда Аврам отправился по Божьему призыву в Ханаан."
      ],
      [
        "Сихем (район Наблуса)",
        32.214,
        35.283,
        "Быт. 12:6–7",
        "Бог обещал эту землю потомству Аврама; он построил жертвенник."
      ],
      [
        "Вефиль (предполагаемый район)",
        31.933,
        35.24,
        "Быт. 12:8; 13:3–4",
        "Аврам призывал имя Господа; метка соответствует распространённому отождествлению с районом Бейтина."
      ],
      [
        "Хеврон",
        31.526,
        35.106,
        "Быт. 13:18; 18:1; 23:19",
        "Авраам поселился у дубравы Мамре; в районе Хеврона находится традиционное место пещеры Махпела."
      ],
      [
        "Вирсавия",
        31.245,
        34.84,
        "Быт. 21:22–34",
        "Авраам заключил союз с Авимелехом и призвал имя Господа."
      ]
    ]
  },
  {
    "title": "Исход из Египта и путь к Земле обетованной",
    "era": "Ветхий Завет",
    "ref": "Исх. 1–40; Чис.; Втор.; Нав. 1–6",
    "zoom": 6,
    "route": false,
    "note": "Точное место перехода через море, маршрут по пустыне и местоположение Синая остаются предметом обсуждения. Поэтому здесь только ориентиры, без линии предполагаемого маршрута.",
    "places": [
      [
        "Дельта Нила (Египет)",
        30.9,
        31.25,
        "Исх. 1–12",
        "Израильтяне были в рабстве в Египте; Бог призвал Моисея вывести народ. Метка показывает регион, а не точное место Рамсеса."
      ],
      [
        "Синай (традиционная локализация)",
        28.54,
        33.975,
        "Исх. 19–20",
        "Завет и дарование Закона. Метка обозначает традиционную гору Джебель-Муса; её отождествление с библейским Синаем не доказано."
      ],
      [
        "Равнины Моава (район)",
        31.8,
        35.62,
        "Чис. 22:1; Втор. 34",
        "Последний этап странствия народа перед вступлением в Ханаан; метка приблизительная."
      ],
      [
        "Иерихон",
        31.872,
        35.444,
        "Нав. 3–6",
        "После смерти Моисея Иисус Навин привёл народ через Иордан; последовали события у Иерихона."
      ]
    ]
  }
]
const W=840,H=470,T=256
function project(lat:number,lon:number,z:number){const size=T*Math.pow(2,z);const sin=Math.sin(lat*Math.PI/180);return {x:(lon+180)/360*size,y:(0.5-Math.log((1+sin)/(1-sin))/(4*Math.PI))*size}}
function bounds(places:Place[],z:number){const p=places.map(x=>project(x[1],x[2],z));const xs=p.map(x=>x.x),ys=p.map(x=>x.y);return {left:Math.min(...xs),right:Math.max(...xs),top:Math.min(...ys),bottom:Math.max(...ys)}}
function fit(places:Place[]){let z=3;for(let i=4;i<=9;i++){const b=bounds(places,i);if(b.right-b.left>W-100||b.bottom-b.top>H-110)break;z=i}return z}
const panel:CSSProperties={border:"1px solid #e6d6c3",background:"#fffaf3",borderRadius:18,padding:"clamp(14px,3vw,24px)"}
const control:CSSProperties={border:"1px solid #a68b6c",background:"#fff",color:"#34251b",padding:"9px 13px",borderRadius:10,cursor:"pointer",font:"inherit"}
const percent=(n:number,d:number)=>100*n/d+"%"
export default function BibleAtlas(){
 const [which,setWhich]=useState(0),[selected,setSelected]=useState(0),[detailZoom,setDetailZoom]=useState(0);
 const m=maps[which],place=m.places[selected],base=fit(m.places),z=Math.min(11,base+detailZoom),b=bounds(m.places,z),focus=project(place[1],place[2],z);
 const ox=(detailZoom?focus.x:(b.left+b.right)/2)-W/2,oy=(detailZoom?focus.y:(b.top+b.bottom)/2)-H/2;
 const tiles:{x:number,y:number}[]=[];for(let y=Math.floor(oy/T);y<=Math.floor((oy+H)/T);y++)for(let x=Math.floor(ox/T);x<=Math.floor((ox+W)/T);x++)if(x>=0&&y>=0&&x<2**z&&y<2**z)tiles.push({x,y});
 const coords=m.places.map(p=>{const q=project(p[1],p[2],z);return {x:q.x-ox,y:q.y-oy}});
 function choose(i:number){setWhich(i);setSelected(0);setDetailZoom(0)}
 return <main style={{maxWidth:1040,margin:"0 auto",padding:"24px 16px 64px",lineHeight:1.55,color:"#34251b"}}>
 <a href="/#bible-tools">← На главную</a><h1 style={{fontSize:"clamp(30px,6vw,48px)",margin:"16px 0 6px"}}>Библейский атлас</h1><p>Исследуйте географию Писания: откройте карту, выберите место и прочитайте о событии в его библейском контексте.</p>
 <nav aria-label="Карты Ветхого и Нового Заветов" style={{display:"flex",flexWrap:"wrap",gap:8,margin:"20px 0"}}>{maps.map((item,i)=><button type="button" key={item.title} onClick={()=>choose(i)} aria-pressed={i===which} style={{...control,background:i===which?"#704b2b":"#fff",color:i===which?"white":"#34251b",fontWeight:600}}>{item.title}</button>)}</nav>
 <section style={panel}><div style={{fontSize:13,color:"#775e48"}}>{m.era} · {m.ref}</div><h2 style={{fontSize:"clamp(22px,4vw,30px)",margin:"8px 0"}}>{m.title}</h2><p>{m.note}</p>
 <div style={{display:"flex",gap:8,flexWrap:"wrap",alignItems:"center",margin:"12px 0"}}><button type="button" style={control} disabled={detailZoom===0} onClick={()=>setDetailZoom(n=>Math.max(0,n-1))} aria-label="Отдалить карту">−</button><button type="button" style={control} disabled={detailZoom>=3||z>=11} onClick={()=>setDetailZoom(n=>n+1)} aria-label="Приблизить выбранное место">+</button><button type="button" style={control} onClick={()=>setDetailZoom(0)}>Показать все места</button><span style={{fontSize:13}}>{m.route?"Пунктир — условная связь остановок":"Метки — места событий"}</span></div>
 <div aria-label={"Карта: "+m.title} style={{position:"relative",width:"100%",aspectRatio:W+" / "+H,overflow:"hidden",borderRadius:12,background:"#dce8df",border:"1px solid #b5c3b4",isolation:"isolate"}}>
 {tiles.map(t=><img key={z+"/"+t.x+"/"+t.y} src={"https://tile.openstreetmap.org/"+z+"/"+t.x+"/"+t.y+".png"} alt="" aria-hidden="true" referrerPolicy="strict-origin-when-cross-origin" draggable={false} style={{position:"absolute",left:percent(t.x*T-ox,W),top:percent(t.y*T-oy,H),width:percent(T+0.5,W),height:percent(T+0.5,H),maxWidth:"none",display:"block"}}/>)}
 {m.route&&coords.slice(1).map((p,i)=>{const a=coords[i],dx=p.x-a.x,dy=p.y-a.y;return <span key={i} aria-hidden="true" style={{position:"absolute",left:percent(a.x,W),top:percent(a.y,H),width:percent(Math.hypot(dx,dy),W),height:0,borderTop:"3px dashed #9b4b17",transformOrigin:"0 50%",transform:"rotate("+Math.atan2(dy,dx)+"rad)",pointerEvents:"none"}}/>})}
 {coords.map((p,i)=>p.x>=0&&p.x<=W&&p.y>=0&&p.y<=H&&<button type="button" key={i} title={m.places[i][0]} aria-label={(i+1)+". "+m.places[i][0]} aria-pressed={selected===i} onClick={()=>setSelected(i)} style={{position:"absolute",left:percent(p.x,W),top:percent(p.y,H),transform:"translate(-50%,-50%)",background:selected===i?"#7e3116":"#fff5dc",color:selected===i?"white":"#482c1c",border:"2px solid #81451f",borderRadius:"50%",width:selected===i?30:23,height:selected===i?30:23,padding:0,fontSize:12,fontWeight:700,lineHeight:1,boxShadow:"0 1px 5px #0006",cursor:"pointer",zIndex:selected===i?3:2}}>{i+1}</button>)}
 <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer" style={{position:"absolute",bottom:0,right:0,background:"#ffffffdf",color:"#263b4a",fontSize:10,padding:"2px 4px",zIndex:4}}>© OpenStreetMap contributors</a></div>
 <p style={{fontSize:12,color:"#685b4e"}}>Современная географическая подложка; она не отражает древние границы. Карта загружает изображения с OpenStreetMap; список мест доступен и без подложки. Нажмите номер или выберите место ниже.</p>
 <article aria-live="polite" style={{background:"white",border:"1px solid #e0cdb5",borderRadius:14,padding:16,marginTop:12}}><h3 style={{margin:"0 0 8px"}}>{selected+1}. {place[0]}</h3><strong>{place[3]}</strong><p>{place[4]}</p><a href={"https://www.openstreetmap.org/?mlat="+place[1]+"&mlon="+place[2]+"#map=12/"+place[1]+"/"+place[2]} target="_blank" rel="noreferrer">Посмотреть место на современной карте ↗</a><div style={{display:"flex",gap:8,marginTop:12,flexWrap:"wrap"}}><button type="button" style={control} disabled={selected===0} onClick={()=>setSelected(n=>n-1)}>← Предыдущее</button><button type="button" style={control} disabled={selected===m.places.length-1} onClick={()=>setSelected(n=>n+1)}>Следующее →</button></div></article>
 <h3>Места и события · {m.places.length}</h3><ol style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(min(100%,230px),1fr))",gap:8,listStyle:"none",padding:0}}>{m.places.map((p,i)=><li key={i}><button type="button" aria-pressed={selected===i} onClick={()=>setSelected(i)} style={{...control,width:"100%",textAlign:"left",background:selected===i?"#f0dfc7":"#fff"}}><strong>{i+1}. {p[0]}</strong><span style={{display:"block",fontSize:13,color:"#755b41"}}>{p[3]}</span></button></li>)}</ol>
 </section><section style={{marginTop:26}}><h2>Как читать атлас</h2><p>Основной источник — указанные главы Библии. Координаты обозначают современные населённые пункты, археологические районы или традиционные локализации. Пунктир не является точной реконструкцией древних дорог и морских путей; особенно спорные места отмечены в пояснениях. Атлас — учебное пособие, не доказательство конкретной локализации события.</p><p><a href="/bible-search">Поиск по Библии</a> · <a href="/audio-bible">Аудиобиблия</a> · <a href="/bible-people">Библейские личности</a></p></section></main>
}
