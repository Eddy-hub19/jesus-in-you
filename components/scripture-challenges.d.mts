export type ScriptureQuestion={id:string;quote:string;choices:string[];answer:string;book:number;code:string;chapter:number;verse:number;reference:string;href:string}
export const referenceQuestions:ScriptureQuestion[]
export const speakerQuestions:ScriptureQuestion[]
export function questionsFor(mode:"reference"|"speaker"):ScriptureQuestion[]
export function answerScripture(question:ScriptureQuestion,choice:string):{correct:boolean;answer:string;reference:string;href:string}|null
