import { imageData } from "./index.js";
document.getElementById("save")?.addEventListener("click", addImage);
export function addImage() {
    const card = document.getElementById("galleryContainer");
    console.log("you are here");
    if (!card) {
        console.log("there are no cards");
        return;
    }
    let allImages = ``;
    console.log(imageData);
    for (const url of imageData) {
        const imageURL = localStorage.getItem(url);
        if (!imageURL)
            continue; // skip missing images
        allImages += `
        <div class="card">
            <img src="${imageURL}">
        </div>
    `;
    }
    card.innerHTML = allImages;
    console.log("finished creating cards");
}
window.onload = addImage;
