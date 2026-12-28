import test from "node:test";
import assert from "node:assert/strict";
import {
  clampRadius,
  dedupePlaces,
  formatDistance,
  haversineMeters,
  isInMilan,
  isValidLatLng,
} from "../lib/geo.ts";

test("isValidLatLng validates bounds", () => {
  assert.equal(isValidLatLng(45.4642, 9.19), true);
  assert.equal(isValidLatLng(91, 9.19), false);
  assert.equal(isValidLatLng(45.46, Number.NaN), false);
});

test("isInMilan detects Milan vs outside", () => {
  assert.equal(isInMilan(45.4642, 9.19), true);
  assert.equal(isInMilan(48.8566, 2.3522), false);
});

test("haversineMeters calculates reasonable walking distance", () => {
  // Duomo to Pinacoteca di Brera (~870m)
  const d = haversineMeters(45.4642, 9.19, 45.4719, 9.1879);
  assert.ok(d > 750 && d < 1000, `Expected ~870m, got ${d}`);
});

test("formatDistance formats meters and kilometers", () => {
  assert.equal(formatDistance(400), "400 m · 5 min walk");
  assert.equal(formatDistance(1600), "1.6 km");
});

test("clampRadius bounds values cleanly", () => {
  assert.equal(clampRadius(50), 200);
  assert.equal(clampRadius(99999), 12000);
  assert.equal(clampRadius("invalid", 700), 700);
});

test("dedupePlaces merges large-building duplicates and preserves distinct neighbors", () => {
  const out = dedupePlaces([
    {
      name: "Museo Nazionale Scienza e Tecnologia",
      wikiTitle: "Museo Nazionale Scienza e Tecnologia Leonardo da Vinci",
      lat: 45.46302,
      lng: 9.17124,
      source: "curated",
    },
    {
      name: "Museo della Scienza e della Tecnologia Leonardo da Vinci",
      lat: 45.4635,
      lng: 9.1722,
      source: "osm",
    },
    {
      name: "Basilica di Sant'Ambrogio",
      lat: 45.46224,
      lng: 9.17534,
      source: "curated",
    },
  ]);
  assert.equal(out.length, 2);
  assert.equal(out[0].source, "curated");
  assert.equal(out[1].name, "Basilica di Sant'Ambrogio");
});

test("dedupePlaces collapses Italian singular/plural park duplicates like Giardini/Giardino Perego", () => {
  const out = dedupePlaces([
    { name: "Giardino Perego", lat: 45.47302, lng: 9.19312, source: "curated" },
    { name: "Giardini Perego", lat: 45.47205, lng: 9.19204, source: "wikipedia" },
  ]);
  assert.equal(out.length, 1);
  assert.equal(out[0].source, "curated");
});
test("dedupePlaces preserves distinct historic houses with different street numbers", () => {
  const out = dedupePlaces([
    { name: "Casa Corso Venezia 32", lat: 45.4712, lng: 9.2015, source: "curated" },
    { name: "Casa Corso Venezia 36", lat: 45.4715, lng: 9.2018, source: "curated" },
  ]);
  assert.equal(out.length, 2);
});