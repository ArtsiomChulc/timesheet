import { useState, useEffect } from "react";
import { observer } from "mobx-react-lite";
import { timesheetStore } from "../../stores/TimesheetStore"; // проверьте путь импорта

interface ItiliumCellInputProps {
  empId: string;
  day: number;
  className?: string;
}

export const ItiliumCellInput = observer(
  ({ empId, day, className }: ItiliumCellInputProps) => {
    const storeValue =
      timesheetStore.itiliumRecords[empId]?.[day] ?? "";
    const [localValue, setLocalValue] = useState(
      String(storeValue),
    );

    useEffect(() => {
      setLocalValue(String(storeValue));
    }, [storeValue]);

    const handleChange = (rawValue: string) => {
      const normalized = rawValue.trim().replace(",", ".");

      if (
        normalized !== "" &&
        !/^\d*\.?\d{0,2}$/.test(normalized)
      )
        return;

      const num = Number(normalized);
      if (
        normalized !== "" &&
        (Number.isNaN(num) || num > 24)
      )
        return;

      setLocalValue(normalized);

      if (normalized === "") {
        timesheetStore.updateItiliumCell(empId, day, "");
      } else if (
        !normalized.endsWith(".") &&
        normalized !== "."
      ) {
        timesheetStore.updateItiliumCell(empId, day, num);
      }
    };

    const handleBlur = () => {
      if (localValue === "" || localValue === ".") {
        setLocalValue("");
        if (storeValue !== "") {
          timesheetStore.updateItiliumCell(empId, day, "");
        }
        return;
      }

      const cleanNum = Number(localValue);
      setLocalValue(String(cleanNum));
      if (storeValue !== cleanNum) {
        timesheetStore.updateItiliumCell(
          empId,
          day,
          cleanNum,
        );
      }
    };

    return (
      <input
        type="text"
        inputMode="decimal"
        placeholder="·"
        className={className}
        value={localValue}
        onChange={(e) => handleChange(e.target.value)}
        onBlur={handleBlur}
      />
    );
  },
);
