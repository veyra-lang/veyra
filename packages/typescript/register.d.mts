export function register(): { deregister(): void }
declare const hooks: ReturnType<typeof register>
export default hooks
