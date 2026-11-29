import {imageData} from "./index.js" 

export function addImage() {
    let card = document.getElementById("galleryCard")
    let index = 0;
    while(index < imageData.length) {
        // console.log(index)
        var imageURL = localStorage.getItem(imageData[index]);
        index ++

        

    }
}
