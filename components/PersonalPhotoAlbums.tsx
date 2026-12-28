import MinistryGallery from "./MinistryGallery"
import styles from "./PersonalPhotoAlbums.module.css"

const base = "/img/personal-gallery-"
const photo = (name: string, alt: string) => ({ src: base + name + ".webp", alt })

const albums = [
  {
    id: "life-moments",
    title: "Моменты жизни",
    description: "Портреты, встречи и кадры из повседневной жизни.",
    photos: [
      photo("outdoor-group", "Совместный снимок на природе, на фоне гор"),
      photo("portrait-cross", "Портрет на фоне креста с красной тканью"),
      photo("low-angle", "Снимок снизу в светлом зале"),
      photo("20261228-5f6dc3f9", "Совместное селфи в светлом зале"),
      photo("20261228-img_4923", "Селфи с друзьями в торговом центре"),
      photo("20261228-img_5005", "Портрет на фоне красной ткани и креста"),
      photo("20261228-img_5448", "Совместное фото на фоне яркой ткани"),
      photo("20261228-img_9048", "Портрет рядом с изображением Христа"),
      photo("20261228-img_9359", "Портрет на кожаном диване"),
      photo("20261228-img_9362", "Фото с другом на диване"),
      photo("20261228-img_9940", "Селфи вдвоём в кинозале"),
    ],
  },
  {
    id: "behind-the-camera",
    title: "За кадром",
    description: "Фотосъёмка торжества на открытом воздухе — несколько моментов с камерой в руках.",
    photos: [
      photo("camera-close", "Фотосъёмка торжества через объектив"),
      photo("camera-low-angle", "Фотосъёмка с нижней точки"),
      photo("camera-wave", "Приветствие с фотоаппаратом"),
      photo("camera-in-action", "Работа с фотоаппаратом"),
      photo("celebration-wide", "Общий план торжества и фотографа"),
      photo("celebration-close", "Съёмка торжества вблизи"),
      photo("camera-break", "Пауза между кадрами"),
      photo("camera-portrait", "С фотоаппаратом в руках"),
    ],
  },
  {
    id: "church-life",
    title: "Церковная жизнь",
    description: "Кадры прославления и общих встреч.",
    photos: [
      photo("worship-hall", "Зал и музыкальная группа во время прославления"),
      photo("worship-stage", "Прославление на сцене"),
      photo("circle-wide", "Участники встречи сидят в кругу в зале с флагами"),
      photo("circle-talk", "Выступающий в центре круга обращается к участникам"),
      photo("circle-listeners", "Встреча в зале с изображением Христа на стене"),
      photo("20261228-img_5105", "Причастие в церкви"),
      photo("20261228-img_7792", "Выступление в церковном зале"),
      photo("20261228-img_8002", "Участники церковной встречи"),
      photo("20261228-img_0277", "Воскресное причастие"),
    ],
  },
  {
    id: "fellowship",
    title: "Встречи и общение",
    description: "Разговоры, совместные встречи и фотографии на память.",
    photos: [
      photo("group-conversation", "Разговор в кругу участников встречи"),
      photo("group-meeting", "Совместная фотография участников встречи"),
      photo("group-smiles", "Улыбки на совместной фотографии"),
      photo("hands-together", "Двое сидят рядом, склонив головы и держась за руки"),
      photo("hands-close", "Соединённые руки крупным планом во время встречи"),
      photo("table-friends", "Четверо за столиком у окна"),
      photo("table-evening", "Ещё один кадр за общим столом у вечернего окна"),
      photo("seated-together", "Совместное селфи на фоне витража"),
      photo("20261228-02b7e9e8", "Встреча за общим столом"),
      photo("20261228-3d1f5b95", "Друзья на веранде"),
      photo("20261228-628e33a6", "Совместный снимок под деревянным навесом"),
      photo("20261228-8d48248f", "Общение за столом на свежем воздухе"),
      photo("20261228-aec055aa", "Дружеская встреча в саду"),
      photo("20261228-img_3439", "Домашняя встреча за столом"),
      photo("20261228-img_3551", "Совместный ужин"),
      photo("20261228-img_3553", "Ещё один кадр совместного ужина"),
      photo("20261228-img_3618", "Общая фотография на прогулке"),
      photo("20261228-img_3663", "Встреча за домашним столом"),
      photo("20261228-img_5115", "Совместный снимок в зале"),
      photo("20261228-img_7953", "Обед в кругу друзей"),
      photo("20261228-img_9357", "Друзья в кинозале"),
      photo("20261228-img_9367", "Общий снимок в ресторане"),
      photo("20261228-616bbc5c", "Общение за большим столом"),
      photo("20261228-c11f93b9", "Совместная фотография домашней встречи"),
      photo("20261228-temp_image_4f5", "Групповая фотография в гостиной"),
      photo("20261228-023a7906", "Друзья у озера на фоне гор"),
      photo("20261228-img_0610", "Совместное селфи в церковном зале"),
    ],
  },
  {
    id: "bible-and-faith",
    title: "Библия и вера",
    description: "Библия, символы веры и материалы библейского обучения.",
    photos: [
      photo("bible-and-menorah", "Библия на итальянском языке и семисвечник"),
      photo("bible-course-cover", "Обложка базового курса Accademia Biblica церкви Amore e Guarigione"),
      photo("cross-warm", "Декоративный крест над раскрытой книгой в тёплом свете"),
      photo("cross-blue", "Декоративный крест в голубом свете"),
      photo("cross-lavender", "Декоративный крест в сиреневом свете"),
      photo("20261228-img_0324", "Настенная картина с изображением Христа"),
    ],
  },
  {
    id: "sermons",
    title: "Проповеди и учения",
    description: "Кадры проповедей, библейского учения и выступлений в церкви.",
    photos: [
      photo("20261228-9ec58913", "Проповедь с микрофоном"),
      photo("20261228-img_4513", "Проповедь в церковном зале"),
      photo("20261228-img_4514", "Общий план проповеди"),
      photo("20261228-img_4515", "Выступление у кафедры"),
      photo("20261228-img_4517", "Выступление с микрофоном"),
      photo("20261228-img_4522", "Проповедь с переводом"),
      photo("20261228-img_4523", "Проповедь перед собранием"),
      photo("20261228-img_9090", "Учение у кафедры на фоне креста"),
      photo("20261228-img_9125", "Проповедь — вид из зала"),
      photo("20261228-img_9827", "Слово о спасении"),
      photo("20261228-e69bd021", "Проповедь о Божьей воле"),
      photo("20261228-img_0276", "Учение о благодати и духовном росте"),
      photo("20261228-img_9954", "Совместное выступление у кафедры"),
      photo("20261228-img_0214", "Проповедь у прозрачной кафедры"),
    ],
  },
  {
    id: "outreach",
    title: "Евангелизация и уличные встречи",
    description: "Встречи и общение за пределами церковного зала.",
    photos: [
      photo("20261228-img_5411", "Беседа на улице Венеции во время карнавала"),
      photo("20261228-img_5412", "Разговор с человеком в карнавальном костюме"),
      photo("20261228-img_5413", "Разговор на площади Сан-Марко"),
      photo("20261228-img_5414", "Общение с прохожими на площади"),
      photo("20261228-img_5432", "Беседа на остановке"),
      photo("20261228-img_5433", "Ещё один кадр беседы во время карнавала"),
    ],
  },
  {
    id: "baptism",
    title: "Водное крещение",
    description: "Кадры у воды и совместные фотографии.",
    photos: [
      photo("20261228-053b307c", "Участники встречи в морской воде"),
      photo("20261228-383cd6e8", "Общий план крещения в море"),
      photo("20261228-50144377", "Встреча у берега моря"),
      photo("20261228-a01aef46", "Молитва у моря"),
      photo("20261228-ba181a5d", "Участники крещения у берега"),
      photo("20261228-img_8521", "Общая фотография у моря"),
    ],
  },
  {
    id: "prayer",
    title: "Молитва и служение",
    description: "Моменты совместной молитвы и служения друг другу.",
    photos: [
      photo("20261228-img_7982", "Объятие во время встречи"),
      photo("20261228-img_7983", "Молитва в церковном зале"),
      photo("20261228-img_8902", "Совместная молитва"),
      photo("20261228-img_8903", "Молитва с возложением рук"),
      photo("20261228-img_8916", "Омовение ног"),
    ],
  },
  {
    id: "sports",
    title: "Спорт и дружба",
    description: "Совместные спортивные встречи и командные фотографии.",
    photos: [
      photo("20261228-51764a86", "Групповая фотография на футбольном поле"),
      photo("20261228-74d8e92b", "Команда после футбольной встречи"),
      photo("20261228-e382ccd4", "Общий снимок на футбольном поле"),
    ],
  },
] as const

