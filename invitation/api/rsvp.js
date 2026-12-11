import {handleRsvp} from '../lib/rsvp.mjs';
import {savePostgres} from '../lib/postgres.mjs';

export default {
  fetch(request) { return handleRsvp(request, savePostgres); }
};
