export default function getCroppedImg(
  image: HTMLImageElement,
  crop: {
    x: number;
    y: number;
    width: number;
    height: number;
  },
): string {
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");

  const scale = Math.min(1, 960 / Math.max(crop.width, crop.height));
  canvas.width = Math.max(1, Math.round(crop.width * scale));
  canvas.height = Math.max(1, Math.round(crop.height * scale));

  ctx?.drawImage(image, crop.x, crop.y, crop.width, crop.height, 0, 0, canvas.width, canvas.height);

  const data = canvas.toDataURL("image/png");
  return data;
}
