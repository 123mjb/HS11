import {getData} from './metadata.js'
export const imageData: string[] = []

declare global {
    var IN_DESKTOP_ENV: boolean;
    interface Window {
        electronAPI: {
            openFile: (callback: (file: { filePath: string; fileContents: Uint8Array }) => void) => void;
            saveGalleryImage: (fileName: string, fileContents: Uint8Array) => Promise<string>;
        };
    }
}

document.getElementById("fileSRC")?.addEventListener("change", fileUploaded);
document.getElementById("save")?.addEventListener("click", saveFile);
document.getElementById("download")?.addEventListener("click", downloadFile);

if (window.localStorage.getItem("index") === null) {
    window.localStorage.setItem("index", "0");
}

window.addEventListener('DOMContentLoaded', () => {
    const fileInput = document.getElementById('fileSRC') as HTMLInputElement | null;
    if (!fileInput) return;
    if (!window.electronAPI || !window.electronAPI.openFile)
        return;
    window.electronAPI.openFile(({ filePath, fileContents }) => {
        const blob = new Blob([Uint8Array.from(fileContents)]);
        const fileName = filePath.split(/[\\/]/).pop() || 'file';
        const type = fileName.toLowerCase().endsWith('.png') ? 'image/png' : 'image/jpeg';
        const file = new File([blob], fileName, { type });
        const dataTransfer = new DataTransfer();
        dataTransfer.items.add(file);
        fileInput.files = dataTransfer.files;
        fileInput.dispatchEvent(new Event('change', { bubbles: true }));
    });
})

export async function fileUploaded(event: Event) {
    let file: File | undefined; 
    const input = event.target as HTMLInputElement | null;
    if (input?.files?.length) {
        file = input.files[0];
    }
    
    const tableBody = document.getElementById("metadataTableBody")
    if (!tableBody) return;
    if (!file) return;

    const fileMetadata = await getData(file)
    console.log(fileMetadata)

    var info = ``

    if (!fileMetadata) {
        tableBody.innerHTML = `<tr><td colspan="2">No metadata found</td></tr>`;
        return;
    }
    for (const [key, value] of Object.entries(fileMetadata)) {
        // console.log(key, value);
        info += 
        `<tr>
        <td>${key}</td>
        <td>${value}</td>
        </tr>`
    }
    tableBody.innerHTML = info
};

async function downloadFile(event: MouseEvent) {
    const input = document.getElementById("fileSRC") as HTMLInputElement | null;
    const file = input?.files?.[0];

    if (!file) {
        console.log("No file selected");
        return;
    }
    let newFile: Blob | undefined;

    if (file.type === "image/png") {
        newFile = await stripPngMetadata(file);
    }
    else if (file.type === "image/jpeg") {
        newFile = await stripJpegMetadata(file);
    }
    else {
        console.log("Unsupported file type for download");
        return;
    }

    const link = document.createElement('a');
    link.style.display = 'none';
    link.href = URL.createObjectURL(newFile);
    link.download = file.name;

    document.body.appendChild(link);
    link.click();

    setTimeout(() => {
        URL.revokeObjectURL(link.href);
        link.parentNode?.removeChild(link);
    }, 0);
}

async function stripJpegMetadata(file: File) {
    const buffer = await file.arrayBuffer();
    const src = new Uint8Array(buffer);
    const view = new DataView(buffer);
    if (view.getUint16(0) !== 0xFFD8) throw new Error('Not a JPEG');

    const chunks = [src.subarray(0, 2)]; // Keep SOI (0xFFD8)
    let offset = 2;

    while (offset + 4 <= src.length) {
        if (src[offset] !== 0xFF) break;
        const marker = src[offset + 1];

        // End of image: copy remaining pixel data
        if (marker === 0xDA) {
        chunks.push(src.subarray(offset));
            break;
        }

    const segLen = view.getUint16(offset + 2);
    const next = offset + 2 + segLen;

    // Drop EXIF (APP1), IPTC (APP13), other known meta chunks
    const drop =
        (marker === 0xE1) ||
        (marker >= 0xE3 && marker <= 0xED) ||
        marker === 0xEF ||
        marker === 0xFE;

    if (!drop) chunks.push(src.subarray(offset, next));
        offset = next;
    }

  return new Blob(chunks, { type: 'image/jpeg' });
}


async function stripPngMetadata(file:File): Promise<Blob> {
    const arrayBuffer = await file.arrayBuffer();
    const view = new DataView(arrayBuffer);

    const output = [];

    // PNG signature
    output.push(new Uint8Array(arrayBuffer.slice(0, 8)));

    let pos = 8;

    while (pos < view.byteLength) {
        const len = view.getUint32(pos);

        const type = String.fromCharCode(
            view.getUint8(pos + 4),
            view.getUint8(pos + 5),
            view.getUint8(pos + 6),
            view.getUint8(pos + 7)
        );

        const chunkSize = len + 12;

        // Keep only critical PNG chunks
        if (
            type === "IHDR" ||
            type === "PLTE" ||
            type === "IDAT" ||
            type === "IEND"
        ) {
            output.push(
                new Uint8Array(
                    arrayBuffer.slice(pos, pos + chunkSize)
                )
            );
        }

        pos += chunkSize;

        if (type === "IEND") break;
    }

    return new Blob(output, { type: "image/png" });
}

function saveFile(event: MouseEvent) {
  const input = document.getElementById("fileSRC") as HTMLInputElement | null;
  const file = input?.files?.[0];

  if (!file) {
    console.log("No file selected");
    return;
  }

  if (globalThis.IN_DESKTOP_ENV) {
    void storeFile(file).catch((error) => {
      console.error("Failed to save image to gallery:", error);
    });
  }
  else {
    storeLocalStorage(file);
  }

}

function storeLocalStorage(file: File) {
    var indexs = window.localStorage.getItem("index");
    if (!indexs) {return;}
    var index = parseInt(indexs);

    const fr = new FileReader();

    fr.addEventListener("load", () => {
        const url = fr.result;
        if (typeof url !== "string") return;

        try {
            window.localStorage.setItem((index+1).toString(), url);
            window.localStorage.setItem("index", (index+1).toString());
            imageData.push(url);
            console.log(imageData);
    //   console.log(localStorage.getItem("my-file"));
        } catch {
            console.error("File too large for localStorage (~5 MB limit)");
        }
    });

    fr.readAsDataURL(file);
}

async function storeFile(file: File) {
    const fileContents = new Uint8Array(await file.arrayBuffer());
    await window.electronAPI.saveGalleryImage(file.name, fileContents);
}

