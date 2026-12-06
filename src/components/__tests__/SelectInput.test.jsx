import React from "react";
import { configure, mount } from "enzyme";
import Adapter from "@wojtekmaj/enzyme-adapter-react-17";

import SelectInput from "../FormComponents/SelectInput";

configure({ adapter: new Adapter() });

const selectInputs = ["theOneRing", "Narya", "Nenya", "Vilya"];
describe("<SelectInput />", () => {
  it("Renders", () => {
    mount(
      <SelectInput
        options={selectInputs}
        optionLabels={selectInputs}
        // sdf
        value={selectInputs[0]}
      />
    );
  });
});
