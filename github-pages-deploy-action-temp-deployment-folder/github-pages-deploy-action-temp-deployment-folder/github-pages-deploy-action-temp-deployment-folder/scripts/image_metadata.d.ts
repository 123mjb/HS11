// image_metadata.d.ts
export class PNGMetadata {
    constructor(data: string);
    getMetadata(): Record<string, any>;
}