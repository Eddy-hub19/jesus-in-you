"use client"

import { useActionState, useEffect, useState } from "react"
import type { CSSProperties } from "react"
import { dailyReading } from "@/lib/daily-verse"
import { FavoriteVerseButton } from "@/components/VerseFavorites"
import { askTestimony, type AskState } from "./ask/actions"

const welcomes = {
  ru: { label: "Русский", title: "Христос в тебе", body: "Добро пожаловать! Этот проект Даниила Беликова помогает познавать Иисуса Христа, открывать свою идентичность в Нём, изучать Писание и возрастать в вере. Спасение — дар Божьей благодати, а не награда за заслуги.", note: "Материалы сайта на русском языке." },
  uk: { label: "Українська", title: "Христос у тобі", body: "Ласкаво просимо! Цей проєкт Даніїла Бєлікова допомагає пізнавати Ісуса Христа, відкривати свою ідентичність у Ньому, вивчати Святе Письмо та зростати у вірі. Спасіння — дар Божої благодаті, а не нагорода за заслуги.", note: "Наразі основні матеріали сайту російською мовою." },
  it: { label: "Italiano", title: "Cristo in te", body: "Benvenuto! Il progetto di Daniil Belikov ti invita a conoscere Gesù Cristo, scoprire la tua identità in Lui, studiare le Scritture e crescere nella fede. La salvezza è un dono della grazia di Dio, non una ricompensa per i meriti personali.", note: "Per ora, i contenuti principali del sito sono in russo." },
  en: { label: "English", title: "Christ in You", body: "Welcome! Daniil Belikov’s ministry invites you to know Jesus Christ, discover your identity in Him, study Scripture, and grow in faith. Salvation is a gift of God’s grace, not a reward for personal merit.", note: "The main site content is currently in Russian." }
} as const

type Language = keyof typeof welcomes
type PublicTestimony = { id: number; text: string; name: string; note: string | null }


