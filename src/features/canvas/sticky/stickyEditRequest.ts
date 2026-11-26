let pending = false;

export const requestStickyEdit = () => {
  pending = true;
};

export const hasStickyEditRequest = () => pending;

export const clearStickyEditRequest = () => {
  pending = false;
};
