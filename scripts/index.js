import exifr from 'exifr';
document.getElementById("fileSRC")?.addEventListener("change", fileUploaded);
export async function fileUploaded(event) {
    alert(":0");
    let file;
    const input = event.target;
    if (input?.files?.length) {
        file = input.files[0];
    }
    alert(":1");
    const fileInfo = document.getElementById('fileInfo');
    alert(":2");
    if (!fileInfo)
        return;
    fileInfo.innerHTML = '<p>:3</p>';
    if (!file) {
        fileInfo.innerHTML = '<p>No file selected</p>';
        alert("A");
        return;
    }
    ;
    exifr.parse(file).then(meta => {
        alert("parse");
        fileInfo.innerHTML = `
            <h4>File Details</h4>
            <p>Make: ${meta.Make}</p>
        `;
    });
    fileInfo.innerHTML = '<p>:3</p>';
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
