// Build-time settings for the AI features. No imports, so reading a flag never pulls AI code into a page.

/** The AI features are shown only when REACT_APP_AI_ENABLED is exactly "true" (off for the live site). */
export const AI_ENABLED = process.env.REACT_APP_AI_ENABLED === 'true';

/** REACT_APP_AI_SAMPLE_DATA=true answers from local sample data instead of the Backend. Off by default. */
export const AI_SAMPLE_DATA = process.env.REACT_APP_AI_SAMPLE_DATA === 'true';
