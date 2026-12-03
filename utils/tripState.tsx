export interface TripStateInstance {
    markerCluster: any;
    markers: google.maps.marker.AdvancedMarkerElement[];
    markerRegistry: Record<string, google.maps.marker.AdvancedMarkerElement>;
    mapPolylines: google.maps.Polyline[];
}

export function createTripState(): TripStateInstance {
    return {
        markerCluster: null,
        markers: [],
        markerRegistry: {},
        mapPolylines: [],
    };
}

export function resetMarkerClusterer(state: TripStateInstance): void {
    if (state.markerCluster) {
        if (typeof state.markerCluster.clearMarkers === "function") {
            state.markerCluster.clearMarkers();
        }
        if (typeof state.markerCluster.setMap === "function") {
            state.markerCluster.setMap(null);
        }
        state.markerCluster = null;
    }

    state.markers.forEach((marker) => {
        if (marker)
            marker.map = null;
    });
    state.markers = [];

    Object.keys(state.markerRegistry).forEach((key) => {
        delete state.markerRegistry[key];
    });
}

export function clearPolylines(state: TripStateInstance): void {
    state.mapPolylines.forEach((polyline) => {
        if (polyline)
            polyline.setMap(null);
    });
    state.mapPolylines = [];
}

export function removeResetViewControl(currentMap: google.maps.Map): void {
    const controls = currentMap.controls[google.maps.ControlPosition.TOP_RIGHT];
    for (let i = controls.getLength() - 1; i >= 0; i--) {
        if (controls.getAt(i)?.id === "map-reset-view-btn") {
            controls.removeAt(i);
        }
    }
}

export function attachResetViewControl(
    currentMap: google.maps.Map,
    center: google.maps.LatLngLiteral,
    zoom: number,
    onReset?: () => void
): void {
    removeResetViewControl(currentMap);
    const controlButton = document.createElement("button");
    controlButton.id = "map-reset-view-btn";
    controlButton.textContent = "Reset Zoom";
    controlButton.title = "Return to initial view";
    controlButton.type = "button";
    Object.assign(controlButton.style, {
        backgroundColor: "#fff",
        border: "2px solid #fff",
        borderRadius: "3px",
        boxShadow: "0 2px 6px rgba(0,0,0,.3)",
        color: "rgb(25,25,25)",
        cursor: "pointer",
        fontFamily: "Roboto,Arial,sans-serif",
        fontSize: "14px",
        fontWeight: "500",
        margin: "10px",
        padding: "8px 12px",
        textAlign: "center",
    });
    controlButton.addEventListener("click", () => {
        currentMap.panTo(center);
        currentMap.setZoom(zoom);
        if (onReset) {
            onReset();
        }
    });
    currentMap.controls[google.maps.ControlPosition.TOP_RIGHT].push(controlButton);
}
