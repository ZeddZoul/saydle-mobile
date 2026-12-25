/**
 * Whether this reader has agreed to their data going to third-party AI.
 *
 * Only an explicit yes counts. Null means nobody has asked them yet, and is
 * treated exactly like no: the curated bank fills their days either way, so
 * the cost of being wrong in that direction is a less personal line, and the
 * cost of being wrong in the other is somebody's beliefs sent without asking.
 */
export const allowsAi = (user) => user?.preferences?.aiConsent === true;
