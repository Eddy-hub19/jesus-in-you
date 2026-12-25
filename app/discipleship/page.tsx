"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {LessonMedia} from "@/components/LearningSpace";

const lessons = [
  { title: "Что значит быть учеником Иисуса?", reading: "Мф. 4:18–22; Лк. 9:23–26; Ин. 8:31–36; 13:34–35", text: "Ученичество начинается со встречи со Христом и доверия Ему. Греческое μαθητής означает ученик. Мы учимся у Иисуса, пребываем в Его слове и отвечаем на Его любовь послушанием. Взять крест — значит отказаться от господства собственного эго и следовать Господу, а не искать страданий. Признак ученика — любовь к ближним.", task: "Запиши, чем отличаются знания об Иисусе от личного следования за Ним. Выбери один конкретный поступок любви на сегодня.", question: "В какой сфере жизни мне важно учиться доверять Господу?", prayer: "Господь Иисус, научи меня пребывать в Твоём Слове и любить людей. Аминь." },
  { title: "Евангелие: спасение по благодати", reading: "Рим. 3:21–26; 5:1–11; Еф. 2:1–10; 1 Кор. 15:1–8", text: "Евангелие возвещает смерть и воскресение Христа за нас. Спасение — Божья инициатива, а вера означает доверие Христу, не уверенность в собственных заслугах. Добрые дела — плод благодати, а не её цена. Благодарность меняет мотивы послушания.", task: "Объясни Евангелие своими словами в пяти предложениях.", question: "Чем дар отличается от награды за заслуги?", prayer: "Благодарю Тебя, Господь, за искупление; научи меня жить из Твоей благодати." },
  { title: "Покаяние и рождение свыше", reading: "Лк. 15:11–32; Ин. 3:1–8; Деян. 2:37–42; 1 Ин. 1:9", text: "Покаяние — обращение к Богу, а не только сожаление. Сын из притчи возвращается к отцу, признавая неправоту. Иисус говорит Никодиму о необходимости рождения свыше: новая жизнь зависит от действия Святого Духа.", task: "Назови то, от чего тебе необходимо обратиться к Богу, и один плод покаяния, который можешь проявить.", question: "Что отличает признание греха от самоосуждения?", prayer: "Отче, дай мне искреннее сердце и обнови меня Твоим Духом." },
  { title: "Идентичность во Христе и усыновление", reading: "Рим. 8:14–17; Гал. 4:4–7; Еф. 1:3–14", text: "Во Христе верующие получают усыновление — υἱοθεσία. Наше отношение к Отцу основано на Божьей благодати, а не на сравнении с другими. Положение Божьего ребёнка побуждает к зрелости, ответственности и любви.", task: "Запиши три истины из прочитанных отрывков и вспомни их, когда захочется заслужить признание.", question: "Как доверие любви Отца меняет моё отношение к критике?", prayer: "Отец, научи меня жить как Твоё дитя и любить ближнего без соперничества." },
  { title: "Молитва и изучение Слова Божьего", reading: "Мф. 6:5–13; Пс. 118:105; 2 Тим. 3:14–17; Иак. 1:22–25", text: "Молитва — общение с Отцом; Писание наставляет человека в вере и праведной жизни. Читай текст в контексте, различай смысл отрывка и своё применение, затем отвечай Богу молитвой.", task: "Семь дней выделяй время для чтения одной главы и молитвы. Записывай одну истину и один поступок на день.", question: "Как я могу стать исполнителем Слова, а не только слушателем?", prayer: "Господь, открой моё сердце Твоему Слову и научи послушанию." },
  { title: "Жизнь под водительством Святого Духа", reading: "Ин. 14:15–26; Рим. 8:1–17; Гал. 5:16–25; 1 Кор. 12:4–27", text: "Святой Дух прославляет Христа, помогает верующим и формирует плод новой жизни. Дары даются для общего блага, не для сравнения людей. Проверяй решения Писанием, плодом характера и мудрым советом.", task: "Выбери одно качество плода Духа и практикуй его в отношениях на этой неделе.", question: "Чем духовный дар отличается от духовной зрелости?", prayer: "Святой Дух, учи меня следовать Христу и служить людям в любви." },
  { title: "Освящение, прощение и духовная зрелость", reading: "Рим. 6:1–14; Еф. 4:20–32; Кол. 3:1–17; 1 Пет. 1:13–16", text: "Освящение связано с принадлежностью Богу и преображением жизни. Отказ от старых привычек, возрастание в любви и прощение не покупают спасение, но выражают новую жизнь. Если падаешь, не оправдывай грех и не впадай в отчаяние: обращайся к Богу и принимай помощь.", task: "Выбери одну привычку, которую необходимо оставить, и одну добрую привычку взамен.", question: "Как благодать и ответственность связаны в моей жизни?", prayer: "Господь, формируй во мне характер Христа." },
  { title: "Церковь, служение и свидетельство", reading: "Деян. 2:42–47; 1 Кор. 12:12–27; Мф. 28:18–20; 1 Пет. 4:10–11", text: "Ученичество продолжается в общине: совместная молитва, наставление, служение и взаимная забота. Свидетельство о Христе соединяет истину с любовью и уважением к людям. Каждый дар — возможность послужить ближнему, а не доказать собственную значимость.", task: "Найди возможность помочь человеку и расскажи о своей вере тому, кто готов слушать.", question: "Что значит служить из любви, а не ради признания?", prayer: "Иисус, помоги мне жить для Твоей славы и верно заботиться о людях." },
] as const;

