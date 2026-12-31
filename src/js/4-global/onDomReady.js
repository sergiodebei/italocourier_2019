function forEachEl(selector, fn) {
    document.querySelectorAll(selector).forEach(fn);
}

document.addEventListener("DOMContentLoaded", function () {

    var colorsky = "#1a8bcb";

    window.scrollTo(0, 0);

    var hours = (new Date()).getHours();
    if(hours < 6 || hours >= 19){
        colorsky = "#1d4e69";
        document.body.classList.add("night");
        for (var i = 0; i < 100; i++){
            forEachEl('.stars-wrapper', function (w) { w.insertAdjacentHTML('beforeend', "<div class='stars s" + i + "'></div>"); });
        }
    }else{
        document.body.classList.remove("night");
    }
    
    function initMap() {
        var myLatLng = {lat: 52.4127875, lng: 4.7846749};
        var map = new google.maps.Map(document.getElementById('map'), {
            scrollwheel: false,
            scaleControl: false,
            draggable: false,
            center: myLatLng,
            zoom: 12,
            disableDefaultUI: true,
            styles: [{
                "featureType": "administrative",
                "elementType": "labels.text.fill",
                "stylers": [{
                    "color": "#444444"
                }]
            }, {
                "featureType": "landscape",
                "elementType": "all",
                "stylers": [{
                    "color": "#f3f3ee"
                }]
            }, {
                "featureType": "poi",
                "elementType": "all",
                "stylers": [{
                    "visibility": "off"
                }]
            }, {
                "featureType": "road",
                "elementType": "all",
                "stylers": [{
                    "saturation": -100
                }, {
                    "lightness": 45
                }]
            }, {
                "featureType": "road.highway",
                "elementType": "all",
                "stylers": [{
                    "visibility": "simplified"
                }]
            }, {
                "featureType": "road.arterial",
                "elementType": "labels.icon",
                "stylers": [{
                    "visibility": "off"
                }]
            }, {
                "featureType": "transit",
                "elementType": "all",
                "stylers": [{
                    "visibility": "off"
                }]
            }, {
                "featureType": "water",
                "elementType": "all",
                "stylers": [{
                    "color": colorsky
                }, {
                    "visibility": "on"
                }]
            }, {
                "featureType": "water",
                "elementType": "labels.text.fill",
                "stylers": [{
                    "color": "#ffffff"
                }]
            }]
        });
    
        marker = new google.maps.Marker({
            position: myLatLng,
            map: map,
            title: 'Click for info',
    /*        animation: google.maps.Animation.DROP,*/
            icon: {
                url: templateUrl + '/assets/img/map_icon.png',
                anchor: new google.maps.Point(75,50),
                size: new google.maps.Size(130,100)
            }
        });
    
        google.maps.event.addListener(map, 'zoom_changed', function() {
            marker.setIcon(icon);
        });
    
        google.maps.event.addDomListener(window, "resize", function() {
            var center = map.getCenter();
            google.maps.event.trigger(map, "resize");
            map.setCenter(center);
        });
    
        var popup = new google.maps.InfoWindow({
            content: '<h1><strong>Italo Express Courier</strong></h1>Penningweg 112C <br />1507 DH Zaandam<br />Netherlands',
            maxWidth: 300
        });
    
        google.maps.event.addListener(marker, "click", function() {
            // console.log('click');
            popup.open(map, marker);
        });
    
        google.maps.event.addListener(popup, "closeclick", function() {
          //  map.panTo(center);
        });
    
    }

    // INIT
    if (document.body.classList.contains('page-home')) initMap();

    forEachEl('.toggle_menu', function (el) {
        el.addEventListener('click', function () {
            el.classList.toggle('active');
            forEachEl('.magic', function (m) { m.classList.toggle('active'); });
        });
    });

    forEachEl('.nav-item > a', function (a) {
        a.addEventListener('click', function () {
            forEachEl('.magic', function (m) { m.classList.remove('active'); });
        });
    });

});


if( document.querySelector(".auto-scroll-to-top") ) {
    window.addEventListener('scroll', function () {
        forEachEl('.auto-scroll-to-top', function (el) { el.classList.toggle('visible', window.scrollY > 200); });
    });

    forEachEl('.auto-scroll-to-top', function (el) {
        el.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });
    });
}


