import { AdapterDateFns } from "@mui/x-date-pickers/AdapterDateFns";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";

import { TextField } from "@mui/material";
import React from "react";

import { I18n } from "../I18n";

function formatDate(date) {
  try {
    const d = date.getDate();
    const m = date.getMonth();
    const y = date.getFullYear();
    // This is to get around the issue of timezones and dates
    return (new Date(y, m, d, 12, 0, 0, 0)).toISOString();
  } catch (e) {
    return null;
  }
}

// Records store dates as ISO strings, the pickers work in Date objects
function toDate(value) {
  if (!value) return null;
  return value instanceof Date ? value : new Date(value);
}

const DateInput = ({ onChange, value, name, disabled, dateStart, dateEnd }) => {
  return (
    <LocalizationProvider dateAdapter={AdapterDateFns}>
      <DatePicker
        disabled={disabled}
        label={<I18n en="Select date" fr="Sélectionner une date" />}
        inputFormat="yyyy-MM-dd"
        value={toDate(value)}
        minDate={toDate(dateStart) || new Date("1100-01-01")}
        maxDate={toDate(dateEnd) || undefined}
        onChange={(dateSelected) => {
          return onChange({
            target: { name, value: formatDate(dateSelected) },
          });
        }}
        OpenPickerButtonProps={{
          "aria-label": "change date",
        }}
        renderInput={(params) => (
          <TextField
            // eslint-disable-next-line react/jsx-props-no-spreading
            {...params}
            margin="normal"
            id="date-picker-dialog"
          />
        )}
      />
    </LocalizationProvider>
  );
};

export default DateInput;
