import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";

import SortableList, {
  HandlePointerSensor,
} from "../FormComponents/SortableList";

const rows = ["first", "second", "third"];

function renderList(props = {}) {
  return render(
    <SortableList onDrop={jest.fn()} {...props}>
      {rows.map((row) => (
        <div key={row}>
          <span>{row}</span>
          <button type="button" className="drag-handle">
            reorder {row}
          </button>
        </div>
      ))}
    </SortableList>
  );
}

// dnd-kit reports drag progress through an aria-live region. Its static
// screen-reader instructions sit elsewhere in the DOM and mention "draggable
// item" too, so match on the live region specifically.
const announcement = () => {
  const region = document.querySelector('[role="status"]');
  return region ? region.textContent.trim() : "";
};

describe("<SortableList />", () => {
  it("Renders every child", () => {
    renderList();

    rows.forEach((row) => expect(screen.getByText(row)).not.toBeNull());
  });

  it("Starts a drag from the keyboard", () => {
    const { container } = renderList();
    const row = container.querySelector('[aria-roledescription="sortable"]');

    row.focus();
    fireEvent.keyDown(row, { code: "Space", key: " " });

    expect(announcement()).toMatch(/draggable item/i);
  });
});

// Reordering itself, and dragging with a pointer, need a real browser: jsdom
// gives every element a zero-sized rect so dnd-kit cannot resolve what a drag
// is over, and it never activates a pointer drag at all. The activation rule
// below is the part that is ours, so it is covered directly.
describe("HandlePointerSensor", () => {
  const [{ handler }] = HandlePointerSensor.activators;

  function pointerOn(target, { button = 0, isPrimary = true } = {}) {
    return { nativeEvent: { button, isPrimary, target } };
  }

  let row;
  let handle;
  let label;

  beforeEach(() => {
    row = document.createElement("div");
    handle = document.createElement("button");
    handle.className = "drag-handle";
    label = document.createElement("span");
    row.append(label, handle);
    document.body.append(row);
  });

  afterEach(() => row.remove());

  it("Activates when the press starts inside the handle", () => {
    expect(handler(pointerOn(handle), { handleSelector: ".drag-handle" })).toBe(
      true
    );
  });

  it("Ignores a press outside the handle", () => {
    expect(handler(pointerOn(label), { handleSelector: ".drag-handle" })).toBe(
      false
    );
  });

  it("Activates anywhere when no handle is configured", () => {
    expect(handler(pointerOn(label), {})).toBe(true);
  });

  it("Ignores secondary and non-primary pointers", () => {
    expect(handler(pointerOn(handle, { button: 2 }), {})).toBe(false);
    expect(handler(pointerOn(handle, { isPrimary: false }), {})).toBe(false);
  });
});