const storageKey = "christinyou:discipleship:progress:v1";

export default function DiscipleshipPage() {
  const [done, setDone] = useState<number[]>([]);
  const [active, setActive] = useState(0);
  const [ready, setReady] = useState(false);
  const [storageOk, setStorageOk] = useState(true);
  useEffect(() => {
    try {
      const raw: unknown = JSON.parse(window.localStorage.getItem(storageKey) ?? "[]");
      const saved = Array.isArray(raw) ? [...new Set(raw.filter((n): n is number => typeof n === "number" && Number.isInteger(n) && n >= 0 && n < lessons.length))] : [];
      setDone(saved);
      const next = lessons.findIndex((_, i) => !saved.includes(i));
      setActive(next < 0 ? 0 : next);
    } catch { setStorageOk(false); }
    setReady(true);
  }, []);
  function toggle() {
    const next = done.includes(active) ? done.filter(i => i !== active) : [...done, active].sort((a,b) => a-b);
    setDone(next);
    try { window.localStorage.setItem(storageKey, JSON.stringify(next)); }
    catch { setStorageOk(false); }
  }
  const lesson = lessons[active];
  const completed = done.includes(active);
  return (
    <main className="school-page">
      <style>{
        '.school-page{max-width:1080px;margin:auto;padding:36px 20px 72px;color:var(--ink)}.school-page a{color:var(--accent-ink);text-decoration:underline;text-underline-offset:4px}.school-page h1{font-size:clamp(2rem,5vw,3.8rem);line-height:1.13;margin:20px 0 12px}.school-page h2{font-size:clamp(1.45rem,3vw,2rem);line-height:1.25;margin:0 0 18px}.school-page h3{margin:24px 0 8px;font-size:1.08rem}.school-page p{line-height:1.75;margin:10px 0}.school-panel{background:var(--card);border:1px solid var(--line);border-radius:20px;padding:24px;margin-top:24px;box-shadow:0 8px 26px #49310c0b}.school-grid{display:grid;grid-template-columns: minmax(0,1fr) minmax(0,2fr);gap:20px;align-items:start}.school-nav{display:grid;gap:8px}.school-button{display:block;width:100%;text-align:left;background:var(--card);border:1px solid var(--line);padding:12px 14px;border-radius:12px;color:var(--ink);cursor:pointer;font:inherit;line-height:1.4}.school-button[aria-current=step]{background:var(--peach);border-color:var(--accent);font-weight:600}.school-primary{background:#77501d;color:white;border:1px solid #77501d;font-weight:600;text-align:center}.school-button:focus-visible,.school-page a:focus-visible{outline:3px solid #ad7b31;outline-offset:3px}.school-button:disabled{opacity:.5;cursor:default}.school-actions{display:flex;gap:10px;flex-wrap:wrap;margin-top:20px}.school-actions button{width:auto;flex:1;min-width:120px}.school-progress{width:100%;height:14px;accent-color:var(--accent)}.school-reading{padding:14px;background:var(--card);border-radius:12px}.school-note{font-size:.9rem;color:var(--muted)}.school-page blockquote{margin:12px 0;padding-left:14px;border-left:3px solid #bb9457}.school-page ol{margin:0;padding:0;list-style:none}@media(max-width:720px){.school-grid{grid-template-columns:1fr}.school-panel{padding:18px}.school-page{padding:24px 14px 52px}}'
      }</style>
      <Link href="/">← На главную</Link>
      <h1>Школа для новообращённых</h1>
      <p>Восемь уроков о следовании Иисусу Христу — от Евангелия до жизни в Духе и служения ближним.</p>
      <p>Начальный путь ученичества. Текстовые конспекты — черновики для знакомства с Писанием; личные видео и аудиоуроки Даниила будут появляться по мере публикации. Богословская проверка всех конспектов пока не подтверждена.</p>
      <p><Link href="/account?view=school">Продолжить в Академии жизни во Христе →</Link></p>
      <p><Link href="/b/poznakom-sya-s-iisusom">Познакомься с Иисусом: полный учебный материал</Link></p>
      <section className="school-panel" aria-labelledby="progress-title">
        <h2 id="progress-title">Мой прогресс</h2>
        <p aria-live="polite">{done.length} из {lessons.length} уроков · {Math.round(done.length / lessons.length * 100)}%</p>
        <progress className="school-progress" value={done.length} max={lessons.length} aria-label="Прогресс обучения" />
        <p className="school-note">{storageOk ? "Отметки сохраняются только в этом браузере, без регистрации." : "Хранилище браузера недоступно: отметки могут исчезнуть при закрытии страницы."} Прохождение курса не является мерой твоей ценности перед Богом.</p>
        {done.length === lessons.length && <p role="status">Все уроки пройдены! Продолжай применять Божье Слово в жизни и общине.</p>}
      </section>
      <div className="school-grid">
        <nav className="school-panel school-nav" aria-label="Программа курса">
          <h2>Программа</h2>
          {lessons.map((item, i) => <button key={item.title} type="button" className="school-button" aria-current={active === i ? "step" : undefined} onClick={() => setActive(i)}>{i+1}. {item.title}{done.includes(i) ? " ✓" : ""}</button>)}
        </nav>
        <article className="school-panel" aria-labelledby="lesson-title">
          <p className="school-note">Урок {active+1} из {lessons.length}</p>
          <h2 id="lesson-title">{lesson.title}</h2>
          <LessonMedia key={active} lessonId={"academy:discipleship-intro:"+String(active+1)}/>
          <p className="school-reading"><strong>Читать Писание:</strong> {lesson.reading}</p>
          <p>{lesson.text}</p>
          <h3>Практическое задание</h3><p>{lesson.task}</p>
          <h3>Вопрос для размышления</h3><p>{lesson.question}</p>
          <h3>Молитва</h3><blockquote>{lesson.prayer}</blockquote>
          <button type="button" className="school-button school-primary" disabled={!ready} aria-pressed={completed} onClick={toggle}>{completed ? "✓ Урок пройден · снять отметку" : "Отметить урок пройденным"}</button>
          <div className="school-actions"><button type="button" className="school-button" disabled={active === 0} onClick={() => setActive(active-1)}>← Предыдущий</button><button type="button" className="school-button" disabled={active === lessons.length-1} onClick={() => setActive(active+1)}>Следующий →</button></div>
        </article>
      </div>
    </main>
  );
}
