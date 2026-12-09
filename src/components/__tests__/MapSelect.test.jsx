import React from "react";
import { render, fireEvent, act } from "@testing-library/react";
import L from "leaflet";

import MapSelect from "../FormComponents/MapSelect";

jest.mock("react-router-dom", () => ({
  ...jest.requireActual("react-router-dom"), // use actual for all non-hook parts
  useParams: () => ({ language: "en" }),
}));

// Leaflet decides whether it can use SVG by calling createSVGRect, which jsdom
// does not implement, so vector layers would get no renderer and adding one
// would throw. jsdom can render the SVG itself fine, so force the capability on.
L.Browser.svg = true;

// Leaflet keeps no registry of its maps and MapSelect builds its own
// MapContainer, so grab each map as it is created.
let map = null;
L.Map.addInitHook(function captureMap() {
  map = this;
});

const drawnGroup = () =>
  Object.values(map._layers).find((layer) => layer instanceof L.FeatureGroup);

const drawnCount = () => Object.keys(drawnGroup()._layers).length;

function drawRectangle(bounds) {
  map.fire(L.Draw.Event.CREATED, {
    layer: L.rectangle(bounds),
    layerType: "rectangle",
  });
}

const bbox = { north: 50, south: 49, east: -123, west: -124, polygon: "" };

// How MetadataForm drives it: the record lives in the parent and comes back
// down as a prop, so anything typed before a shape is drawn is only in the
// latest render.
const ControlledMapSelect = ({ onUpdate }) => {
  const [mapData, setMapData] = React.useState({});

  return (
    <MapSelect
      updateMap={(newData) => {
        setMapData(newData);
        onUpdate(newData);
      }}
      mapData={mapData}
      disabled={false}
      record={{}}
    />
  );
};

describe("<MapSelect />", () => {
  it("Renders the leaflet map with the drawing controls", () => {
    const { container } = render(
      <MapSelect
        updateMap={jest.fn()}
        mapData={{}}
        disabled={false}
        record={{}}
      />
    );

    expect(container.querySelector(".leaflet-container")).not.toBeNull();
    expect(container.querySelector(".leaflet-draw")).not.toBeNull();
  });

  it("Renders without the drawing controls when disabled", () => {
    const { container } = render(
      <MapSelect updateMap={jest.fn()} mapData={{}} disabled record={{}} />
    );

    expect(container.querySelector(".leaflet-container")).not.toBeNull();
    expect(container.querySelector(".leaflet-draw")).toBeNull();
  });

  it("Draws an existing bounding box on the map", () => {
    const { container } = render(
      <MapSelect updateMap={jest.fn()} mapData={bbox} disabled record={{}} />
    );

    expect(container.querySelectorAll("path").length).toBeGreaterThan(0);
  });

  // react-leaflet-draw registers its draw:created listener once, so the
  // onCreated it keeps is the one built on the first render. When the feature
  // group was held in state that closure kept reading the initial null and
  // threw, which stopped leaflet-draw reaching disable() and left the draw tool
  // armed with the old shape still on the map.
  it("Reports the drawn bounds back to the record", () => {
    const updateMap = jest.fn();
    render(
      <MapSelect
        updateMap={updateMap}
        mapData={{}}
        disabled={false}
        record={{}}
      />
    );

    drawRectangle([
      [48, -128],
      [50, -124],
    ]);

    expect(updateMap).toHaveBeenCalledWith(
      expect.objectContaining({
        north: 50,
        south: 48,
        east: -124,
        west: -128,
      })
    );
  });

  it("Replaces the previous shape instead of stacking a second one", () => {
    const updateMap = jest.fn();
    render(
      <MapSelect
        updateMap={updateMap}
        mapData={{}}
        disabled={false}
        record={{}}
      />
    );

    drawRectangle([
      [48, -128],
      [50, -124],
    ]);
    expect(drawnCount()).toBe(1);

    drawRectangle([
      [10, -30],
      [20, -20],
    ]);
    expect(drawnCount()).toBe(1);

    expect(updateMap).toHaveBeenLastCalledWith(
      expect.objectContaining({
        north: 20,
        south: 10,
        east: -20,
        west: -30,
      })
    );
  });

  // Same stale closure, second symptom: onCreated spreads the record over the
  // new bounds, so reading mapData directly would put back the copy it closed
  // over on the first render and wipe out the description.
  it("Keeps a description typed before the shape was drawn", () => {
    const onUpdate = jest.fn();
    const { container } = render(<ControlledMapSelect onUpdate={onUpdate} />);

    fireEvent.change(container.querySelector('input[name="en"]'), {
      target: { value: "Hecate Strait" },
    });

    // unlike the other draws here this one feeds state back into the component
    act(() => {
      drawRectangle([
        [48, -128],
        [50, -124],
      ]);
    });

    expect(onUpdate).toHaveBeenLastCalledWith(
      expect.objectContaining({
        description: expect.objectContaining({ en: "Hecate Strait" }),
        north: 50,
      })
    );
  });
});
