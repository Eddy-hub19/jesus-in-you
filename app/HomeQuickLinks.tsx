import s from "./HomeQuickLinks.module.css"

const directions = [
  {title:"Служение",text:"Читай статьи, книги и проповеди",href:"/ministry-hub",image:0,tone:"peach"},
  {title:"Моё пространство",text:"Веди дневник и сохраняй любимое",href:"/account",image:1,tone:"violet"},
  {title:"Школа единения",text:"Начни обучение в своём темпе",href:"/academy",image:4,tone:"blue"},
  {title:"Библия",text:"Читай Писание и изучай стихи",href:"/bible",image:2,tone:"sage"},
]
const cards = [
  {title:"Мои книги",text:"Книжная полка и чтение",href:"/books",image:2,tone:"sage"},
  {title:"Мои свидетельства",text:"Истории моей жизни с Богом",href:"/my-testimonies",image:1,tone:"violet"},
  {title:"О моём служении",text:"Встречи и мой путь",href:"/ministry",image:0,tone:"peach"},
  {title:"Во что я верю",text:"Моя вера и основания учения",href:"/faith",image:4,tone:"blue"},
]
const publications = [
  {title:"Блог",text:"Статьи и все публикации",href:"/blog",image:2,tone:"sage"},
  {title:"Telegram-блог",text:"Посты из Telegram",href:"/blog?source=telegram",image:0,tone:"blue"},
  {title:"Слово дня",text:"Ежедневные размышления",href:"/word",image:4,tone:"violet",id:"daily-word"},
  {title:"TikTok",text:"Последние видео и медиатека",href:"/media?type=video&source=tiktok#tiktok",image:1,tone:"peach",id:"tiktok"},
  {title:"YouTube",text:"Канал готовится к запуску",image:3,tone:"blue"},
]
type Tile = {title:string;text:string;href?:string;image:number;tone:string;id?:string}

function Tiles({items}:{items:Tile[]}) {
  return <div className={s.grid}>{items.map(card=>{
    const contents=<>
      <img src={"/academy/mentor-"+card.image+".webp"} alt="" width={92} height={92} loading="lazy" decoding="async" />
      <span className={s.copy}><strong>{card.title}</strong><small>{card.text}</small></span>
      <span className={s.arrow} aria-hidden="true">{card.href?"→":"Скоро"}</span>
    </>
    return card.href?<a key={card.title} id={card.id} href={card.href} className={s.tile} data-tone={card.tone}>{contents}</a>:
      <div key={card.title} className={s.tile} data-tone={card.tone}>{contents}</div>
  })}</div>
}

export default function HomeQuickLinks() {
  return <>
    <section className={s.section} id="home-start" aria-labelledby="home-start-title">
      <h2 id="home-start-title">Что хочешь сделать?<span className="dot">.</span></h2>
      <Tiles items={directions}/>
      <div className={s.shortcuts}>
        <a href="/activities">Играть и проходить викторины →</a>
        <a href="/guide">Я здесь впервые →</a>
      </div>
      <h3 style={{margin:"24px 0 12px"}}>Знакомимся ближе</h3>
      <Tiles items={cards}/>
    </section>
    <section className={s.section} id="blog" aria-labelledby="blog-title">
      <h2 id="blog-title">Публикации и медиа<span className="dot">.</span></h2>
      <Tiles items={publications}/>
      <div className={s.shortcuts}><a href="/blog?view=feed">Общая лента →</a><a href="/media">Вся медиатека →</a><a href="/feeds">Подписки RSS →</a></div>
    </section>
    <section className={s.section} id="connect-ministry" aria-labelledby="home-contact-title">
      <div className={s.contact}>
        <img src="/img/daniil-white-0.webp" alt="" width={112} height={112} loading="lazy" />
        <div><h2 id="home-contact-title">Напиши мне<span className="dot">.</span></h2>
          <a className={s.email} href="mailto:hristosvtebe2003@gmail.com">hristosvtebe2003@gmail.com</a>
          <div className={s.shortcuts}><a href="/contact">Все способы связи →</a><a href="/invite">Пригласить на служение →</a></div>
        </div>
      </div>
    </section>
  </>
}
