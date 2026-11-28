import exifr from 'exifr';
import {PNGMetadata} from './image_metadata.js'

export async function getData(file: File)
{
    console.log(file.type=="image/jpeg")

    if(file.type=="image/jpeg"){
        return await exifr.parse(file);
    }
    else if(file.type=="image/png"){
        return await getpngdata(file)
    }
}

async function getpngdata(file: File){
    const bytes = new Uint8Array(await file.arrayBuffer());
    let binaryData = '';
    for (let offset = 0; offset < bytes.length; offset += 0x8000) {
        binaryData += String.fromCharCode(...bytes.subarray(offset, offset + 0x8000));
    }

    const pngData = new PNGMetadata(binaryData).getMetadata();
    console.log(pngData)
    return pngData;
    
    // const buf = await file.arrayBuffer();
    // const view = new DataView(buf);

    // // Skip PNG signature (8 bytes)
    // let pos = 8;
    // while (pos < buf.byteLength) {
    //     const len = view.getUint32(pos);
        
    //     const type = String.fromCharCode(...Array.from(new Uint8Array(buf, pos + 4, 4)));
        
    //     const data = new Uint8Array(buf, pos + 8, len);
        
    //     console.log(`Chunk: ${type} (${len} bytes)`);
    //     if (type === 'tEXt') {
    //         const text = new TextDecoder().decode(data);
    //         console.log(text);
    //     }
        
    //     pos += 12 + len;
        
    //     if (type === 'IEND') break;
    // }
}