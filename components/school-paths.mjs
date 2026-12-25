// The same published catalogue and IDs are used by the school and account.
export const schoolPaths = [
  {id:"union",title:"Единение со Христом",description:"Главный путь: новая жизнь, сыновство, жизнь в Духе и участие в Божественной жизни.",art:4,tone:"sage",courses:["union","participation","new-life","life-in-christ","spirit","authority"]},
  {id:"beginners",title:"Школа для новообращённых",description:"Начни с Евангелия, молитвы, Писания и первых шагов ученичества.",art:1,tone:"peach",courses:["new","disciple"]},
  {id:"ministry",title:"Школа для начинающих служителей",description:"Служение из любви: характер, наставничество, проповедь и евангелизация.",art:5,tone:"blue",courses:["leader-start","leaders","leader-advanced","pastor-practice","youth-practice","evangelism","preaching","pastoral-epistles","gifts-school"]},
  {id:"care",title:"Школа душепопечения",description:"Внимательно заботиться о человеке, слушать и поддерживать в любви Христа.",art:3,tone:"rose",courses:["care","care-deep","healing"]},
  {id:"scripture",title:"Библейская академия",description:"Толкование Писания, богословие, наследие Церкви и изучение библейских посланий.",art:2,tone:"plum",courses:["systematic","exegesis","hermeneutics","patristics","romans","ephesians","galatians","colossians","prayer-school"]}
]
export function schoolSummary(catalog) {
  return {courses:catalog.length,lessons:catalog.reduce((n,c)=>n+c.lessons.length,0),
    paths:schoolPaths.map(path=>{
      const courses=catalog.filter(c=>path.courses.includes(c.id))
      return {...path,programCount:courses.length,lessonCount:courses.reduce((n,c)=>n+c.lessons.length,0)}
    })
  }
}
export function schoolSection({section,lesson,course,track}) {
  if(lesson||course||track)return "programs"
  return ["programs","intro","achievements","bible","legacy"].includes(section)?section:"home"
}
export const schoolLessonLink = id => "/academy?section=programs&lesson="+encodeURIComponent(id)
