import exifr from 'exifr';
export async function getData(file) {
    console.log(file.type == "image/jpeg");
    if (file.type == "image/jpeg") {
        return await exifr.parse(file);
    }
    else if (file.type == "image/png") {
        return { a: "0" };
    }
}
