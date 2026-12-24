export function validCoordinates(lat, lon) {
  return typeof lat === "number" && typeof lon === "number" && Number.isFinite(lat) && Number.isFinite(lon) && Math.abs(lat) <= 90 && Math.abs(lon) <= 180
}
export function parseCoordinates(lat, lon) {
  if (typeof lat !== "string" || typeof lon !== "string" || !lat.trim() || !lon.trim()) return null
  const a = Number(lat), b = Number(lon)
  return validCoordinates(a,b) ? {lat:a, lon:b} : null
}
const escape = s => String(s).replace(/\\/g,"\\\\").replace(/\r?\n/g,"\\n").replace(/;/g,"\\;").replace(/,/g,"\\,")
function fold(line) {
  const enc = new TextEncoder()
  let out = "", bytes = 0
  for (const char of line) {
    const n = enc.encode(char).length
    if (bytes + n > 75) { out += "\r\n "; bytes = 1 }
    out += char; bytes += n
  }
  return out
}
export function eventCalendar(event, now = new Date()) {
  if (!event || !/^\d{4}-\d{2}-\d{2}$/.test(event.date)) return null
  const date = new Date(event.date + "T12:00:00Z")
  if (!Number.isFinite(date.getTime()) || date.toISOString().slice(0,10) !== event.date) return null
  const timed = /^([01]\d|2[0-3]):[0-5]\d$/.test(event.time || "")
  const stamp = now.toISOString().replace(/[-:]/g,"").replace(/\.\d{3}/,"")
  const day = event.date.replace(/-/g,"")
  const lines = ["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//Christ in You//Ministry//RU","CALSCALE:GREGORIAN"]
  if (timed) lines.push("BEGIN:VTIMEZONE","TZID:Europe/Rome","BEGIN:DAYLIGHT","DTSTART:19700329T020000","RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=-1SU","TZOFFSETFROM:+0100","TZOFFSETTO:+0200","END:DAYLIGHT","BEGIN:STANDARD","DTSTART:19701025T030000","RRULE:FREQ=YEARLY;BYMONTH=10;BYDAY=-1SU","TZOFFSETFROM:+0200","TZOFFSETTO:+0100","END:STANDARD","END:VTIMEZONE")
  lines.push("BEGIN:VEVENT","UID:"+escape(event.id)+"@christinyou.vercel.app","DTSTAMP:"+stamp,
    timed ? "DTSTART;TZID=Europe/Rome:"+day+"T"+event.time.replace(":","")+"00" : "DTSTART;VALUE=DATE:"+day,
    "SUMMARY:"+escape(event.title))
  if (event.place) lines.push("LOCATION:"+escape(event.place))
  if (event.description) lines.push("DESCRIPTION:"+escape(event.description))
  if (event.url && /^https:\/\//.test(event.url)) lines.push("URL:"+event.url.replace(/[\r\n]/g,""))
  lines.push("END:VEVENT","END:VCALENDAR")
  return lines.map(fold).join("\r\n")+"\r\n"
}
