import React from "react";
import { render } from "@testing-library/react";
import { BrowserRouter } from "react-router-dom";

import MetadataForm from "../Pages/MetadataForm";

jest.mock("react-router-dom", () => ({
  ...jest.requireActual("react-router-dom"), // use actual for all non-hook parts
  useParams: () => ({ language: "en", region: "pacific" }),
}));

describe("<MetadataForm />", () => {
  it("Renders", () => {
    render(
      <BrowserRouter>
        <MetadataForm />
      </BrowserRouter>
    );
  });
});
