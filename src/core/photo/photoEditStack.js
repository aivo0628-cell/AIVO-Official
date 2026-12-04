export class PhotoEditError extends Error {
  constructor(message) {
    super(message);
    this.name = "PhotoEditError";
  }
}

export class PhotoEditStack {
  constructor() {
    this._undo = [];
    this._redo = [];
  }

  apply(edit) {
    if (!edit || typeof edit !== "object" || typeof edit.type !== "string") {
      throw new PhotoEditError("Photo edit is required");
    }
    const allowed = ["crop", "rotate", "brightness", "contrast", "filter"];
    if (!allowed.includes(edit.type)) {
      throw new PhotoEditError(`Unsupported photo edit: ${edit.type}`);
    }
    if (["brightness", "contrast"].includes(edit.type)) {
      if (!Number.isFinite(edit.value) || edit.value < -100 || edit.value > 100) {
        throw new PhotoEditError(`${edit.type} must be between -100 and 100`);
      }
    }
    if (edit.type === "rotate" && ![0, 90, 180, 270].includes(edit.degrees)) {
      throw new PhotoEditError("Rotation must be 0, 90, 180, or 270 degrees");
    }
    if (edit.type === "crop" &&
        (!Number.isFinite(edit.x) || edit.x < 0 || !Number.isFinite(edit.y) || edit.y < 0 ||
         !Number.isInteger(edit.width) || edit.width < 1 ||
         !Number.isInteger(edit.height) || edit.height < 1)) {
      throw new PhotoEditError("Crop requires x, y, positive width, and positive height");
    }

    this._undo.push({ ...edit });
    this._redo = [];
  }

  undo() {
    if (this._undo.length === 0) return null;
    const edit = this._undo.pop();
    this._redo.push(edit);
    return { ...edit };
  }

  redo() {
    if (this._redo.length === 0) return null;
    const edit = this._redo.pop();
    this._undo.push(edit);
    return { ...edit };
  }

  list() {
    return this._undo.map((edit) => ({ ...edit }));
  }
}
