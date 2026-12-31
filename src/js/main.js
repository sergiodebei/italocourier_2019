var RAIN_CODES = [51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 80, 81, 82, 95, 96, 99];

function setRain() {
  colorsky = "#4a7994";
  $("body").addClass("raining");
  for (i = 0; i <= 100; i++) {
    $(".rain-wrapper").append("<div class='rain rain-" + i + "'></div>");
  }
  $(".lightning").addClass("flashit");
}

function isHome() {
  return document.body.classList.contains("page-home");
}

if (isHome()) {
  window.addEventListener("load", function () {
    var lat = 52.4127875;
    var long = 4.7846749;
    var api =
      "https://api.open-meteo.com/v1/forecast?latitude=" +
      lat +
      "&longitude=" +
      long +
      "&current=weather_code";

    fetch(api)
      .then(function (response) {
        if (!response.ok) {
          console.log(
            "Looks like there was a problem. Status Code: " + response.status
          );
          return;
        }
        return response.json().then(function (data) {
          if (RAIN_CODES.indexOf(data.current.weather_code) !== -1) {
            setRain();
          }
        });
      })
      .catch(function (err) {
        console.log("Fetch Error :-S", err);
      });
  });
}
