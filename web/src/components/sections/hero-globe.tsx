"use client";

import { useEffect, useRef } from "react";
import {
  geoEquirectangular,
  geoGraticule10,
  geoInterpolate,
  geoOrthographic,
  geoPath,
} from "d3-geo";
import { feature } from "topojson-client";
import landTopology from "world-atlas/land-110m.json";
import { cn } from "@/lib/utils";
import { heroOrigin, heroRoutes, type GeoPoint } from "@/config/site";

// Timing of one flight (milliseconds)
const FLIGHT_MS = 7000;
const HOLD_MS = 1800;
const CYCLE_MS = FLIGHT_MS + HOLD_MS;

const RAD = Math.PI / 180;
const ARC_STEPS = 72;
const ARC_HEIGHT = 0.16; // how high the flight arc rises above the globe (fraction of radius)

const ARIA_LABEL = `A plane flying from ${heroOrigin.city} to ${heroRoutes
  .map((route) => route.city)
  .join(", ")} across a globe`;

type Vec3 = [number, number, number];
type LandDot = [lon: number, lat: number, x: number, y: number, z: number];

// A point on the sphere as a 3D unit vector. Used to tell whether it faces us.
function toVec(lon: number, lat: number): Vec3 {
  const cosLat = Math.cos(lat * RAD);
  return [cosLat * Math.cos(lon * RAD), cosLat * Math.sin(lon * RAD), Math.sin(lat * RAD)];
}

