document.addEventListener("DOMContentLoaded", function () {

    console.log("Script working");

    /* ================= EARTHQUAKE API ================= */

    const container = document.getElementById("earthquake-data");

    if (container) {
        fetch("https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/all_day.geojson")
            .then(response => response.json())
            .then(data => {

                const quakes = data.features.slice(0, 6);

                quakes.forEach(quake => {

                    const magnitude = quake.properties.mag;
                    const card = document.createElement("div");
                    card.classList.add("api-card");

                    if (magnitude >= 5) {
                        card.style.border = "2px solid red";
                    } else if (magnitude >= 3) {
                        card.style.border = "2px solid orange";
                    } else {
                        card.style.border = "2px solid green";
                    }

                    card.innerHTML = `
                        <h3>Magnitude: <span class="mag">${magnitude}</span></h3>
                        <p><strong>Location:</strong> ${quake.properties.place}</p>
                        <p><strong>Date:</strong> ${new Date(quake.properties.time).toLocaleString()}</p>
                    `;

                    container.appendChild(card);
                });

            })
            .catch(error => {
                console.log("API Error:", error);
            });
    }

    /* ================= READ ARTICLE SYSTEM ================= */

    const buttons = document.querySelectorAll(".read-btn");
    const articles = document.querySelectorAll(".article-box");

    console.log("Buttons found:", buttons.length);

    buttons.forEach(button => {
        button.addEventListener("click", function () {

            const targetId = button.getAttribute("data-target");
            const targetArticle = document.getElementById(targetId);

            if (!targetArticle) return;

            articles.forEach(article => {
                article.classList.remove("active");
            });

            targetArticle.classList.add("active");

            targetArticle.scrollIntoView({ behavior: "smooth" });
        });
    });

});
async function loadDisasterUpdates(){

const response = await fetch(
"https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/all_day.geojson"
);

const data = await response.json();

const container = document.getElementById("disaster-updates");
if(!container) return;

container.innerHTML="";

data.features.slice(0,6).forEach(eq =>{

const place = eq.properties.place;
const magnitude = eq.properties.mag;
const time = new Date(eq.properties.time).toLocaleString();

const card = document.createElement("div");

card.className="api-card";

card.innerHTML=`
<h3>${place}</h3>
<p>Magnitude: <span class="mag">${magnitude}</span></p>
<p>${time}</p>
`;

container.appendChild(card);

});

}

loadDisasterUpdates();
async function loadEarthquakes(){

const url="https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/all_day.geojson";

const res = await fetch(url);
const data = await res.json();

const list=document.getElementById("quake-list");
if(!list) return;
list.innerHTML="";

data.features.slice(0,5).forEach(q=>{

const place = q.properties.place;
const mag = q.properties.mag;

let color = "green";

if (mag >= 5) {
color = "red";
}
else if (mag >= 3) {
color = "orange";
}

list.innerHTML += `
<div class="quake-card">
<h4>📍 ${place}</h4>
<p>Magnitude: <span style="color:${color}">${mag}</span></p>
</div>
`;

});

}

loadEarthquakes();
const mapElement = document.getElementById("map");
if(mapElement){
const map = L.map('map').setView([20,0],2);

L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{
attribution:'© OpenStreetMap'
}).addTo(map);
}

async function loadMapEarthquakes(){

const url="https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/all_day.geojson";

const res=await fetch(url);
const data=await res.json();

data.features.forEach(q=>{

const coords=q.geometry.coordinates;
const place=q.properties.place;
const mag=q.properties.mag;





let size = mag * 3;
let color = "green";

if(mag >=5){
color = "red";
size = mag * 5;
}
else if(mag >=3){
color = "orange";
}
if(typeof map === "undefined") return;
L.circleMarker([coords[1],coords[0]],{
radius:size,
color:color,
fillColor:color,
fillOpacity:0.6
}).addTo(map)
.bindPopup(`
<b>📍 ${place}</b><br>
Magnitude: <b>${mag}</b>
`);
});

}

loadMapEarthquakes();
async function loadChart(){

const url="https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/all_day.geojson";

const res=await fetch(url);
const data=await res.json();

let small=0;
let medium=0;
let strong=0;

data.features.forEach(q=>{

const mag=q.properties.mag;

if(mag <3) small++;
else if(mag <5) medium++;
else strong++;

});

const ctx=document.getElementById("quakeChart");
if(!ctx || typeof chart === "undefined") return;

new Chart(ctx,{
type:'bar',
data:{
labels:["Magnitude 0-2","Magnitude 3-4","Magnitude 5+"],
datasets:[{
label:"Earthquakes Today",
data:[small,medium,strong],
backgroundColor:["green","orange","red"]
}]
},
options:{
responsive:true
}
});

}

loadChart();
async function loadPosts(){

const res = await fetch("/posts")
const data = await res.json()

const container = document.getElementById("posts-container")

if(!container) return

container.innerHTML=""

data
.filter(post=> post.status === "approved")
.forEach(post=>{

container.innerHTML += `
<div class="post-card">

<h3>${post.title}</h3>

<p>${post.description}</p>

<p><b>Uploaded by:</b> ${post.email}</p>
${post.file ? `<a href="/uploads/${post.file}" target="_blank">📄 open File</a>` : ""}
</div>
`;

});

}

loadPosts();