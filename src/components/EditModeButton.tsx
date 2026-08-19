"use client";

export function EditModeButton({
  editMode,
  onEnable,
  onDisable,
}: {
  editMode: boolean;
  onEnable: () => void;
  onDisable: () => void;
}) {
  return (
    <button
      onClick={editMode ? onDisable : onEnable}
      className="fixed right-4 top-4 z-40 flex items-center gap-2 rounded-full border border-divider bg-white px-3 py-2 shadow-md transition-colors"
      aria-pressed={editMode}
    >
      <span className="text-xs font-medium text-ink/70">
        {editMode ? "Edit mode" : "View mode"}
      </span>
      <span
        className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${
          editMode ? "bg-tan" : "bg-divider"
        }`}
      >
        <span
          className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
            editMode ? "translate-x-4" : "translate-x-1"
          }`}
        />
      </span>
    </button>
  );
}