function dot(a: Vec3, b: Vec3) {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function easeInOut(t: number) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

// Turn the land outline into a grid of dots by painting it on a tiny hidden
// canvas and checking which grid points land on it.
function buildLandDots(): LandDot[] {
  const topology = landTopology as unknown as Parameters<typeof feature>[0];
  const land = feature(topology, topology.objects.land);

  const width = 360;
  const height = 180;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return [];

  const flat = geoEquirectangular()
    .scale(width / (2 * Math.PI))
    .translate([width / 2, height / 2]);
  ctx.fillStyle = "#000";
  ctx.beginPath();
  geoPath(flat, ctx)(land);
  ctx.fill();

  const pixels = ctx.getImageData(0, 0, width, height).data;
  const dots: LandDot[] = [];
  const step = 1.6; // degrees between dots

  for (let lat = -56; lat <= 82; lat += step) {
    // Dots get farther apart sideways near the poles so spacing stays even.
    const lonStep = step / Math.max(Math.cos(lat * RAD), 0.15);
    for (let lon = -180; lon < 180; lon += lonStep) {
      const x = Math.min(width - 1, Math.floor(lon + 180));
      const y = Math.min(height - 1, Math.floor(90 - lat));
      if (pixels[(y * width + x) * 4 + 3] > 100) {
        const [vx, vy, vz] = toVec(lon, lat);
        dots.push([lon, lat, vx, vy, vz]);
      }
    }
  }
  return dots;
}

type Props = {
  /** Called when the plane starts a new route, with the route's index. */
  onRouteChange?: (index: number) => void;
  className?: string;
};

export function HeroGlobe({ onRouteChange, className }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const onRouteChangeRef = useRef(onRouteChange);

  useEffect(() => {
    onRouteChangeRef.current = onRouteChange;
  }, [onRouteChange]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const dots = buildLandDots();
    const graticule = geoGraticule10();
    const fontFamily = getComputedStyle(canvas).fontFamily;

    const projection = geoOrthographic().precision(0.5);
    const path = geoPath(projection, ctx);

    const routes = heroRoutes.map((route) => {
      const interpolate = geoInterpolate(heroOrigin.coords, route.coords) as (
        t: number,
      ) => GeoPoint;
      const mid = interpolate(0.5);
      return { ...route, interpolate, target: [-mid[0], -clamp(mid[1], -30, 68)] as GeoPoint };
    });

    // Layout (set in resize)
    let size = 0;
    let cx = 0;
    let cy = 0;
    let radius = 0;

    // Camera and clock
    let lambda = routes[0].target[0];
    let phi = routes[0].target[1];
    let elapsed = reduceMotion ? FLIGHT_MS * 0.5 : 0;
    let currentRoute = 0;

    type ArcPoint = { x: number; y: number; front: boolean };

    const arcPoint = (
      route: (typeof routes)[number],
      s: number,
      centerVec: Vec3,
    ): ArcPoint | null => {
      const [lon, lat] = route.interpolate(s);
      const projected = projection([lon, lat]);
      if (!projected) return null;
      // Push the point away from the globe's center to make the arc rise.
      const lift = 1 + ARC_HEIGHT * Math.sin(Math.PI * s);
      return {
        x: cx + (projected[0] - cx) * lift,
        y: cy + (projected[1] - cy) * lift,
        front: dot(toVec(lon, lat), centerVec) > 0,
      };
    };

    const strokeArc = (
      route: (typeof routes)[number],
      endS: number,
      centerVec: Vec3,
      width: number,
      alpha: number,
      fadeIn: boolean,
    ) => {
      ctx.lineWidth = width;
      ctx.lineCap = "round";
      let previous: ArcPoint | null = null;
      for (let i = 0; i <= ARC_STEPS; i++) {
        const t = i / ARC_STEPS;
        const point = arcPoint(route, t * endS, centerVec);
        if (previous && point && previous.front && point.front) {
          const a = fadeIn ? (0.06 + 0.94 * t) * alpha : alpha;
          ctx.strokeStyle = `rgba(190, 208, 255, ${a})`;
          ctx.beginPath();
          ctx.moveTo(previous.x, previous.y);
          ctx.lineTo(point.x, point.y);
          ctx.stroke();
        }
        previous = point;
      }
    };

    const drawMarker = (
      coords: GeoPoint,
      label: string,
      centerVec: Vec3,
      alpha: number,
      pulse: number,
    ) => {
      if (dot(toVec(coords[0], coords[1]), centerVec) <= 0.04) return;
      const p = projection(coords);
      if (!p) return;
      const [x, y] = p;

      ctx.globalAlpha = alpha;

      const glow = ctx.createRadialGradient(x, y, 0, x, y, 14);
      glow.addColorStop(0, "rgba(245, 165, 36, 0.55)");
      glow.addColorStop(1, "rgba(245, 165, 36, 0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(x, y, 14, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = `rgba(245, 165, 36, ${(1 - pulse) * 0.7})`;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(x, y, 4 + pulse * 16, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(x, y, 3.2, 0, Math.PI * 2);
      ctx.fill();

      const fontSize = clamp(size * 0.026, 11, 14);
      ctx.font = `600 ${fontSize}px ${fontFamily}`;
      const labelOnLeft = x > cx + radius * 0.55;
      ctx.textAlign = labelOnLeft ? "right" : "left";
      ctx.textBaseline = "middle";
      const labelX = labelOnLeft ? x - 10 : x + 10;
      ctx.lineJoin = "round";
      ctx.lineWidth = 3;
      ctx.strokeStyle = "rgba(10, 19, 48, 0.85)";
      ctx.strokeText(label, labelX, y);
      ctx.fillStyle = "#ffffff";
      ctx.fillText(label, labelX, y);

      ctx.globalAlpha = 1;
    };

    const drawPlane = (x: number, y: number, angle: number, scale: number, alpha: number) => {
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(x, y);
      ctx.rotate(angle + Math.PI / 2); // the plane shape points "up"
      ctx.scale(scale, scale);
      ctx.shadowColor = "rgba(150, 178, 255, 0.95)";
      ctx.shadowBlur = 14;
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.moveTo(0, -10);
      ctx.lineTo(2, -4);
      ctx.lineTo(10, 2);
      ctx.lineTo(10, 4);
      ctx.lineTo(2, 2);
      ctx.lineTo(1.5, 7);
      ctx.lineTo(4, 9);
      ctx.lineTo(4, 10.5);
      ctx.lineTo(0, 9.5);
      ctx.lineTo(-4, 10.5);
      ctx.lineTo(-4, 9);
      ctx.lineTo(-1.5, 7);
      ctx.lineTo(-2, 2);
      ctx.lineTo(-10, 4);
      ctx.lineTo(-10, 2);
      ctx.lineTo(-2, -4);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    };

    const frame = (dt: number) => {
      if (size === 0) return;

      // Which route are we on, and how far along is the plane?
      const routeIndex = Math.floor(elapsed / CYCLE_MS) % routes.length;
      const local = elapsed % CYCLE_MS;
      const route = routes[routeIndex];
      const s = easeInOut(Math.min(local / FLIGHT_MS, 1));
      const arrived = local >= FLIGHT_MS;
      const overlay = Math.min(1, local / 450) * Math.min(1, (CYCLE_MS - local) / 500);

      if (routeIndex !== currentRoute) {
        currentRoute = routeIndex;
        onRouteChangeRef.current?.(routeIndex);
      }

      // Ease the camera toward the middle of the current route.
      const ease = 1 - Math.exp(-dt / 700);
      let deltaLambda = route.target[0] - lambda;
      deltaLambda = ((deltaLambda + 540) % 360) - 180;
      lambda += deltaLambda * ease;
      phi += (route.target[1] - phi) * ease;

      projection
        .translate([cx, cy])
        .scale(radius)
        .rotate([lambda, phi, -10]);
      const centerVec = toVec(-lambda, -phi);

      ctx.clearRect(0, 0, size, size);

      // Soft atmosphere around the globe
      const rim = ctx.createRadialGradient(cx, cy, radius * 0.9, cx, cy, radius * 1.16);
      rim.addColorStop(0, "rgba(120, 149, 232, 0)");
      rim.addColorStop(0.25, "rgba(120, 149, 232, 0.38)");
      rim.addColorStop(1, "rgba(120, 149, 232, 0)");
      ctx.fillStyle = rim;
      ctx.beginPath();
      ctx.arc(cx, cy, radius * 1.16, 0, Math.PI * 2);
      ctx.fill();

      // The ocean
      const body = ctx.createRadialGradient(
        cx - radius * 0.3,
        cy - radius * 0.35,
        radius * 0.1,
        cx,
        cy,
        radius,
      );
      body.addColorStop(0, "#1f3d8f");
      body.addColorStop(0.55, "#132760");
      body.addColorStop(1, "#0a1330");
      ctx.fillStyle = body;
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.fill();

      // Faint latitude and longitude lines
      ctx.strokeStyle = "rgba(120, 149, 232, 0.14)";
      ctx.lineWidth = 0.6;
      ctx.beginPath();
      path(graticule);
      ctx.stroke();

      // Land, drawn as dots. Dots near the edge are dimmer, which gives depth.
      const dotSize = Math.max(0.8, radius * 0.0045);
      ctx.fillStyle = "#a9bdf5";
      for (const d of dots) {
        const facing = d[2] * centerVec[0] + d[3] * centerVec[1] + d[4] * centerVec[2];
        if (facing <= 0.02) continue;
        const p = projection([d[0], d[1]]);
        if (!p) continue;
        ctx.globalAlpha = 0.2 + 0.75 * facing;
        ctx.fillRect(p[0] - dotSize, p[1] - dotSize, dotSize * 2, dotSize * 2);
      }
      ctx.globalAlpha = 1;

      // The flight path: a faint dotted full route plus a glowing trail behind the plane
      ctx.setLineDash([2, 6]);
      strokeArc(route, 1, centerVec, 1.2, 0.3 * overlay, false);
      ctx.setLineDash([]);
      strokeArc(route, s, centerVec, 5, 0.14 * overlay, true);
      strokeArc(route, s, centerVec, 1.7, 0.95 * overlay, true);

      // Cities
      const pulse = arrived ? (elapsed % 1400) / 1400 : 0.5;
      drawMarker(heroOrigin.coords, heroOrigin.city, centerVec, 1, (elapsed % 2200) / 2200);
      drawMarker(route.coords, route.city, centerVec, overlay, arrived ? pulse : 1);

      // The plane
      const here = arcPoint(route, s, centerVec);
      if (here && here.front) {
        const lookAhead = s < 0.99;
        const other = arcPoint(route, lookAhead ? s + 0.01 : s - 0.01, centerVec);
        if (other) {
          let angle = Math.atan2(other.y - here.y, other.x - here.x);
          if (!lookAhead) angle += Math.PI;
          const scale = ((radius * 0.05) / 10) * (1 + 0.3 * Math.sin(Math.PI * s));
          drawPlane(here.x, here.y, angle, scale, overlay);
        }
      }
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width === 0) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      size = Math.round(rect.width);
      canvas.width = size * dpr;
      canvas.height = size * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cx = size / 2;
      cy = size / 2;
      radius = size * 0.4;
      frame(0); // redraw right away so resizing never shows a blank canvas
    };

    // Animation loop. It only runs while the globe is on screen and the tab is visible.
    let rafId = 0;
    let lastTime = 0;
    let running = false;
    let inView = true;

    const tick = (now: number) => {
      const dt = lastTime ? Math.min(now - lastTime, 64) : 16;
      lastTime = now;
      elapsed += dt;
      frame(dt);
      rafId = requestAnimationFrame(tick);
    };
    const start = () => {
      if (running || reduceMotion) return;
      running = true;
      lastTime = 0;
      rafId = requestAnimationFrame(tick);
    };
    const stop = () => {
      running = false;
      cancelAnimationFrame(rafId);
    };

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);

    const intersectionObserver = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      if (inView && !document.hidden) start();
      else stop();
    });
    intersectionObserver.observe(canvas);

    const onVisibility = () => {
      if (document.hidden) stop();
      else if (inView) start();
    };
    document.addEventListener("visibilitychange", onVisibility);

    resize();
    canvas.dataset.ready = "true"; // fades the canvas in (see className below)

    return () => {
      stop();
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      role="img"
      aria-label={ARIA_LABEL}
      className={cn(
        "size-full opacity-0 transition-opacity duration-1000 data-[ready=true]:opacity-100",
        className,
      )}
    />
  );
}