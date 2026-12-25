export type Holiday = "christmas"|"newyear"|"epiphany"|"palm"|"goodfriday"|"easter"|"ascension"|"pentecost"
export function easterSunday(year:number): {month:number; day:number}
export function holidayFor(date:Date): Holiday|null
