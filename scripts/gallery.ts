declare global {
    var IN_DESKTOP_ENV: boolean;
    interface Window {
        electronAPI: {
            openFile: (callback: (file: { filePath: string; fileContents: Uint8Array }) => void) => void;
            saveGalleryImage: (fileName: string, fileContents: Uint8Array) => Promise<string>;
        };
    }
}

type GalleryElectronAPI = {
    getGalleryImages: () => Promise<Array<{ fileName: string; fileContents: Uint8Array }>>;
};

const gallery = document.getElementById("galleryContainer");

window.addEventListener("DOMContentLoaded", () => {
    void addImage().catch((error) => {
        console.error("Failed to load gallery:", error);
    });
});

export async function addImage() {
    if (!gallery) {
        console.error("Gallery container was not found");
        return;
    }

    gallery.replaceChildren();
    if (globalThis.IN_DESKTOP_ENV) {
        await fromFilesystem();
    } else {
        fromLocalStorage();
    }
}

async function fromFilesystem() {
    if (!gallery) {
        throw new Error("Gallery storage is unavailable");
    }

    const galleryAPI = window.electronAPI as unknown as GalleryElectronAPI;
    const images = await galleryAPI.getGalleryImages();
    for (const image of images) {
        const type = image.fileName.toLowerCase().endsWith(".png") ? "image/png" : "image/jpeg";
        const blob = new Blob([Uint8Array.from(image.fileContents)], { type });
        const imageUrl = URL.createObjectURL(blob);
        addImageCard(imageUrl, image.fileName);
    }
}

function fromLocalStorage() {
    const index = Number.parseInt(window.localStorage.getItem("index") ?? "", 10);
    if (!Number.isInteger(index) || index < 1) {
        return;
    }

    for (let i = 1; i <= index; i++) {
        const imageUrl = window.localStorage.getItem(i.toString());
        if (imageUrl) {
            addImageCard(imageUrl, `Image ${i}`);
        }
    }
}

function addImageCard(imageUrl: string, fileName: string) {
    if (!gallery) {
        return;
    }

    const item = document.createElement("article");
    item.className = "gallery-item";

    const image = document.createElement("img");
    image.className = "gallery-image";
    image.src = imageUrl;
    image.alt = fileName;

    const name = document.createElement("h4");
    name.className = "gallery-filename";
    name.textContent = fileName;

    item.append(image, name);
    gallery.append(item);
}
