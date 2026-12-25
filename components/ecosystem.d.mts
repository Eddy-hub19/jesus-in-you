export type SpaceId = "ministry"|"community"|"school"|"bible"
export const spaces: ReadonlyArray<{id:SpaceId;href:string;label:string;short:string;icon:string}>
export function spaceFor(path:string,search?:string):SpaceId
export const CHAPTERS_KEY:string
export function parseReadChapters(value:string|null):string[]
