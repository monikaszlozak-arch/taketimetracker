var latlon = [52.0, 19.0]
//________________________MAPA_________________________________________________________
const map = L.map('map').setView([52.0, 19.0], 6);

  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19
  }).addTo(map);

  let circle = null;
  
  map.on('click', function(e) {
    const lat = e.latlng.lat;
    const lng = e.latlng.lng;

    //document.getElementById("coords").textContent =
    //  "Szerokość: " + lat + " | Długość: " + lng;

    // Usuń poprzedni okrąg
    if (circle) {
      map.removeLayer(circle);
    }

    // Narysuj nowy okrąg o promieniu 50 m
    latlon =[lat, lng]
    circle = L.circle([lat, lng], {
      radius: document.getElementById("text_input").value,
      color: "red",
      fillColor: "#f03",
      fillOpacity: 0.3
    }).addTo(map);
  });
setTimeout(() => {
    map.invalidateSize();
}, 200);

//________________________JSON_________________________________________________________
function Read(what = 0){

  let input = document.getElementById('file')
  if (input.files[0] == undefined ){
    console.log("nie dałeś pliku ")
    document.getElementById("result").innerText = "You didn't provide a file";

  }
  else {
    const file = input.files[0] 
    if (!file) return 
    const reader = new FileReader() 
    reader.onload = e => { 
      const json = JSON.parse(e.target.result) 
      if (what == 0){logika(json)}
      else {point_map(json)}
    }
    reader.readAsText(file)
    
  }
}
//_________________________________________________________MATEMATYKA________________________________________
function radians(deg) { return deg * Math.PI / 180; }
function haversine(lat1, lon1, lat2, lon2){
    const R = 6371000  ;

    let phi1 = radians(lat1);
    let phi2 = radians(lat2);
    let dphi = radians(lat2 - lat1);
    let dlambda = radians(lon2 - lon1);

    let a = Math.sin(dphi/2)**2 + Math.cos(phi1) * Math.cos(phi2) * Math.sin(dlambda/2)**2 ;
    let c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    return R * c  }
function randomInt(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }
//__________________________________________________Logika______________________________________________________________
function getTimestamp(location) {
    // Obsługa starego i nowego formatu Google
    if (location.timestampMs) {
        return Number(location.timestampMs);
    }
    if (location.timestamp) {
        return new Date(location.timestamp).getTime();
    }
    return 0;
}
function milis_to_time(milis){
    const seconds = milis / 1000 ;
    const seconds_results = seconds % 60; 
    const minutes_total = Math.floor(seconds / 60); 
    const min_results = minutes_total % 60; 
    const hours_total = Math.floor(minutes_total / 60); 
    const hour_results = hours_total % 24; 
    const day_total= Math.floor(hours_total / 24);
    const day_results = day_total % 365; 
    const year_results = Math.floor(day_total / 365);
    let skruty = ["s","min","h","d","yr"].reverse();
    let result = [seconds_results , min_results , hour_results , day_results , year_results].reverse();
    const copy_result = [...result];
    let counter = 0 ;
    for (const x of copy_result){
      
      if (Number(x) == 0) {
        result.splice(counter , 1);
        skruty.splice(counter , 1);
      }
      else {counter += 1;}}
    text = '';
    counter = 0;
    for(const x of result){
      text += String(result)+skruty[counter]+" ";
      counter += 1}
    if (text == ""){return "0s"}
    else{return text}
    }
function logika(json) {
    let radius = Number(document.getElementById("text_input").value);
    let center_lat = latlon[0];
    let center_lon = latlon[1];


    let locations = json["locations"] || json["timelineObjects"] || []; 
    
    let all_the_time = 0;
    let start_time = 0;
    let last_time = 0;


    locations.sort((a, b) => getTimestamp(a) - getTimestamp(b));

    for (const x of json["locations"] || locations) { // Upewnienie się co do tablicy
        //console.log(center_lat , center_lon)
        let lat = Number(x["latitudeE7"]) / 10000000;
        let lon = Number(x["longitudeE7"]) / 10000000;
        let accuracy = Number(x["accuracy"]);
        let time = Number(getTimestamp(x));


        if (time === 0 || isNaN(lat)) continue;

        let dist = haversine(lat, lon, center_lat, center_lon);
        let inside = false;

        if (dist <= (accuracy + radius)) { inside = true; }

       
        if (start_time !== 0 && last_time !== 0 && (time - last_time) > 3600000) {
        
             all_the_time += (last_time - start_time);
             start_time = 0;
        }

        if (inside == true && accuracy < 300 && start_time == 0) {
            start_time = time;
        }

        else if (inside == false && start_time != 0) {
            
            all_the_time += (last_time - start_time);
            start_time = 0;
        }


        last_time = time;
    }

    
    if (start_time !== 0 && last_time !== 0) {
        all_the_time += (last_time - start_time);
    }

    
    // Jeśli masz element do wyświetlania wyniku:
    if(document.getElementById("result")) {
         document.getElementById("result").innerText = "time : "+milis_to_time(all_the_time);
    }
}
function point_map(json){
    let radius = 1 ;
    let locations = json["locations"] || json["timelineObjects"] || []; 
    for (const x of json["locations"] || locations) { 
      let lat = Number(x["latitudeE7"]) / 10000000;
      let lon = Number(x["longitudeE7"]) / 10000000;
      let point = null ;

      point = L.circle([lat, lon], {
      radius: radius,
      color: "rgb(0,0,255)",
      fillColor: "rgba(0, 242, 255, 1)",
      fillOpacity: 0.3
      }).addTo(map);  }


}