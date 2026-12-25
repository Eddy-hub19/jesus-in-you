// Civil/Gregorian dates, evaluated in the visitor's local calendar.
// Paschal dates use the Gregorian computus; fixed dates use the civil calendar.
const DAY=86400000
function civil(year,month,day){return Date.UTC(year,month-1,day)}
export function easterSunday(year){
  const a=year%19,b=Math.floor(year/100),c=year%100,d=Math.floor(b/4),e=b%4
  const f=Math.floor((b+8)/25),g=Math.floor((b-f+1)/3)
  const h=(19*a+b-d-g+15)%30,i=Math.floor(c/4),k=c%4
  const l=(32+2*e+2*i-h-k)%7,m=Math.floor((a+11*h+22*l)/451)
  const n=h+l-7*m+114
  return {month:Math.floor(n/31),day:n%31+1}
}
export function holidayFor(date){
  const year=date.getFullYear(),month=date.getMonth()+1,day=date.getDate()
  if(month===12&&day>=24&&day<=26)return "christmas"
  if((month===12&&day===31)||(month===1&&day<=2))return "newyear"
  if(month===1&&day===6)return "epiphany"
  const easter=easterSunday(year)
  const offset=(civil(year,month,day)-civil(year,easter.month,easter.day))/DAY
  if(offset===-7)return "palm"
  if(offset===-2)return "goodfriday"
  if(offset>=0&&offset<=1)return "easter"
  if(offset===39)return "ascension"
  if(offset===49)return "pentecost"
  return null
}