// Синодальный перевод. Сокращённые цитаты отмечены многоточием.
const verses = [
  ["Любовь", "1 Ин. 4:19", "Будем любить Его, потому что Он прежде возлюбил нас."],
  ["Любовь", "Рим. 8:39", "Ни высота, ни глубина, ни другая какая тварь не может отлучить нас от любви Божией во Христе Иисусе, Господе нашем."],
  ["Благодать", "Еф. 2:8", "Ибо благодатью вы спасены через веру, и сие не от вас, Божий дар."],
  ["Благодать", "2 Кор. 12:9", "Довольно для тебя благодати Моей, ибо сила Моя совершается в немощи."],
  ["Спасение", "Ин. 3:16", "Ибо так возлюбил Бог мир, что отдал Сына Своего Единородного, дабы всякий верующий в Него не погиб, но имел жизнь вечную."],
  ["Спасение", "Рим. 10:13", "Ибо всякий, кто призовет имя Господне, спасется."],
  ["Грех", "Рим. 6:23", "Ибо возмездие за грех — смерть, а дар Божий — жизнь вечная во Христе Иисусе, Господе нашем."],
  ["Грех", "1 Ин. 1:9", "Если исповедуем грехи наши, то Он, будучи верен и праведен, простит нам грехи наши и очистит нас от всякой неправды."],
  ["Гнев", "Еф. 4:26", "Гневаясь, не согрешайте: солнце да не зайдет во гневе вашем."],
  ["Гнев", "Иак. 1:20", "Ибо гнев человека не творит правды Божией."],
  ["Зависть", "Притч. 14:30", "Кроткое сердце — жизнь для тела, а зависть — гниль для костей."],
  ["Зависть", "Гал. 5:26", "Не будем тщеславиться, друг друга раздражать, друг другу завидовать."],
  ["Дары", "1 Кор. 12:7", "Но каждому дается проявление Духа на пользу."],
  ["Дары", "1 Пет. 4:10", "Служите друг другу, каждый тем даром, какой получил, как добрые домостроители многоразличной благодати Божией."],
  ["Церковь", "1 Кор. 12:27", "И вы — тело Христово, а порознь — члены."],
  ["Церковь", "Евр. 10:24", "Будем внимательны друг ко другу, поощряя к любви и добрым делам."],
  ["Вечность", "Ин. 17:3", "Сия же есть жизнь вечная, да знают Тебя, единого истинного Бога, и посланного Тобою Иисуса Христа."],
  ["Вечность", "2 Кор. 4:18", "…видимое временно, а невидимое вечно."],
  ["Ад", "Мф. 25:46", "И пойдут сии в муку вечную, а праведники в жизнь вечную."],
  ["Ад", "Мф. 10:28", "…бойтесь более Того, Кто может и душу и тело погубить в геенне."],
  ["Рай", "Лк. 23:43", "И сказал ему Иисус: истинно говорю тебе, ныне же будешь со Мною в раю."],
  ["Рай", "Откр. 21:4", "И отрет Бог всякую слезу с очей их, и смерти не будет уже; ни плача, ни вопля, ни болезни уже не будет, ибо прежнее прошло."],
  ["Вера", "Евр. 11:1", "Вера же есть осуществление ожидаемого и уверенность в невидимом."],
  ["Вера", "Рим. 10:17", "Итак вера от слышания, а слышание от слова Божия."],
  ["Надежда", "Рим. 15:13", "Бог же надежды да исполнит вас всякой радости и мира в вере, дабы вы, силою Духа Святаго, обогатились надеждою."],
  ["Молитва", "1 Фес. 5:17", "Непрестанно молитесь."],
  ["Мир", "Ин. 14:27", "Мир оставляю вам, мир Мой даю вам; не так, как мир дает, Я даю вам. Да не смущается сердце ваше и да не устрашается."],
  ["Идентичность", "Гал. 2:20", "И уже не я живу, но живет во мне Христос…"],
  ["Идентичность", "Рим. 8:15", "…вы приняли Духа усыновления, Которым взываем: Авва, Отче!"],
  ["Прощение", "Еф. 4:32", "Но будьте друг ко другу добры, сострадательны, прощайте друг друга, как и Бог во Христе простил вас."],
  ["Мудрость", "Иак. 1:5", "Если же у кого из вас недостает мудрости, да просит у Бога, дающего всем просто и без упреков, — и дастся ему."],
  ["Радость", "Флп. 4:4", "Радуйтесь всегда в Господе; и еще говорю: радуйтесь."]
] as const
const terms = [
  ["χάρις", "charis", "греческий", "Благодать", "Дар, благоволение; незаслуженная милость Бога.", "Еф. 2:8"],
  ["ἀγάπη", "agapē", "греческий", "Любовь", "Любовь; в Новом Завете часто обозначает любовь Бога и призвание верующих любить.", "1 Кор. 13"],
  ["μετάνοια", "metanoia", "греческий", "Покаяние", "Перемена ума и направления жизни в обращении к Богу.", "Мк. 1:15"],
  ["πίστις", "pistis", "греческий", "Вера", "Вера, доверие, верность; конкретный смысл зависит от контекста.", "Евр. 11:1"],
  ["υἱοθεσία", "huiothesia", "греческий", "Усыновление", "Принятие в качестве сына; положение детей Божьих во Христе.", "Рим. 8:15"],
  ["ἁγιασμός", "hagiasmos", "греческий", "Освящение", "Святость, посвящение Богу, освящение.", "1 Фес. 4:3"],
  ["πνεῦμα", "pneuma", "греческий", "Дух", "Дух, дыхание, ветер; значение определяется контекстом.", "Ин. 3:8"],
  ["λόγος", "logos", "греческий", "Слово", "Слово, речь, смысл; в прологе Иоанна — Слово Божье.", "Ин. 1:1"],
  ["חֶסֶד", "chesed", "еврейский", "Милость", "Милость, преданная любовь, верность отношениям и завету.", "Пс. 135"],
  ["שָׁלוֹם", "shalom", "еврейский", "Мир", "Мир, целостность, благополучие.", "Чис. 6:26"],
  ["רוּחַ", "ruach", "еврейский", "Дух", "Дух, ветер, дыхание; значение зависит от контекста.", "Быт. 1:2"],
  ["שׁוּב", "shuv", "еврейский", "Возвращаться", "Возвратиться, обратиться, повернуть назад.", "Иоил. 2:12"],
  ["אֱמוּנָה", "emunah", "еврейский", "Верность", "Устойчивость, надёжность, верность.", "Авв. 2:4"],
  ["קָדוֹשׁ", "qadosh", "еврейский", "Святой", "Святой, отделённый, посвящённый Богу.", "Лев. 19:2"]
] as const
const topics = Array.from(new Set(verses.map(v => v[0])))
const normalize = (s: string) => s.toLowerCase().replace(/ё/g, "е").trim()
const panel: CSSProperties = {background: "#fff", border: "1px solid #e8dfd3", borderRadius: 22, padding: "clamp(18px, 4vw, 32px)", color: "#332b27", minWidth: 0}
const button: CSSProperties = {font: "inherit", border: "1px solid #d9cbb9", borderRadius: 20, padding: "7px 13px", cursor: "pointer", background: "#fff", color: "#332b27"}
const field: CSSProperties = {font: "inherit", width: "100%", padding: 12, border: "1px solid #d9cbb9", borderRadius: 12, background: "#fff", color: "#332b27", boxSizing: "border-box"}
const durations = [7, 30, 90, 365] as const
export default function FaithTools() {
  const [lang,setLang] = useState<Language>("ru")
  const [day, setDay] = useState<ReturnType<typeof dailyReading> | null>(null)
  const [query, setQuery] = useState("")
  const [topic, setTopic] = useState("")
  const [word, setWord] = useState("")
  useEffect(() => {
    setDay(dailyReading())
    const timer = window.setInterval(() => setDay(dailyReading()), 30000)
    return () => window.clearInterval(timer)
  }, [])
  const shown = verses.filter(v => (!topic || topic === v[0]) && v.some(x => normalize(x).includes(normalize(query))))
  const dictionary = terms.filter(t => t.some(x => normalize(x).includes(normalize(word))))
  const today = day
  return <section id="bible-tools" aria-labelledby="bible-tools-title" style={{padding: "26px 0 42px"}}>
    <div className="container">
      <div className="sec-head"><h2 id="bible-tools-title">Изучай Слово Божье<span className="dot">.</span></h2></div>
      <nav aria-label="Учебные разделы" style={{display:"flex",flexWrap:"wrap",gap:8,margin:"0 0 16px"}}><a href="/church-history" style={{...button,display:"inline-block",background:"#f3d9c1",fontWeight:700,textDecoration:"none"}}>История христианства · 9 уроков →</a><a href="/bible-people" style={{...button,display:"inline-block",background:"#f3d9c1",fontWeight:700,textDecoration:"none"}}>Библейские личности →</a><a href="/christ-types" style={{...button,display:"inline-block",background:"#f3d9c1",fontWeight:700,textDecoration:"none"}}>Прообразы Христа →</a><a href="/faith-foundations" style={{...button,display:"inline-block",background:"#f3d9c1",fontWeight:700,textDecoration:"none"}}>Библейская школа · Основы веры →</a><a href="/sermon-outlines" style={{...button,display:"inline-block",background:"#f3d9c1",fontWeight:700,textDecoration:"none"}}>Конспекты проповедей →</a><a href="/bible-atlas" style={{...button,display:"inline-block",background:"#f3d9c1",fontWeight:700,textDecoration:"none"}}>Библейский атлас →</a><a href="/favorite-verses" style={{...button,display:"inline-block",background:"#f3d9c1",fontWeight:700,textDecoration:"none"}}>♡ Избранные стихи →</a><a href="/verse-memory" style={{...button,display:"inline-block",background:"#e1eadc",fontWeight:700,textDecoration:"none"}}>Запоминание Писания →</a><a href="/journal" style={{...button,display:"inline-block",background:"#e1eadc",fontWeight:700,textDecoration:"none"}}>Духовный и молитвенный дневники →</a></nav>
      <article style={{...panel,marginBottom:16}}>
        <nav aria-label="Language / Язык" style={{display:"flex",flexWrap:"wrap",gap:8}}>{(Object.keys(welcomes) as Language[]).map(l => <button key={l} type="button" lang={l} aria-pressed={lang===l} style={{...button,background:lang===l?"#f3d9c1":"#fff"}} onClick={()=>setLang(l)}>{welcomes[l].label}</button>)}</nav>
        <div lang={lang}><h3>{welcomes[lang].title}</h3><p>{welcomes[lang].body}</p><p style={{fontSize:13}}>{welcomes[lang].note}</p>{lang !== "ru" && <a href={"/language/" + lang} style={{...button,display:"inline-block",textDecoration:"none"}}>{{uk:"Відкрити українську сторінку →",it:"Apri la pagina in italiano →",en:"Open the English page →"}[lang]}</a>}</div>
      </article>
      <article id="verse-of-day" style={{...panel, background: "#f9e7d8", marginBottom: 16}}>
        <p style={{fontWeight: 700, margin: "0 0 10px", color: "#88513a"}}>Стих дня</p>
        {today ? <><blockquote style={{margin: "0 0 16px", fontSize: "clamp(20px, 3vw, 30px)", lineHeight: 1.4}}>«{today.verse}»</blockquote><strong>{today.reference}</strong><div style={{marginTop:12}}><FavoriteVerseButton reference={today.reference} text={today.verse} /></div><div style={{marginTop:16,paddingTop:14,borderTop:"1px solid #d9cbb9"}}><strong>Молитва дня</strong><p style={{margin:"8px 0 0",lineHeight:1.55}}>{today.prayer} Аминь.</p></div></> : <p>Загружаем стих…</p>}
        <p style={{fontSize: 13, margin: "12px 0 0"}}>Новый стих каждый день · Синодальный перевод</p>
      </article>
      <div style={{display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 300px), 1fr))", gap: 16}}>
      <article id="bible-search-preview" style={panel}>
        <h3>Библейский поиск</h3><p>Поиск по Синодальному переводу Библии: 66 книг, темы, ссылки и фильтры.</p><a href="/bible-search" style={{...button,display:"inline-block",background:"#f3d9c1",fontWeight:700,textDecoration:"none",marginBottom:14}}>Открыть полный библейский поиск →</a><a href="/audio-bible" style={{...button,display:"inline-block",background:"#f3d9c1",fontWeight:700,textDecoration:"none",marginBottom:14,marginLeft:8}}>Слушать Аудиобиблию →</a><p style={{fontSize:13}}>Быстрая подборка избранных стихов:</p>
        <input style={field} type="search" aria-label="Поиск стихов" placeholder="Например: благодать, любовь…" value={query} onChange={e => setQuery(e.target.value)} />
        <div style={{display:"flex",flexWrap:"wrap",gap:6,margin:"12px 0"}}>{["", ...topics].map(t => <button key={t} type="button" aria-pressed={topic === t} style={{...button, background: topic === t ? "#f3d9c1" : "#fff"}} onClick={() => setTopic(t)}>{t || "Все"}</button>)}</div>
        <p aria-live="polite" style={{fontSize:13}}>Найдено: {shown.length}</p>
        <div style={{maxHeight:340,overflowY:"auto"}}>{shown.map(v => <div key={v[1]} style={{borderTop:"1px solid #e8dfd3",padding:"12px 0"}}><strong>{v[1]} · {v[0]}</strong><p style={{margin:"6px 0"}}>{v[2]}</p><FavoriteVerseButton reference={v[1]} text={v[2]} /></div>)}{!shown.length && <p>Ничего не найдено. Попробуйте другую тему или слово.</p>}</div>
      </article>
      <article id="bible-dictionary-preview" style={panel}>
        <h3>Библейский словарь</h3><p>Греческие и еврейские слова в контексте Писания.</p><a href="/bible-lexicon" style={{...button,display:"inline-block",background:"#f3d9c1",fontWeight:700,textDecoration:"none",marginBottom:14}}>Открыть расширенный словарь →</a><p style={{fontSize:13}}>Быстрая подборка терминов:</p>
        <input style={field} type="search" aria-label="Поиск словаря" placeholder="Например: любовь, charis…" value={word} onChange={e => setWord(e.target.value)} />
        <p aria-live="polite" style={{fontSize:13}}>Найдено: {dictionary.length}</p>
        <div style={{maxHeight:400,overflowY:"auto"}}>{dictionary.map(t => <div key={t[0]} style={{borderTop:"1px solid #e8dfd3",padding:"12px 0"}}><strong>{t[0]} · {t[3]}</strong><p style={{fontSize:13,margin:"4px 0"}}>{t[1]} · {t[2]} · {t[5]}</p><p style={{margin:"6px 0"}}>{t[4]}</p></div>)}{!dictionary.length && <p>Слово не найдено в текущей подборке.</p>}</div>
      </article>
      </div>
    </div>
  </section>
}

