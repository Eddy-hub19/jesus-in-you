export type DialogueChoice={label:string;next:string}
export type DialogueLink={label:string;href:string}
export type DialogueScene={title:string;text:string;image:number;choices?:DialogueChoice[];link?:DialogueLink;extra?:DialogueLink}
export const DIALOGUE_EVENT:string
export const scenes:Record<string,DialogueScene>
export function dialogueScene(id:string):DialogueScene
export function dialogueChoose(history:string[],next:string):string[]
