const map = L.map('map-canvas').setView([33.889205, -44.664169], 2);

L.tileLayer.provider('Thunderforest.Atlas', {
  apikey: '50f2b337b3704a85aefdf3d6600daef3'
}).addTo(map);

const markerData = [
    {coords:[48.201844356626836, 16.385718621574533], popupText: "<b>Sacre Couer Wien</b><br>This is where I went to school for elementary and middle schools. I had good and bad experiences there, but it was very good quality education." },
    {coords:[48.22495072259051, 16.38434533066199], popupText: "<b>Kindergarden</b><br>This used to be my kindergarten/pre-K. I got to know my best friend there and started learning english there at the age of 2. Here, I broke my arm for the first time." },
    {coords:[26.196634705314054, -80.26788115040402], popupText: "<b>Saving Sage Animal Rescue</b><br>This is the best non profit animal shelter I know. I have been volunteering there for all of my highschool years and I must say, I have helped so many cats find a home in such a short amount of time. Go help your community!" },
    {coords:[26.108981535067308, -80.3299124496853], popupText: "<b>Western High</b><br>This is my High School. I was so excited to have the true american High School experience, and I leanred a lot, but it was not perfect. Shout out to the best teacher on Eart, Ms. Kearney!!!"}
];

markerData.forEach(data => {
  const marker = L.marker(data.coords).addTo(map);
  marker.bindPopup(data.popupText);

  marker.on('click', function() {
    map.setView(marker.getLatLng(), 15);
  });
});

const circleData = [
    {coords: [47.461147780902415, 16.64455036379327], radius: 1000, color: 'purple', popupText: "I would gladly call this my Vacation home, eventhough I do not own it (;" },
    {coords: [48.2237033042406, 16.376232293777683], radius: 1000, color: 'purple', popupText: "This is where I grew up for 5 years" },
    {coords: [48.194081940792465, 16.408393037602668], radius: 1000, color: 'purple', popupText: "This is where I grew up for 8 years" },
    {coords: [26.0780353078295, -80.26417228903998], radius: 1000, color: 'purple', popupText: "First US Neighborhood!" },
    {coords: [26.1233950978779, -80.36409680705985], radius:1000, color:'purple', popupText:"Second US Neighborhood!"}
];

circleData.forEach(data => {
  const circle = L.circle(data.coords, {
    color: data.color,
    fillColor: data.color,
    fillOpacity: 0.3,
    radius: data.radius
  }).addTo(map);
  circle.bindPopup(data.popupText);

  circle.on('click', function(){
    map.setView(circle.getLatLng(),13)
  });
});

// isolate map interactions
const mapCanvas = document.getElementById('map-canvas');
if (mapCanvas) {
  L.DomEvent.disableClickPropagation(mapCanvas);
  L.DomEvent.disableScrollPropagation(mapCanvas);
}

// fix window opening size
window.lausemausMap = map;
