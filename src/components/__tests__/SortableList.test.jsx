import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";

import SortableList, {
  HandlePointerSensor,
} from "../FormComponents/SortableList";

const rows = ["first", "second", "third"];

function renderList(props = {}) {
  return render(
    <SortableList onDrop={jest.fn()} dragHandleSelector=".drag-handle" {...props}>
      {rows.map((row) => (
        <div key={row}>
          <span>{row}</span>
          <button type="button">delete {row}</button>
          <button type="button" className="drag-handle">
            reorder {row}
          </button>
        </div>
      ))}
    </SortableList>
  );
}

const firstRow = (container) =>
  container.querySelector('[aria-roledescription="sortable"]');

// jsdom's StyleSheetList and CSSRuleList index fine but spread to undefined
const listOf = (collection) =>
  Array.from({ length: collection.length }, (unused, i) => collection[i]);

// jsdom resolves no touch-action at all through getComputedStyle, so find the
// rule emotion inserted for this element and read it from there instead.
const touchAction = (element) =>
  listOf(document.styleSheets)
    .flatMap((sheet) => listOf(sheet.cssRules))
    // at-rules have no selector
    .filter((rule) => rule.selectorText && element.matches(rule.selectorText))
    .map((rule) => rule.style.getPropertyValue("touch-action"))
    .filter(Boolean)
    .pop() || "";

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
    const row = firstRow(container);

    row.focus();
    fireEvent.keyDown(row, { code: "Space", key: " " });

    expect(announcement()).toMatch(/draggable item/i);
  });

  // Keydowns from the buttons inside a row bubble up to the sortable wrapper,
  // so without the row naming itself as the activator node, Space or Enter on
  // clone, delete or save would start a drag instead of pressing the button.
  it("Ignores a keypress that came from a control inside the row", () => {
    renderList();

    const button = screen.getByText(/delete first/);
    button.focus();
    fireEvent.keyDown(button, { code: "Space", key: " " });

    expect(announcement()).toBe("");
  });

  it("Is neither sortable nor focusable when disabled", () => {
    const onDrop = jest.fn();
    const { container } = renderList({ disabled: true, onDrop });
    const row = firstRow(container);

    expect(row.getAttribute("tabindex")).toBe("-1");

    row.focus();
    fireEvent.keyDown(row, { code: "Space", key: " " });

    expect(announcement()).toBe("");
    expect(onDrop).not.toHaveBeenCalled();
  });

  // The pointer sensor never sees a touch drag through to the end unless the
  // drag surface opts out of panning.
  it("Takes panning away from the drag handle, not the whole row", () => {
    const { container } = renderList();

    expect(touchAction(container.querySelector(".drag-handle"))).toBe("none");
    expect(touchAction(firstRow(container))).not.toBe("none");
  });

  it("Takes panning away from the row when there is no handle", () => {
    const { container } = renderList({ dragHandleSelector: undefined });

    expect(touchAction(firstRow(container))).toBe("none");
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
