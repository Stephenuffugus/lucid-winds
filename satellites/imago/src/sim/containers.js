// Containers (M3): The Spare Room (a Walker variant) and anything Hollow hold one passenger, owner {k:"in", at: container id}.
export const isContainer = (t) => t.variant === 'The Spare Room' || t.traits.indexOf('Hollow') >= 0;
