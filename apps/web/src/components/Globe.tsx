import { useEffect, useRef } from "react";
import * as Cesium from "cesium";
import "cesium/Build/Cesium/Widgets/widgets.css";
import { getPeaksByBbox, PeakLite } from "../lib/api";

type Props = {
  onSelectPeakId: (peakId: string) => void;
};

function radToDeg(v: number) {
  return (v * 180) / Math.PI;
}

function clampLon(lon: number) {
  // Cesium 计算出来可能会略超出范围
  if (lon > 180) return 180;
  if (lon < -180) return -180;
  return lon;
}

export default function Globe({ onSelectPeakId }: Props) {
  const elRef = useRef<HTMLDivElement | null>(null);
  const viewerRef = useRef<Cesium.Viewer | null>(null);
  const refreshTimerRef = useRef<number | null>(null);
  const lastBboxKeyRef = useRef<string>("");

  useEffect(() => {
    if (!elRef.current) return;

    const viewer = new Cesium.Viewer(elRef.current, {
      timeline: false,
      animation: false,
      geocoder: false,
      homeButton: true,
      baseLayerPicker: false,
      sceneModePicker: false,
      navigationHelpButton: false,
      infoBox: false,
      selectionIndicator: false
    });

    viewer.scene.globe.depthTestAgainstTerrain = false;
    viewer.scene.requestRenderMode = true;
    viewer.scene.maximumRenderTimeChange = Infinity;

    // 默认视角：稍微拉远一点
    viewer.camera.setView({
      destination: Cesium.Cartesian3.fromDegrees(0, 20, 20_000_000)
    });

    viewerRef.current = viewer;

    const handler = new Cesium.ScreenSpaceEventHandler(viewer.scene.canvas);
    handler.setInputAction((click: any) => {
      const picked = viewer.scene.pick(click.position);
      if (!picked) return;
      const entity = (picked as any).id;
      if (entity instanceof Cesium.Entity && typeof entity.id === "string") {
        onSelectPeakId(entity.id);
      }
    }, Cesium.ScreenSpaceEventType.LEFT_CLICK);

    async function refreshPeaks() {
      const rectangle = viewer.camera.computeViewRectangle(viewer.scene.globe.ellipsoid);
      if (!rectangle) return;

      const west = clampLon(radToDeg(rectangle.west));
      const south = radToDeg(rectangle.south);
      const east = clampLon(radToDeg(rectangle.east));
      const north = radToDeg(rectangle.north);

      // 以 bbox 作为缓存 key，避免频繁重复请求
      const key = `${west.toFixed(2)},${south.toFixed(2)},${east.toFixed(2)},${north.toFixed(2)}`;
      if (key === lastBboxKeyRef.current) return;
      lastBboxKeyRef.current = key;

      const { peaks } = await getPeaksByBbox({ west, south, east, north, limit: 1500 });
      renderPeaks(viewer, peaks);
      viewer.scene.requestRender();
    }

    function scheduleRefresh() {
      if (refreshTimerRef.current) window.clearTimeout(refreshTimerRef.current);
      refreshTimerRef.current = window.setTimeout(() => {
        void refreshPeaks().catch(() => {});
      }, 250);
    }

    viewer.camera.moveEnd.addEventListener(scheduleRefresh);
    scheduleRefresh();

    return () => {
      viewer.camera.moveEnd.removeEventListener(scheduleRefresh);
      handler.destroy();
      viewer.destroy();
      viewerRef.current = null;
    };
  }, [onSelectPeakId]);

  return <div ref={elRef} className="globe" />;
}

function renderPeaks(viewer: Cesium.Viewer, peaks: PeakLite[]) {
  viewer.entities.removeAll();

  for (const p of peaks) {
    const color =
      p.ele && p.ele >= 8000
        ? Cesium.Color.fromCssColorString("#f97316")
        : p.ele && p.ele >= 5000
          ? Cesium.Color.fromCssColorString("#a855f7")
          : Cesium.Color.fromCssColorString("#22c55e");

    viewer.entities.add({
      id: p.id,
      name: p.name,
      position: Cesium.Cartesian3.fromDegrees(p.lon, p.lat, 0),
      point: {
        pixelSize: 6,
        color,
        outlineColor: Cesium.Color.fromCssColorString("#0b1020"),
        outlineWidth: 2
      },
      label: {
        text: p.name,
        show: false,
        font: "12px sans-serif",
        fillColor: Cesium.Color.WHITE,
        outlineColor: Cesium.Color.BLACK,
        outlineWidth: 3,
        pixelOffset: new Cesium.Cartesian2(0, -16),
        horizontalOrigin: Cesium.HorizontalOrigin.CENTER
      }
    });
  }
}

