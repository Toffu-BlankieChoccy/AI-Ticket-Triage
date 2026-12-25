export const priorities = ['P0', 'P1', 'P2', 'unknown'];
export const teams = ['billing', 'auth', 'ui', 'other', 'unknown'];

export const ticketSchema = {
  type: 'object',
  additionalProperties: false,
  properties: {
    title: { type: 'string' },
    priority: { type: 'string', enum: priorities },
    team: { type: 'string', enum: teams },
    reproduction_steps: { type: ['array', 'null'], items: { type: 'string' } }
  },
  required: ['title', 'priority', 'team', 'reproduction_steps']
};

export function validateTicket(value) {
  const fail = (message) => { throw new Error(message); };
  if (!value || typeof value !== 'object' || Array.isArray(value)) fail('Expected an object');
  const keys = Object.keys(value);
  if (keys.length !== ticketSchema.required.length || keys.some(k => !ticketSchema.required.includes(k))) fail('Missing or unexpected fields');
  if (typeof value.title !== 'string' || !value.title.trim() || value.title.length > 120) fail('Invalid title');
  if (!priorities.includes(value.priority)) fail('Invalid priority');
  if (!teams.includes(value.team)) fail('Invalid team');
  const steps = value.reproduction_steps;
  if (steps !== null && (!Array.isArray(steps) || !steps.length || steps.length > 20 || steps.some(s => typeof s !== 'string' || !s.trim() || s.length > 500))) fail('Invalid reproduction_steps');
  return value;
}
