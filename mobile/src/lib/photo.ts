import { ImageManipulator, SaveFormat } from "expo-image-manipulator";
import * as ImagePicker from "expo-image-picker";

const LIMIT = 900_000; // The website takes at most 1 MB in one request.

async function pick(from: "camera" | "library", square: boolean) {
  if (from === "camera") {
    const { granted } = await ImagePicker.requestCameraPermissionsAsync();
    if (!granted) throw new Error("Allow the camera in your phone's settings, or choose a photo from the gallery.");
  }
  const options: ImagePicker.ImagePickerOptions = { mediaTypes: ["images"], allowsEditing: square, aspect: [1, 1], quality: 1 };
  const result = from === "camera" ? await ImagePicker.launchCameraAsync(options) : await ImagePicker.launchImageLibraryAsync(options);
  return result.canceled ? null : result.assets[0];
}
async function shrink(uri: string, side: { width?: number; height?: number }, compress: number, base64: boolean) {
  const image = await ImageManipulator.manipulate(uri).resize(side).renderAsync();
  return image.saveAsync({ format: SaveFormat.JPEG, compress, base64 });
}

/** A photo of homework, small enough to send but still easy to read. */
export async function homeworkPhoto(from: "camera" | "library") {
  const photo = await pick(from, false);
  if (!photo) return null;
  for (const [size, quality] of [[1600, 0.8], [1200, 0.7], [900, 0.6]]) {
    const side = Math.min(size, Math.max(photo.width, photo.height));
    const small = await shrink(photo.uri, photo.width >= photo.height ? { width: side } : { height: side }, quality, true);
    if (small.base64 && small.base64.length < LIMIT) return { uri: small.uri, data: small.base64 };
  }
  throw new Error("This photo is too large. Take it a little closer to the page.");
}
/** A square profile photo. */
export async function avatarPhoto() {
  const photo = await pick("library", true);
  return photo ? (await shrink(photo.uri, { width: 512 }, 0.85, false)).uri : null;
}
