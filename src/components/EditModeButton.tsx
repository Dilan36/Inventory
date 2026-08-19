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
  return editMode ? (
    <button
      onClick={onDisable}
      className="rounded-full bg-tan px-4 py-2 text-sm font-medium text-white transition hover:bg-tan-dark"
    >
      Exit edit mode
    </button>
  ) : (
    <button
      onClick={onEnable}
      className="rounded-full border border-tan px-4 py-2 text-sm font-medium text-tan-dark transition hover:bg-tan/10"
    >
      Edit mode
    </button>
  );
}
