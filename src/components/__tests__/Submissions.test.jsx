import React from "react";
import { render } from "@testing-library/react";

import Submissions from "../Pages/Submissions";

jest.mock("react-router-dom", () => ({
  ...jest.requireActual("react-router-dom"), // use actual for all non-hook parts
  useParams: () => ({}),
}));

describe("<Submissions />", () => {
  it("Renders", () => {
    render(
      <Submissions match={{ params: { region: "pacific", language: "en" } }} />
    );
  });
});
