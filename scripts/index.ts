import exifr from 'exifr';

document.getElementById("fileSRC")?.addEventListener("change", fileUploaded);

export async function fileUploaded(event: Event) {
    let file: File | undefined;
    const input = event.target as HTMLInputElement | null;
    if (input?.files?.length) {
        file = input.files[0];
    }
    const fileInfo = document.getElementById('fileInfo');
    if (!fileInfo) return;
    fileInfo.innerHTML = '<p>:3</p>';
    if (!file) {
        fileInfo.innerHTML = '<p>No file selected</p>';
        return;
    };

    const metadata = await exifr.parse(file);

    const gps = await exifr.gps(file);
    const camera = await exifr.parse(file, ['Make', 'Model', 'ISO', 'FNumber']);

    exifr.parse(file).then(meta =>{
        fileInfo.innerHTML = `
            <h4>File Details</h4>
            <p>Make: ${meta.Make}</p>
            <p></p>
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
};