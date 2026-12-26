export type PreviewKind="style"|"format"|"font"|"shape"|"pattern"|"harmony"|"theme"|"motion"|"sound"|"decoration"|"holiday"|"invite"
export type PreviewPrefs={format:string;font:string;shape:string;pattern:string;harmony:string;decoration:boolean;invite:string}
export type PreviewContext={night:boolean;automatic:boolean;motionOff:boolean;sound:boolean;holidayEnabled:boolean;holiday:string|null}
export const invitationExamples:Record<string,{title:string;text:string;sample:string}>
export function invitationExample(value:unknown):{title:string;text:string;sample:string}
export function previewDescription(kind:PreviewKind,prefs:PreviewPrefs,context:PreviewContext):string
