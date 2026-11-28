import exifr from 'exifr';
import {getData} from './metadata.js'

document.getElementById("fileSRC")?.addEventListener("change", fileUploaded);
document.getElementById("save")?.addEventListener("click", saveFile);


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

    for (const [key, value] of Object.entries(fileMetadata)) {
        // console.log(key, value);
        info += 
        `<tr>
        <td>${key}</td>
        <td>${value}</td>
        </tr>`
    }
    tableBody.innerHTML = info


    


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
};

function saveFile(event: MouseEvent) {  
    let file: File | undefined; 
    event.preventDefault();
    if (!file){
        return;
    }
    const input = event.target as HTMLInputElement | null;
    if (input?.files?.length) {
        file = input.files[0];

        const fr = new FileReader();

        fr.readAsDataURL(file);
        
        fr.addEventListener("load", () => {
            const url = fr.result; 
            console.log(typeof url);
            if (typeof url === "string") {
            localStorage.setItem("my-file", url);  
            console.log(localStorage.getItem("my-file")); 
  }

     });
        

    }
}

