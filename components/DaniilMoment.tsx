"use client"
export default function DaniilMoment(){
 return <section className="home-daniil-moment" aria-labelledby="daniil-moment-title">
  <img src="/img/daniil-original-hello.webp" width={138} height={138} className="personal-pose" alt="" loading="lazy" decoding="async"/>
  <div><h2 id="daniil-moment-title">Привет! Я Даниил</h2><p>Хочешь прочитать сегодняшнее слово, помолиться или проверить свои знания Писания?</p><div className="daily-home-links"><a className="btn btn--accent" href="#daily-word">Стих и молитва дня</a><button type="button" className="btn btn--dark" onClick={()=>window.dispatchEvent(new Event("ci-quiz-open"))}>Пройти викторину</button><button type="button" className="textlink" onClick={()=>window.dispatchEvent(new Event("ci-daniil-open"))}>Помоги мне выбрать →</button></div></div>
 </section>
}
