export function monthGrid(year,month) {
  if(!Number.isInteger(year)||!Number.isInteger(month)||year<1900||year>9999||month<1||month>12)return []
  const start=new Date(Date.UTC(year,month-1,1))
  const offset=(start.getUTCDay()+6)%7
  const days=new Date(Date.UTC(year,month,0)).getUTCDate()
  return Array.from({length:Math.ceil((offset+days)/7)*7},(_,i)=>{
    const day=i-offset+1
    return day<1||day>days?null:year+"-"+String(month).padStart(2,"0")+"-"+String(day).padStart(2,"0")
  })
}
export function shiftMonth(year,month,delta) {
  const d=new Date(Date.UTC(year,month-1+delta,1))
  return {year:d.getUTCFullYear(),month:d.getUTCMonth()+1}
}
