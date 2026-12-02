import { useEffect, useState, useRef } from 'react';
import { TripParams } from "./types";
import { createTripState, resetMarkerClusterer, clearPolylines } from "./tripState";
import { panToHomeMarker } from "@/utils/showhomes";
import { runMasterSequence, toggleHighlight, SidebarItemData } from "@/utils/runMasterSequence";
import { PlacesMenu } from "@/utils//PlacesMenu";
import { UnitMenu } from "@/utils//UnitMenu";
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faSpinner } from '@fortawesome/free-solid-svg-icons';

function decodeHtml(html: string): string {
    if (typeof document === 'undefined') return html;
    const txt = document.createElement("textarea");
    txt.innerHTML = html;
    return txt.value;
}

export function Trip({ params }: { params: TripParams }) {
    const [sidebarItems, setSidebarItems] = useState<SidebarItemData[]>([]);
    const [homesItems, setHomesItems] = useState<any[]>([]);
    const [placesItems, setPlacesItems] = useState<any[]>([]);
    const [loadingMessage, setLoadingMessage] = useState<string | null>(null);

    const tripStateRef = useRef(createTripState());

    const handleItemClick = (item: SidebarItemData) => {
        if (!params.TripMap)
            return;
        params.TripMap.setZoom(18);
        params.TripMap.setCenter(item.position);

        const linkedMarker = tripStateRef.current.markerRegistry[item.id];
        if (linkedMarker) {
            toggleHighlight(linkedMarker);
        }
    };

    const handleHomeClick = (homeId: any) => {
        if (!params.TripMap)
            return;
        panToHomeMarker(homeId, params.TripMap, tripStateRef.current);
    };

    useEffect(() => {
        if (typeof window === 'undefined' || !params.TripMap)
            return;

        const abortController = new AbortController();
        const currentSnapshot = tripStateRef.current;

        const executeSequence = async () => {
            await runMasterSequence(
                params,
                currentSnapshot,
                setSidebarItems,
                setHomesItems,
                setPlacesItems,
                setLoadingMessage,
                abortController.signal
            );
        };

        executeSequence();

        return () => {
            abortController.abort();
            clearPolylines(currentSnapshot);
            resetMarkerClusterer(currentSnapshot);
        };

    }, [params]);

    return (
        <>
            {params.TripHTML && <div dangerouslySetInnerHTML={{ __html: params.TripHTML }} />}

            {params.tripId === "places" && (
                <PlacesMenu map={params.TripMap} />
            )}

            {params.tripId === "unitmap" && (
                <UnitMenu map={params.TripMap} />
            )}

            {loadingMessage && (
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px', gap: '8px' }}>
                    <FontAwesomeIcon icon={faSpinner} spin size="2x" />
                    <span>{loadingMessage}</span>
                </div>
            )}

            {homesItems.length > 0 && (
                <div id="IDShowHomes">
                    <ol className="flexible-list">
                        {homesItems.map((home) => (
                            <li
                                key={home.id}
                                className="sidebar-item"
                                style={{ cursor: 'pointer' }}
                                onClick={() => handleHomeClick(home.id)}
                            >
                                {home.address}
                            </li>
                        ))}
                    </ol>
                </div>
            )}

            {sidebarItems.length > 0 && params.tripId !== "unitmap" && (
                <div id="IDShowTrips">
                    <ul className="flexible-list">
                        {sidebarItems.map((item) => (
                            <li
                                key={item.id}
                                className="sidebar-item"
                                data-id={item.id}
                                onClick={() => handleItemClick(item)}
                            >
                                {decodeHtml(item.description)}
                            </li>
                        ))}
                    </ul>
                </div>
            )}
        </>
    );
}
