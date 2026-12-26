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
