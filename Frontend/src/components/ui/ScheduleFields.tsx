import { useId } from "react";
import { PLATFORMS } from "../../assets/assets";

export function PlatformSelector({ selected, onToggle }: { selected: string[]; onToggle: (id: string) => void }) {
  return (
    <fieldset>
      <legend className="field-label">Platforms</legend>
      <div className="chip-list">
        {PLATFORMS.map(({ id, name, icon: Icon }) => (
          <button key={id} type="button" aria-pressed={selected.includes(id)} className="choice-chip" onClick={() => onToggle(id)}>
            <Icon className="size-4 shrink-0" aria-hidden="true" />
            {id === "twitter" ? "X" : name}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

export function ScheduleTimeFields({ date, time, onDateChange, onTimeChange }: {
  date: string;
  time: string;
  onDateChange: (value: string) => void;
  onTimeChange: (value: string) => void;
}) {
  const dateId = useId();
  const timeId = useId();

  return (
    <div className="grid min-w-0 gap-3 min-[460px]:grid-cols-2">
      <div className="min-w-0">
        <label className="field-label" htmlFor={dateId}>Date</label>
        <input id={dateId} type="date" className="field" value={date} onChange={(event) => onDateChange(event.target.value)} />
      </div>
      <div className="min-w-0">
        <label className="field-label" htmlFor={timeId}>Time</label>
        <input id={timeId} type="time" className="field" value={time} onChange={(event) => onTimeChange(event.target.value)} />
      </div>
    </div>
  );
}
