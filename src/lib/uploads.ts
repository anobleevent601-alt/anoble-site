/**
 * Files on the quote form. They travel with the request and go to the team as
 * email attachments; the site keeps no copy. Vercel rejects requests over
 * 4.5 MB, so the total stays under that. Shared by the form and the API route.
 */
export const UPLOADS = {
  maxFiles: 5,
  maxTotalBytes: 4 * 1024 * 1024,
  accept: ".pdf,.jpg,.jpeg,.png,.webp,.heic",
};

export const allowedFile = (name: string) => /\.(pdf|jpe?g|png|webp|heic)$/i.test(name);

export const TOO_BIG = "Your files are over 4 MB in total. Remove one or use a smaller version. You can also send them when we reply.";
export const WRONG_TYPE = "We can take PDF, JPG, PNG, WebP or HEIC files.";

/** Shrinks big photos in the browser, so phone pictures fit. Anything it can't read is left as it is. */
export async function shrinkImage(file: File): Promise<File> {
  if (!/^image\/(jpeg|png|webp)$/.test(file.type) || file.size < 700_000) return file;
  try {
    const bmp = await createImageBitmap(file);
    const scale = Math.min(1, 2000 / Math.max(bmp.width, bmp.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bmp.width * scale);
    canvas.height = Math.round(bmp.height * scale);
    const ctx = canvas.getContext("2d");
    if (!ctx) return file;
    ctx.fillStyle = "#fff"; // transparent PNGs would turn black as JPG
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(bmp, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, "image/jpeg", 0.82));
    if (!blob || blob.size >= file.size) return file;
    return new File([blob], file.name.replace(/\.\w+$/, ".jpg"), { type: "image/jpeg" });
  } catch {
    return file;
  }
}
