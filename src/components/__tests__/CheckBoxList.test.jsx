import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";

import CheckBoxList from "../FormComponents/CheckBoxList";

const mockOnChange = jest.fn();
const checkboxInputs = ["theOneRing", "Narya", "Nenya", "Vilya"];
describe("<CheckBoxList />", () => {
  it("Changes the checkbox when clicked", () => {
    render(
      <CheckBoxList
        value={["theOneRing", "Narya"]}
        options={checkboxInputs}
        optionLabels={checkboxInputs}
        onChange={mockOnChange}
      />
    );

    // theOneRing is already checked, so clicking it unchecks it
    fireEvent.click(screen.getAllByRole("checkbox")[0]);

    expect(mockOnChange).toHaveBeenCalledWith(["Narya"]);
  });
});