export function FaithExtras({testimonies=[], showReadingPlan=true}: {testimonies?: PublicTestimony[]; showReadingPlan?: boolean}) {
  const [testimonyState,sendTestimony,pending] = useActionState<AskState,FormData>(askTestimony,null)
  const [plan, setPlan] = useState<number>(7)
  const [progress, setProgress] = useState<Record<string, number>>({})
  const [loaded, setLoaded] = useState(false)
  useEffect(() => {
    try { const data = JSON.parse(localStorage.getItem("christinyou-reading-v1") || "{}"); if (data && typeof data === "object") setProgress(data) } catch {}
    setLoaded(true)
  }, [])
  const update = (value: number) => {
    const next = {...progress, [plan]: Math.max(0, Math.min(plan, value))}
    setProgress(next)
    try { localStorage.setItem("christinyou-reading-v1", JSON.stringify(next)) } catch {}
  }
  const done = Math.max(0, Math.min(plan, Number(progress[plan]) || 0))
  return <section className="faith-extras" aria-label="Планы чтения и свидетельства" style={{padding: "26px 0 42px"}}>
    <div className="container">
      {showReadingPlan && <article id="reading-plan" style={{...panel,marginTop:16}}>
        <h3>План чтения Библии</h3><p>Выбери длительность и отмечай день после чтения.</p>
        <div style={{display:"flex",flexWrap:"wrap",gap:8,margin:"12px 0"}}>{durations.map(n => <button key={n} type="button" aria-pressed={plan===n} style={{...button,background:plan===n?"#f3d9c1":"#fff"}} onClick={() => setPlan(n)}>{n} дней</button>)}</div>
        <a className="textlink" href={"/reading-plans?days="+plan}>Открыть интерактивный план →</a>
        <p aria-live="polite">Прочитано {done} из {plan} дней{done === plan ? " — план завершён!" : ""}</p>
        <progress aria-label="Прогресс чтения" value={done} max={plan} style={{width:"100%",height:12,accentColor:"#ae694b"}} />
        <div style={{display:"flex",gap:8,flexWrap:"wrap",marginTop:12}}><button type="button" style={button} disabled={!loaded || done===plan} onClick={() => update(done+1)}>Отметить день</button><button type="button" style={button} disabled={!loaded || done===0} onClick={() => update(done-1)}>Отменить отметку</button></div>
        <p style={{fontSize:13}}>Прогресс хранится на этом устройстве.</p>
      </article>}
      <article id="testimonies" style={{...panel,marginTop:16}}>
        <h3>Свидетельства о Божьей благости</h3>
        <p>Поделись тем, как Господь действовал в твоей жизни: ответом на молитву, исцелением, переменой сердца, освобождением или другим свидетельством.</p>
        <div style={{maxHeight:480,overflowY:"auto"}}>{testimonies.map(t => <div key={t.id} style={{borderTop:"1px solid #e8dfd3",padding:"12px 0"}}><strong>{t.name}</strong><p style={{whiteSpace:"pre-wrap",overflowWrap:"anywhere"}}>{t.text}</p>{t.note && <p style={{fontSize:14}}>Комментарий администратора: {t.note}</p>}</div>)}</div>
        {!testimonies.length && <p>Пока нет опубликованных свидетельств. Ты можешь поделиться первым.</p>}
        <form action={sendTestimony} style={{display:"grid",gap:12,marginTop:16}}>
          <label>Твоё свидетельство<textarea style={{...field,minHeight:140,resize:"vertical"}} name="question" minLength={10} maxLength={970} required /></label>
          <label>Имя (необязательно)<input style={field} name="name" maxLength={60} /></label>
          <label><input type="checkbox" name="show_name" /> Разрешаю показать моё имя рядом со свидетельством</label>
          <p style={{fontSize:13,margin:0}}>Не указывай контакты, диагнозы или чужую личную информацию. Свидетельство будет опубликовано только после проверки администратором.</p>
          <label><input type="checkbox" name="publish_consent" required /> Согласен на публичное размещение моего свидетельства после проверки</label>
          <div style={{display:"none"}} aria-hidden="true"><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
          <button type="submit" style={{...button,background:"#f3d9c1"}} disabled={pending}>{pending ? "Отправляем…" : "Отправить свидетельство"}</button>
          {testimonyState?.ok && <p role="status">Спасибо! Свидетельство отправлено на проверку.</p>}
          {testimonyState?.msg && <p role="alert">{testimonyState.msg}</p>}
        </form>
      </article>
    </div>
  </section>
}
