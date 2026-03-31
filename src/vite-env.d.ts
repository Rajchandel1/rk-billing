/// <reference types="vite/client" />

declare module '*.ttf?url' {
  const url: string;
  export default url;
}

declare module '*.ttf' {
  const src: string;
  export default src;
}
