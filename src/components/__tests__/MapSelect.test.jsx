import React from "react";
import { render } from "@testing-library/react";

import MapSelect from "../FormComponents/MapSelect";

jest.mock("react-router-dom", () => ({
  ...jest.requireActual("react-router-dom"), // use actual for all non-hook parts
  useParams: () => ({ language: "en" }),
}));

// mapData is left empty on purpose. Drawing a Polygon or Rectangle makes
// leaflet reach for an SVG or canvas renderer, and jsdom implements neither
// (no createSVGRect), so those layers cannot be exercised here - they need a
// real browser.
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
});
