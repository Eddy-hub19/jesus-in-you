export type HarmonyMode="mono"|"analogous"|"triad"
export type HarmonyTone={surface:string;edge:string;ink:string;link:string}
export function blend(a:string,b:string,t:number):string
export function contrastRatio(a:string,b:string):number
export function createHarmony(options:{accent:string;background?:string;light:string;dark:string;night?:boolean;scheme?:HarmonyMode}):{page:string;card:string;ink:string;muted:string;link:string;button:string;focus:string;tones:HarmonyTone[];edge:string}
