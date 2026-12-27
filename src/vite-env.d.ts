/// <reference types="vite/client" />
/// <reference types="vite-plugin-pwa/client" />

declare module "*?raw" {
  const content: string;
  export default content;
}

declare module "*.mdx" {
  import type { MDXProps } from "mdx/types";
  const MDXComponent: (props: MDXProps) => JSX.Element;
  export default MDXComponent;
}
