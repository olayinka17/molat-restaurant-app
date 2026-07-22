export const displayMap = (locations) => {
  let map;
  window.initMap = async function () {
    const { Map } = await google.maps.importLibrary("maps");
    const { AdvancedMarkerElement } = await google.maps.importLibrary("marker");
    const { InfoWindow } = await google.maps.importLibrary("maps");
    map = new Map(document.getElementById("map"), {
      mapId: process.env.GOOGLE_MAP_ID,
      center: { lat: locations.coordinates[1], lng: locations.coordinates[0] },
      zoom: 8,
    });

    const marker = new AdvancedMarkerElement({
      position: {
        lat: locations.coordinates[1],
        lng: locations.coordinates[0],
      },
      title: "Molat Kitchen",
      draggable: true,
    });

    const popUpContent = new InfoWindow({
      content: "this is the popup test",
    });

    marker.addEventListener("gmp-click", (marker) => {
      return function () {
        popUpContent.setContent("this is the popup test");
        popUpContent.open(map, marker);
      };
    });

    marker.setMap(map);
  };

  //initMap();
};

//window.initMap();