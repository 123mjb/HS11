import { imageData } from "./index.js";
export function addImage() {
    let index = 0;
    while (index < imageData.length) {
        console.log(index);
        console.log(localStorage.getItem(imageData[index]));
        index++;
    }
}
