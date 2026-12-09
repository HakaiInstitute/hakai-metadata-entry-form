import React from "react";
import { render } from "@testing-library/react";

import SelectInput from "../FormComponents/SelectInput";

const selectInputs = ["theOneRing", "Narya", "Nenya", "Vilya"];
describe("<SelectInput />", () => {
  it("Renders", () => {
    render(
      <SelectInput
        options={selectInputs}
        optionLabels={selectInputs}
        value={selectInputs[0]}
      />
    );
  });
});
