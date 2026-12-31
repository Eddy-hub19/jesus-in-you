import {spaces} from "./ecosystem.mjs"
import Quiz from "./Quiz"
import ToTop from "./ToTop"
import BurgerMenu from "./BurgerMenu"
import Lightbox from "./Lightbox"
import {SUPPORT_EMAIL,SUPPORT_URL} from "./support-answers.mjs"

export function Sprite() {
  return (
      <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true">
      <symbol id="i-spark" viewBox="0 0 24 24">
        <path
          d="M12 1.5c.9 6.6 3.9 9.6 10.5 10.5-6.6.9-9.6 3.9-10.5 10.5C11.1 16 8.1 13 1.5 12 8.1 11.1 11.1 8.1 12 1.5Z"
        />
      </symbol>
      <symbol id="i-arrow" viewBox="0 0 24 24">
        <path
          d="M5 12h14M13 6l6 6-6 6"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </symbol>
      <symbol id="i-up" viewBox="0 0 24 24">
        <path
          d="M7 17 17 7M8 7h9v9"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </symbol>
      <symbol id="i-chat" viewBox="0 0 48 48">
        <g fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
          <path
            d="M20 8C11.7 8 5 13.4 5 20c0 3.2 1.6 6.1 4.2 8.2L8 35l6.2-3c1.8.6 3.8 1 5.8 1 8.3 0 15-5.400 15-12S28.300 8 20 8Z"
          />
          <path
            d="M36 20.500c4.200 1.300 7 4.500 7 8.200 0 2.400-1.200 4.600-3.200 6.200L41 41l-5-2.400c-1.400.5-2.900.8-4.500.8-3.700 0-7-1.500-9-3.900"
          />
        </g>
      </symbol>
      <symbol id="i-doc" viewBox="0 0 24 24">
        <g fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
          <path d="M6 3h8l4 4v14H6z" />
          <path d="M14 3v4h4M9 12h6M9 16h6" />
        </g>
      </symbol>
    </svg>
  )
}

export function Header({ base = "" }: { base?: string }) {
  return (
      <header className="header" id="top">
      <div className="container header__in">
        <a href={`${base}#top`} className="logo" aria-label="Христос в тебе — на главную">
          <span className="logo__mark" aria-hidden="true"><img src="/img/logo-heart.png" alt="" width="44" height="44" /></span>
          <span>Христос в тебе<span className="dot">.</span></span>
        </a>
        <nav className="nav" aria-label="Основное меню" style={{columnGap:"clamp(8px,1.6vw,24px)"}}>
          {spaces.map(space=><a key={space.id} href={space.href}>{space.label}</a>)}
        </nav>
        <a className="btn btn--dark header__write" href="https://t.me/daniilbielikov" aria-label="Написать мне в Telegram"
          >Написать мне <svg className="arr" aria-hidden="true"><use href="#i-up" /></svg
        ></a>
        <BurgerMenu base={base} />
      </div>
    </header>
  )
}

export function Footer({ base = "" }: { base?: string }) {
  return (
      <footer className="footer" id="footer">
      <div className="container footer__in">
        <a href={`${base}#top`} className="logo" aria-label="Христос в тебе — наверх">
          <span className="logo__mark" aria-hidden="true"><img src="/img/logo-heart.png" alt="" width="44" height="44" /></span>
          <span>Христос в тебе<span className="dot">.</span></span>
        </a>
        <nav className="fnav" aria-label="Меню в подвале">
          <a href="/?tour=1#site-tour">Знакомство с сайтом</a>
          <a href="/install">Установить приложение</a>
          <a href="/ministry">Обо мне и служение</a>
          <a href="/faith">Во что я верю</a>
          <a href="/about">Мой путь с Богом</a>
          <a href="/my-testimonies">Мои свидетельства</a>
          <a href={`${base}#blog`}>Блог</a>

          <a href="/search">Поиск</a>
          <a href="/books">Книги</a>
          <a href="/bible">Библия</a>
          <a href="/account">Моё пространство</a>
          <a href="/academy">Школа единения со Христом</a>
          <a href="/media">Медиатека</a>
          <a href="/topics">Карта тем</a>
          <a href="/sermons">Проповеди</a>
          <a href="/saved">Моя библиотека</a>
          <a href="/worship">Прославление</a>
          <a href="/feeds">RSS-подписки</a>
          <a href="/language/uk" lang="uk">Українська</a><a href="/language/it" lang="it">Italiano</a><a href="/language/en" lang="en">English</a>
          <a href="/contact">Связаться</a>
          <a href={SUPPORT_URL}>Техподдержка</a>
          <a href={"mailto:"+SUPPORT_EMAIL} style={{overflowWrap:"anywhere"}}>{SUPPORT_EMAIL}</a>
          <a href={`${base}#support`}>Поддержать</a
          >
        </nav>
        <div className="social">
          
          <a href="https://t.me/daniilbielikov" target="_blank" rel="noopener noreferrer" aria-label="Telegram"
            ><svg viewBox="0 0 24 24" fill="currentColor">
              <path
                d="M21.900 4.300 18.700 19.400c-.2 1-.8 1.300-1.700.8l-4.700-3.500-2.300 2.200c-.3.300-.5.500-1 .5l.3-4.800 8.700-7.900c.4-.3-.1-.5-.6-.2L6.600 13.300 2 11.900c-1-.3-1-1 .2-1.500L20.200 3.500c.8-.3 1.600.2 1.700.8Z"
              /></svg
          ></a>
          <a href="https://www.instagram.com/daniil.bielikov56" target="_blank" rel="noopener noreferrer" aria-label="Instagram"
            ><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="3" y="3" width="18" height="18" rx="5.500" />
              <circle cx="12" cy="12" r="4.200" />
              <circle cx="17.300" cy="6.700" r="1" fill="currentColor" stroke="none" /></svg
          ></a>
          
          <a href="https://www.tiktok.com/@godsgracewithme" target="_blank" rel="noopener noreferrer" aria-label="TikTok"
            ><svg viewBox="0 0 24 24" fill="currentColor">
              <path
                d="M16.600 2h-3.200v13.400a2.800 2.800 0 1 1-2.800-2.800c.3 0 .6 0 .8.100V9.400a6 6 0 0 0-.8-.1 6 6 0 1 0 6 6V8.800a7.600 7.600 0 0 0 4.400 1.400V7a4.400 4.400 0 0 1-4.400-5Z"
              /></svg
          ></a>
        </div>
      </div>
    </footer>
  )
}

export const MainScript = () => (
  <>
    <Quiz />
    <ToTop />
    <Lightbox />
  </>
)
