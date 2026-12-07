import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";

import BilingualTextInput from "../FormComponents/BilingualTextInput";

const mockOnChange = jest.fn();

jest.mock("react-router-dom", () => ({
  ...jest.requireActual("react-router-dom"), // use actual for all non-hook parts
  useParams: () => ({
    language: "en",
  }),
}));

describe("<BilingualTextInput />", () => {
  it("Updates the text when it is typed in", () => {
    render(<BilingualTextInput onChange={mockOnChange} />);

    // The first text field is english, second is french. They use the same
    // method to change text so only testing the first is necessary
    fireEvent.change(screen.getAllByRole("textbox")[0], {
      target: { value: "1" },
    });

    expect(mockOnChange).toHaveBeenCalled();
  });
});
