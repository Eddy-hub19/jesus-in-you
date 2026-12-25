import type {Place} from "./bible-navigation.mjs"
export type Translation="synodal"|"rob"
type Edition={id:Translation;name:string;short:string;source:string;credit:string}
export const RUSSIAN_EDITIONS:Edition[]
export function translationOf(value:unknown):Translation
export function editionInfo(value:unknown):Edition
export const TRANSLATION_KEY:string
export function passageHref(place:Place,edition:unknown,route?:string):string
export function referenceFor(reference:string,edition:unknown):string
export function savedReference(reference:string):{reference:string;translation:Translation}
