// Типы и константы историй без серверных импортов (безопасно для клиентских компонентов).
export type Place = "hero" | "cards" | "about" | "ministry" | "blog" | "questions" | "support" | "donate" | "end"
// Где на главной стоит история. Список идёт сверху вниз, в порядке блоков на странице.
export const PLACES: [Place, string][] = [
  ["hero", "После главного экрана"],
  ["cards", "После блоков под главным экраном"],
  ["about", "После «Обо мне»"],
  ["ministry", "После «Служения»"],
  ["blog", "После блога"],
  ["questions", "После «Вопросов»"],
  ["support", "Перед «Поддержать»"],
  ["donate", "После «Поддержать»"],
  ["end", "В самом конце"],
]
// Цвет секции истории: пять вариантов в стиле сайта
export type Theme = "peach" | "coral" | "cocoa" | "sage" | "sky"
export const THEMES: [Theme, string, string][] = [
  ["peach", "Персик", "linear-gradient(135deg,#FDEEE3,#F6D2BB)"],
  ["coral", "Коралл", "linear-gradient(135deg,#E58A62,#D3694A)"],
  ["cocoa", "Какао", "linear-gradient(135deg,#4A382D,#241B16)"],
  ["sage", "Шалфей", "linear-gradient(135deg,#7FA286,#4F7A5C)"],
  ["sky", "Небо", "linear-gradient(135deg,#6F9FCB,#3F6E9E)"],
]
export type Story = { label: string; title: string; preview: string; body: string; art?: string; artImg?: { path: string; url: string }; place?: Place; theme?: Theme }
export const MAX_STORIES = 7

// Свои текстовые секции (как «Обо мне»): заголовок и текст, ставятся в выбранное место главной.
export type SecTheme = Theme | "plain"
export const SEC_THEMES: [SecTheme, string, string][] = [["plain", "Без фона", "#FFFDF9"], ...THEMES]
export type Section = { title: string; body: string; place?: Place; theme?: SecTheme }

// Цвет карточек блога (один на все посты)
export type PostTheme = "plain" | Theme
export const POST_THEMES: [PostTheme, string, string][] = SEC_THEMES
export const MAX_SECTIONS = 3
