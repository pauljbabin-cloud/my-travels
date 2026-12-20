"use client";

import { useState } from "react";

interface UnitMenuProps {
    map: google.maps.Map | null;
}

export function UnitMenu({ map } : UnitMenuProps) {
    const [currentAction, setCurrentAction] = useState < string > ("goHome");
    const [isFranceOpen, setIsFranceOpen] = useState < boolean > (false);


    const handleSideMenuAction = (action: string) => {
        if (typeof window === "undefined" || !map)
            return;

        switch (action) {

        case "England":
            panToPlace(map, "Maidstone");
            map.setOptions({
                zoom: 9
            });
            break;

        case "Normandy":
            panToPlace(map, "Mathieu France");
            map.setOptions({
                zoom: 11
            });
            break;

        case "Falaise":
            panToPlace(map, "Potigny France");
            map.setOptions({
                zoom: 11
            });
            break;

        case "Dieppe":
            panToPlace(map, "Chaussoy-Epagny France");
            map.setOptions({
                zoom: 8
            });
            break;

        case "Calais":
            panToPlace(map, "Hazebrouck France");
            map.setOptions({
                zoom: 9
            });
            break;

        case "Holland":
            panToPlace(map, "Breda");
            map.setOptions({
                zoom: 9
            });
            break;

        case "Germany":
            panToPlace(map, "Meppen Germany");
            map.setOptions({
                zoom: 7.5
            });
            break;

        default:
            break;
        }
    };

    const onMenuClick = (action: string) => {
        setCurrentAction(action);
        handleSideMenuAction(action);
    };

    return (
	    <nav className="side-navbar">
			<ul className="side-nav-links">
				<li><button onClick={() => onMenuClick("England")} className="side-nav-btn">England</button></li>
		        <li className="side-dropdown">
					<button onClick={() => setIsFranceOpen(!isFranceOpen)} className="side-dropdown-btn">
						France {isFranceOpen ? "▲" : "▼"}
					</button>
					<div className="side-dropdown-content" style={{ display: isFranceOpen ? "block" : undefined }}>
						<button onClick={() => onMenuClick("Normandy")} className="side-dropdown-item">Normandy area</button>
						<button onClick={() => onMenuClick("Falaise")} className="side-dropdown-item">Falaise area</button>				
						<button onClick={() => onMenuClick("Dieppe")} className="side-dropdown-item">Dieppe area</button>
						<button onClick={() => onMenuClick("Calais")} className="side-dropdown-item">Calais area</button>
					</div>
				</li>
				<li><button onClick={() => onMenuClick("Holland")} className="side-nav-btn">Belgium and Netherlands</button></li>
				<li><button onClick={() => onMenuClick("Germany")} className="side-nav-btn">Netherlands and Germany</button></li>
			</ul>
		</nav>
);
}

function panToPlace(map: google.maps.Map, placeName: string) {
    const geocoder = new google.maps.Geocoder();

    geocoder.geocode({
        address: placeName
    }, (results, status) => {
        if (status === "OK" && results && results[0]) {
            const location = results[0].geometry.location;
            map.panTo(location);
        } else {
            console.error("Geocode failed due to: " + status);
        }
    });
}
