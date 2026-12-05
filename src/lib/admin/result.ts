export type ActionState = { ok?: boolean; message?: string };
export type FormAction = (previous: ActionState, formData: FormData) => Promise<ActionState>;
