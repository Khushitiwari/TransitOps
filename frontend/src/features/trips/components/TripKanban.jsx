import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import { AnimatePresence } from 'framer-motion';
import TripCard from './TripCard.jsx';
import { TRIP_STATUS, STATUS_LABELS } from '../../../utils/constants.js';
import { text, bg } from '../../../utils/theme.js';

const columns = [
  TRIP_STATUS.DRAFT,
  TRIP_STATUS.DISPATCHED,
  TRIP_STATUS.COMPLETED,
  TRIP_STATUS.CANCELLED,
];

const ALLOWED_MOVES = {
  [TRIP_STATUS.DRAFT]: [TRIP_STATUS.DISPATCHED, TRIP_STATUS.CANCELLED],
  [TRIP_STATUS.DISPATCHED]: [TRIP_STATUS.COMPLETED, TRIP_STATUS.CANCELLED],
};

export function canDragTrip(trip, { canDispatch, canComplete, canCancel }) {
  if (trip.status === TRIP_STATUS.COMPLETED || trip.status === TRIP_STATUS.CANCELLED) return false;
  if (trip.status === TRIP_STATUS.DRAFT) return canDispatch || canCancel;
  if (trip.status === TRIP_STATUS.DISPATCHED) return canComplete || canCancel;
  return false;
}

export default function TripKanban({
  trips, onDragEnd, onDispatch, onComplete, onCancel, onViewDetail, onEdit,
  canDispatch, canComplete, canCancel, canEdit, highlightId,
}) {
  return (
    <DragDropContext onDragEnd={onDragEnd}>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {columns.map((status) => {
          const columnTrips = trips.filter((t) => t.status === status);
          return (
            <div key={status} className={`rounded-xl p-3 ${bg.muted}`}>
              <div className="mb-3 flex items-center justify-between px-1">
                <h3 className={`text-sm font-semibold ${text.secondary}`}>{STATUS_LABELS[status]}</h3>
                <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${bg.surface} ${text.muted}`}>{columnTrips.length}</span>
              </div>
              <Droppable droppableId={status}>
                {(provided, snapshot) => (
                  <div
                    ref={provided.innerRef}
                    {...provided.droppableProps}
                    className={`min-h-[140px] space-y-3 rounded-lg transition-colors ${snapshot.isDraggingOver ? 'bg-emerald-500/5 ring-1 ring-emerald-500/20' : ''}`}
                  >
                    <AnimatePresence mode="popLayout">
                      {columnTrips.map((trip, index) => (
                        <Draggable
                          key={trip.id}
                          draggableId={trip.id}
                          index={index}
                          isDragDisabled={!canDragTrip(trip, { canDispatch, canComplete, canCancel })}
                        >
                          {(dragProvided, dragSnapshot) => (
                            <div
                              ref={dragProvided.innerRef}
                              {...dragProvided.draggableProps}
                              {...dragProvided.dragHandleProps}
                              className={dragSnapshot.isDragging ? 'rotate-1 opacity-95' : ''}
                            >
                              <TripCard
                                trip={trip}
                                canDispatch={canDispatch}
                                canComplete={canComplete}
                                canCancel={canCancel}
                                highlight={trip.id === highlightId}
                                onDispatch={onDispatch}
                                onComplete={onComplete}
                                onCancel={onCancel}
                                onViewDetail={onViewDetail}
                                onEdit={onEdit}
                                canEdit={canEdit}
                              />
                            </div>
                          )}
                        </Draggable>
                      ))}
                    </AnimatePresence>
                    {provided.placeholder}
                    {columnTrips.length === 0 && (
                      <p className={`py-8 text-center text-xs ${text.subtle}`}>No trips</p>
                    )}
                  </div>
                )}
              </Droppable>
            </div>
          );
        })}
      </div>
    </DragDropContext>
  );
}

export { ALLOWED_MOVES };
