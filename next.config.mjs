// Static export so the app can be hosted on GitHub Pages; the repo sub-path is injected by CI only.
const basePath = process.env.PAGES_BASEPATH ?? "";
export default { reactStrictMode: true, output: "export", basePath, env: { NEXT_PUBLIC_BASEPATH: basePath }, images: { unoptimized: true } };
