// utils/unitmap.tsx
import {
  TripStateInstance,
  attachResetViewControl,
} from "./tripState";

interface UnitPoint {
  id?: number;
  lat: number;
  lng: number;
  name: string;
}

interface UnitStage {
  stage: number;
  points: UnitPoint[];
}

interface UnitMapParams {
  TripMap: any;
  tripId?: string;
  initialCenter?: google.maps.LatLngLiteral;
  initialZoom?: number;
}

// Optional distinct colors per stage so stages are visually distinguishable
const STAGE_COLORS: string[] = [
  "#2563EB", // Blue
  "#D97706", // Amber
  "#E7EA33", // Yellow
  "#0891B2", // Cyan
  "#000000", // Black
  "#0891B2", // Cyan
  "#000000", // Black  
];

export async function UnitMap(
  params: UnitMapParams,
  state: TripStateInstance,
  signal: AbortSignal,
  setLoadingMessage: React.Dispatch<React.SetStateAction<string | null>>
): Promise<void> {
  const currentMap = params.TripMap;
  if (!currentMap || signal.aborted) return;

  setLoadingMessage("Loading unit map stages...");

  try {
    const { Polyline } = (await google.maps.importLibrary(
      "maps"
    )) as google.maps.MapsLibrary;
    if (signal.aborted) return;

    let stages: UnitStage[] = [];

    // 1. Fetch stages from Prisma `RouteUnit` API
    try {
      const res = await fetch("/api/routeunit", { signal });
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data.stages)) {
          stages = data.stages;
        }
      }
    } catch (err) {
      console.warn("API /api/routeunit fetch failed, trying CSV fallback:", err);
    }

    // 2. Fallback to `/csvs/routeunit.csv` if DB returned empty or failed
    if (stages.length === 0) {
      stages = await loadRouteUnitFromCSV("/csvs/routeunit.csv", signal);
    }

    if (signal.aborted || stages.length === 0) return;

    const bounds = new google.maps.LatLngBounds();

    // 3. Draw directional arrow polylines for each stage
    stages.forEach((stageObj, stageIdx) => {
      if (signal.aborted) return;
      const pts = stageObj.points;
      if (!pts || pts.length < 2) return;

      const color = STAGE_COLORS[stageIdx % STAGE_COLORS.length];

      const arrowSymbol: google.maps.Symbol = {
        path: google.maps.SymbolPath.FORWARD_CLOSED_ARROW,
        scale: 2,
        strokeColor: color,
        fillColor: color,
        fillOpacity: 1,
      };

      // Draw an arrow segment between each consecutive pair of points in the stage
      for (let i = 0; i < pts.length - 1; i++) {
        const start: google.maps.LatLngLiteral = {
          lat: pts[i].lat,
          lng: pts[i].lng,
        };
        const end: google.maps.LatLngLiteral = {
          lat: pts[i + 1].lat,
          lng: pts[i + 1].lng,
        };

        bounds.extend(start);
        bounds.extend(end);

        const segmentPolyline = new Polyline({
          path: [start, end],
          geodesic: true,
          strokeColor: color,
          strokeOpacity: 0.95,
          strokeWeight: 3,
          icons: [
            {
              icon: arrowSymbol,
              offset: "100%", // Arrowhead points directly into `end`
            },
          ],
          map: currentMap,
        });

        // Register in state so `clearPolylines(state)` removes it on route change
        state.mapPolylines.push(segmentPolyline);
      }
    });

    // 4. Center/zoom map and attach Reset Zoom button
    if (params.initialCenter && params.initialZoom !== undefined) {
      currentMap.setCenter(params.initialCenter);
      currentMap.setZoom(params.initialZoom);
      attachResetViewControl(
        currentMap,
        params.initialCenter,
        params.initialZoom
      );
    } else if (!bounds.isEmpty()) {
      currentMap.fitBounds(bounds);
      attachResetViewControl(currentMap, bounds.getCenter().toJSON(), 12);
    }
  } catch (error) {
    console.error("Error rendering UnitMap:", error);
  }
}

async function loadRouteUnitFromCSV(
  csvPath: string,
  signal: AbortSignal
): Promise<UnitStage[]> {
  try {
    const response = await fetch(csvPath, { signal });
    if (signal.aborted || !response.ok) return [];

    const text = await response.text();
    const rows = text.split("\n").slice(1);
    const grouped: Record<number, UnitPoint[]> = {};

    for (const rawRow of rows) {
      const row = rawRow.trim();
      if (!row) continue;

      // Expected columns: stage, lat, lng, name
      const cols = row.split(",").map((c) => c.replace(/^"|"$/g, "").trim());
      const stage = parseInt(cols[0], 10);
      const lat = parseFloat(cols[1]);
      const lng = parseFloat(cols[2]);
      const name = cols[3] || "";

      if (isNaN(stage) || isNaN(lat) || isNaN(lng)) continue;

      if (!grouped[stage]) grouped[stage] = [];
      grouped[stage].push({ lat, lng, name });
    }

    return Object.keys(grouped)
      .map(Number)
      .sort((a, b) => a - b)
      .map((stage) => ({
        stage,
        points: grouped[stage],
      }));
  } catch (err) {
    console.error("Error loading routeunit.csv fallback:", err);
    return [];
  }
}
