declare module 'multer' {
  export function memoryStorage(): unknown;
  export function diskStorage(options: {
    destination?: string;
    filename?: (
      req: unknown,
      file: { originalname: string },
      cb: (error: Error | null, filename: string) => void,
    ) => void;
  }): unknown;
}