export function PersonalPhotoAlbums() {
  return <section className={styles.albums} aria-labelledby="personal-albums-title">
    <h2 id="personal-albums-title">Мои фотоальбомы</h2>
    <nav className={styles.albumNav} aria-label="Фотоальбомы">
      {albums.map(album => <a key={album.id} href={"#" + album.id} className={styles.albumLink}>{album.title} <span>({album.photos.length})</span></a>)}
    </nav>
    {albums.map(album => <section key={album.id} id={album.id} className={styles.album} aria-labelledby={album.id + "-title"}>
      <h3 id={album.id + "-title"}>{album.title}</h3>
      <p>{album.description}</p>
      <MinistryGallery photos={[...album.photos]} presentation />
    </section>)}
  </section>
}

export default function PersonalAlbumPreview({ context }: {context: "about" | "ministry" | "testimonies"}) {
  const album = context === "ministry" ? albums[2] : context === "testimonies" ? albums[4] : albums[0]
  const title = context === "testimonies" ? "Фотоальбом: Библия и вера" : album.title
  return <section className={styles.preview} aria-label={title}>
    <a className={styles.cover} href={"/gallery#" + album.id} aria-label={"Открыть фотоальбом: " + album.title}>
      <img src={album.photos[0].src} alt={album.photos[0].alt} width={context === "testimonies" ? 810 : 1440} height={context === "ministry" ? 810 : context === "testimonies" ? 1440 : 1080} loading="lazy" decoding="async" />
    </a>
    <div className={styles.previewText}>
      <h2>{title}</h2>
      <p>{album.description}</p>
      <a className={styles.albumLink} href={"/gallery#" + album.id}>Смотреть фотоальбом →</a>
      <a className="textlink" href="/gallery">Все фотографии →</a>
    </div>
  </section>
}
