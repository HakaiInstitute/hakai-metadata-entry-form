import React, { useCallback } from "react";
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import { restrictToVerticalAxis } from "@dnd-kit/modifiers";
import {
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

// Replaces react-smooth-dnd, which is unmaintained. The onDrop contract is kept
// the same - { removedIndex, addedIndex } - so the lists that use this did not
// have to change how they reorder their items.
//
// react-smooth-dnd picked its drag handle with a CSS selector. dnd-kit instead
// expects the handle to carry the drag listeners, and the handles here are
// buried inside each row's markup, so the selector is honoured by filtering
// pointer activation instead.
// exported so the activation rule can be unit tested - jsdom cannot drive a
// real pointer drag, so this is the only way to cover the handle filtering
export class HandlePointerSensor extends PointerSensor {
  static activators = [
    {
      eventName: "onPointerDown",
      handler: ({ nativeEvent: event }, { handleSelector, onActivation }) => {
        if (!event.isPrimary || event.button !== 0) return false;
        if (
          handleSelector &&
          !(
            event.target instanceof Element &&
            event.target.closest(handleSelector)
          )
        ) {
          return false;
        }
        if (onActivation) onActivation({ event });
        return true;
      },
    },
  ];
}

const SortableItem = ({ id, children }) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    // keep the row being dragged above its neighbours
    ...(isDragging && { position: "relative", zIndex: 1 }),
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      // eslint-disable-next-line react/jsx-props-no-spreading
      {...attributes}
      // eslint-disable-next-line react/jsx-props-no-spreading
      {...listeners}
    >
      {children}
    </div>
  );
};

const SortableList = ({ onDrop, dragHandleSelector, children }) => {
  const items = React.Children.toArray(children);
  const ids = items.map((item, i) => String(i));

  const sensors = useSensors(
    useSensor(HandlePointerSensor, {
      handleSelector: dragHandleSelector,
      // let a click through rather than treating every press as a drag
      activationConstraint: { distance: 8 },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragEnd = useCallback(
    ({ active, over }) => {
      if (!over || active.id === over.id) return;
      onDrop({
        removedIndex: Number(active.id),
        addedIndex: Number(over.id),
      });
    },
    [onDrop]
  );

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      modifiers={[restrictToVerticalAxis]}
      onDragEnd={handleDragEnd}
    >
      <SortableContext items={ids} strategy={verticalListSortingStrategy}>
        {items.map((child, i) => (
          <SortableItem key={ids[i]} id={ids[i]}>
            {child}
          </SortableItem>
        ))}
      </SortableContext>
    </DndContext>
  );
};

export default SortableList;
