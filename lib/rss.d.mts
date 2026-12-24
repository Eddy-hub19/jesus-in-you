export type FeedItem = {title:string;href:string;description:string;date:string}
export function xmlEscape(value:unknown):string
export function feedItems(items:FeedItem[],limit?:number):FeedItem[]
export function renderRss(options:{title:string;description:string;site:string;self:string;items:FeedItem[]}):string
