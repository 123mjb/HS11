import { getData } from './metadata.js';
import { addImage } from './gallery.js';
export const imageData = [];
document.getElementById("fileSRC")?.addEventListener("change", fileUploaded);
document.getElementById("save")?.addEventListener("click", saveFile);
export async function fileUploaded(event) {
    let file;
    const input = event.target;
    if (input?.files?.length) {
        file = input.files[0];
    }
    const tableBody = document.getElementById("metadataTableBody");
    if (!tableBody)
        return;
    if (!file)
        return;
    const fileMetadata = await getData(file);
    console.log(fileMetadata);
    var info = ``;
    for (const [key, value] of Object.entries(fileMetadata)) {
        // console.log(key, value);
        info +=
            `<tr>
        <td>${key}</td>
        <td>${value}</td>
        </tr>`;
    }
    tableBody.innerHTML = info;
    // console.log(metadata)
    // const gps = await exifr.gps(file);
    // const camera = await exifr.parse(file, ['Make', 'Model', 'ISO', 'FNumber']);
    // exifr.parse(file).then(meta =>{
    //     fileInfo.innerHTML = `
    //         <h4>File Details</h4>
    //         <p>Make: ${meta.Make}</p>
    //         <p></p>
    //     `;
    // });
    // if (file) {
    //     fileInfo.innerHTML = `
    //         <h4>File Details</h4>
    //         <p>Name: ${file.name}</p>
    //         <p>Size: ${file.size} bytes</p>
    //         <p>Type: ${file.type}</p>
    //         <p>Last Modified: ${new Date(file.lastModified).toDateString()}</p>
    //     `;
    // } else {
    // fileInfo.innerHTML = '<p>No file selected</p>';
    // }
}
;
export async function saveFile() {
    const input = document.getElementById("fileSRC");
    const file = input?.files?.[0];
    if (!file) {
        console.log("No file selected");
        return;
    }
    const fr = new FileReader();
    fr.addEventListener("load", () => {
        const url = fr.result;
        if (typeof url !== "string")
            return;
        try {
            localStorage.setItem("my-file", url);
            imageData.push(url);
            console.log(imageData);
            addImage();
            //   console.log(localStorage.getItem("my-file"));
        }
        catch {
            console.error("File too large for localStorage (~5 MB limit)");
        }
    });
    fr.readAsDataURL(file);
}
