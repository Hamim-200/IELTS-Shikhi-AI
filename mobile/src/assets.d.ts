// Files that Expo turns into a number when the app is built.
declare module "*.ttf" {
  const file: number;
  export default file;
}
declare module "*.wav" {
  const file: number;
  export default file;
}
