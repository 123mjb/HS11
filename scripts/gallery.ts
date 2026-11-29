import { imageData } from "./index.js";

// document.getElementById("save")?.addEventListener("click", addImage);
export function addImage(){
    const card = document.getElementById("galleryContainer")
     console.log("you are here");
    if (!card) {
        console.log("there are no cards");
        return;
    }

    const index = window.localStorage.getItem("index");
    if (!index) {return;}
    const indexNum = parseInt(index);

    let allImages = ``
    for (let i = 1; i <= indexNum; i++) {
        const imageURL = window.localStorage.getItem(i.toString());
        if (!imageURL) continue;
        allImages += `
        <div class="card">
            <img src="${imageURL}">
        </div>
    `;
    }

    
    // console.log(imageData);
    // for(const url of imageData) {
    //     const imageURL = window.localStorage.getItem(url);
    //     if (!imageURL) continue;   // skip missing images
    //     allImages += `
    //     <div class="card">
    //         <img src="${imageURL}">
    //     </div>
    // `;
    // }
    card.innerHTML = allImages
    console.log("finished creating cards" + allImages);
}

window.onload = addImage