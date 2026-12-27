/**
 * Package names can't contain whitespace, so it separates names like a comma
 */
export const parsePackageNames = input => input.split(/[\s,]+/).filter(Boolean);
