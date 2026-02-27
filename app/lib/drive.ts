export function driveImgSrc(fileId?: string | null) {
  return fileId ? `https://drive.google.com/uc?export=view&id=${fileId}` : null;
}
