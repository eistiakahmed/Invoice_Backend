export interface IPdfGenerationResult {
  pdfBuffer: Buffer;
  filename: string;
}

export interface IPdfGenerationOptions {
  theme?: string;
  primaryColor?: string;
  showLogo?: boolean;
}
