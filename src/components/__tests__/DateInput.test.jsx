import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";

import DateInput from "../FormComponents/DateInput";

const mockComponentName = "date";
const mockOnChange = jest.fn();

jest.mock("react-router-dom", () => ({
  ...jest.requireActual("react-router-dom"), // use actual for all non-hook parts
  useParams: () => ({
    language: "en",
  }),
}));

beforeAll(() => {
  jest.useFakeTimers("modern");
  jest.setSystemTime(new Date("2021-10-08T12:00:00.000"));
});

afterAll(() => {
  jest.useRealTimers();
});

describe("<DateInput />", () => {
  it("Updates the date when it is changed", () => {
    render(
      <DateInput
        value={null}
        name={mockComponentName}
        onChange={mockOnChange}
      />
    );

    fireEvent.change(screen.getByRole("textbox"), {
      target: { value: "2021-10-08" },
    });

    // The component normalises the picked day to noon before serialising it,
    // to keep the date stable across timezones
    const expectedValue = new Date(2021, 9, 8, 12, 0, 0, 0).toISOString();

    expect(mockOnChange).toHaveBeenCalledWith({
      target: { value: expectedValue, name: mockComponentName },
    });
  });
});
