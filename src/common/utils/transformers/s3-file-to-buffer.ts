export const s3FileToBuffer = (file?: Buffer | Express.Multer.File) => {
  return (file?.buffer ?? file) as Buffer;
};
