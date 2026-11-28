async function fileUploaded(event) {
    const file = event.target.files[0];
    const fileInfo = document.getElementById('fileInfo');

    if (file) {
        alert("file")
        fileInfo.innerHTML = `
            <h4>File Details</h4>
            <p>Name: ${file.name}</p>
            <p>Size: ${file.size} bytes</p>
            <p>Type: ${file.type}</p>
            <p>Last Modified: ${new Date(file.lastModified).toDateString()}</p>
        `;
    } else {
        alert("No file")
    fileInfo.innerHTML = '<p>No file selected</p>';
    }
};