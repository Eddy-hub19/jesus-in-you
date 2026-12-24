export function validCoordinates(lat: unknown, lon: unknown): boolean
export function parseCoordinates(lat: string, lon: string): {lat:number;lon:number} | null
export function eventCalendar(event: {id:string;title:string;date:string;time:string;place:string;description:string;url:string}, now?: Date): string | null
