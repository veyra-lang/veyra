import type {Child} from './jsx-runtime.mjs'
export {createElement,Fragment} from './jsx-runtime.mjs'
export type Stats={moves:number;created:number;removed:number;text:number;updates:number}
export function createRoot(container:Element):{render(view:Child):Stats;unmount():void;readonly stats:Stats}
export function useState<T>(initial:T|(()=>T)):[T,(v:T|((current:T)=>T))=>void]
export function useReducer<T,A>(reducer:(current:T,action:A)=>T,initial:T):[T,(action:A)=>void]
export function useReducer<T,A,I>(reducer:(current:T,action:A)=>T,initial:I,init:(arg:I)=>T):[T,(action:A)=>void]
export function useRef<T>(initial:T):{current:T}
export function useMemo<T>(create:()=>T,inputs?:readonly unknown[]):T
export function useCallback<F extends (...args:never[])=>unknown>(callback:F,inputs?:readonly unknown[]):F
export function useLayoutEffect(create:()=>void|(()=>void),inputs?:readonly unknown[]):void
export function useEffect(create:()=>void|(()=>void),inputs?:readonly unknown[]):void
